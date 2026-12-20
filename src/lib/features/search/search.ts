import type { BookBundle } from '#lib/content/schema.ts';

/**
 * Tìm kiếm trong một sách: sự kiện, địa danh, nhân vật, tham chiếu câu ("14:5"), và tên sách trong thư viện.
 * Không phân biệt dấu: "moi se", "môi-se", "moise" đều ra Môi-se.
 */
export type SearchHit =
	| { kind: 'event'; key: string; title: string; subtitle: string; event: number }
	| { kind: 'place'; key: string; title: string; subtitle: string; event: number }
	| { kind: 'person'; key: string; title: string; subtitle: string; event: number }
	| { kind: 'verse'; key: string; title: string; subtitle: string; event: number; c: number; v: number }
	| { kind: 'book'; key: string; title: string; subtitle: string; book: string; ready: boolean };

export type LibraryBook = { id: string; name: string; ready: boolean };

/** Chữ dùng trong dòng phụ của kết quả, theo ngôn ngữ giao diện. */
export type SearchLabels = {
	events: (n: number) => string;
	ready: string;
	soon: string;
	bookName: (id: string, name: string) => string;
};
const VI: SearchLabels = {
	events: (n) => `${n} sự kiện`,
	ready: 'Có bản đồ và tranh',
	soon: 'Chỉ có văn bản',
	bookName: (_, name) => name
};

type Entry = { hit: SearchHit; title: string; hay: string; weight: number };

export function normalize(s: string): string {
	return s
		.toLowerCase()
		.normalize('NFD')
		.replace(/[̀-ͯ]/g, '')
		.replace(/đ/g, 'd')
		.replace(/[^a-z0-9:]+/g, ' ')
		.trim();
}
const compact = (s: string) => s.replace(/ /g, '');

export type SearchIndex = { entries: Entry[]; bundle: BookBundle; text?: string[][] };

export function buildIndex(bundle: BookBundle, library: LibraryBook[] = [], text?: string[][], l: SearchLabels = VI): SearchIndex {
	const entries: Entry[] = [];
	const add = (hit: SearchHit, extra: string, weight: number) =>
		entries.push({ hit, title: normalize(hit.title), hay: normalize(`${hit.title} ${extra}`), weight });
	const { events, meta } = bundle;

	events.forEach((e, i) =>
		add({ kind: 'event', key: `e:${e.id}`, title: e.title, subtitle: refText(meta.abbr, e.refs[0]), event: i }, e.summary, 3)
	);

	// Địa danh và nhân vật: dẫn tới sự kiện đầu tiên có mặt họ.
	const firstAt = new Map<string, number[]>();
	events.forEach((e, i) => {
		for (const pid of new Set(Object.values(e.places))) firstAt.set(`p:${pid}`, [...(firstAt.get(`p:${pid}`) ?? []), i]);
		for (const cid of e.characters) firstAt.set(`c:${cid}`, [...(firstAt.get(`c:${cid}`) ?? []), i]);
	});
	for (const [id, p] of Object.entries(bundle.places)) {
		const at = firstAt.get(`p:${id}`);
		if (!at) continue;
		add({ kind: 'place', key: `p:${id}`, title: p.name, subtitle: countLabel(at, events, l), event: at[0] }, (p.aliases ?? []).join(' '), 2);
	}
	for (const [id, c] of Object.entries(bundle.characters)) {
		const at = firstAt.get(`c:${id}`);
		if (!at) continue;
		add({ kind: 'person', key: `c:${id}`, title: c.name, subtitle: countLabel(at, events, l), event: at[0] }, (c.aliases ?? []).join(' '), 2);
	}
	for (const b of library) {
		const title = l.bookName(b.id, b.name);
		// Tìm được bằng cả tên tiếng Việt lẫn tên đang hiển thị.
		add({ kind: 'book', key: `b:${b.id}`, title, subtitle: b.ready ? l.ready : l.soon, book: b.id, ready: b.ready }, `${b.name} ${b.id}`, b.ready ? 1 : 0);
	}
	return { entries, bundle, text };
}

const refText = (abbr: string, r: { c: number; v?: [number, number] }) => `${abbr} ${r.c}${r.v ? `:${r.v[0]}–${r.v[1]}` : ''}`;
const countLabel = (at: number[], events: BookBundle['events'], l: SearchLabels) =>
	at.length > 1 ? `${l.events(at.length)} · ${events[at[0]].title}` : events[at[0]].title;

/** "14:5", "14", "Xuất 14:5" → chương/câu, nếu có trong sách. */
export function parseRef(q: string, text?: string[][]): { c: number; v: number } | null {
	const m = /^(?:[^\d\s][^\s]*\s+)?(\d{1,3})(?:\s*[:.,]\s*(\d{1,3}))?$/.exec(q.trim());
	if (!m) return null;
	const c = +m[1];
	const v = m[2] ? +m[2] : 1;
	if (text && (!text[c - 1] || v < 1 || v > text[c - 1].length)) return null;
	return { c, v };
}

export function search(index: SearchIndex, query: string, limit = 6): SearchHit[] {
	const q = normalize(query);
	if (!q) return [];
	const out: SearchHit[] = [];

	const ref = parseRef(query, index.text);
	if (ref) {
		const ev = index.bundle.events.findIndex((e) =>
			e.refs.some((r) => r.c === ref.c && (!r.v || (ref.v >= r.v[0] && ref.v <= r.v[1])))
		);
		if (ev >= 0) {
			out.push({
				kind: 'verse',
				key: `v:${ref.c}:${ref.v}`,
				title: `${index.bundle.meta.abbr} ${ref.c}:${ref.v}`,
				subtitle: index.bundle.events[ev].title,
				event: ev,
				c: ref.c,
				v: ref.v
			});
		}
	}

	const words = q.split(' ');
	const scored: { e: Entry; s: number }[] = [];
	for (const e of index.entries) {
		const hayC = compact(e.hay);
		if (!words.every((w) => e.hay.includes(w) || hayC.includes(w))) continue;
		let s = e.weight;
		if (e.title.startsWith(q) || compact(e.title).startsWith(compact(q))) s += 6;
		else if (e.title.includes(q) || (` ${e.title}`).includes(` ${words[0]}`)) s += 3;
		scored.push({ e, s });
	}
	scored.sort((a, b) => b.s - a.s);

	// Giới hạn theo từng nhóm để kết quả không bị một loại lấn hết.
	const perKind = new Map<string, number>();
	for (const { e } of scored) {
		const n = perKind.get(e.hit.kind) ?? 0;
		if (n >= limit) continue;
		perKind.set(e.hit.kind, n + 1);
		out.push(e.hit);
	}
	return out;
}
