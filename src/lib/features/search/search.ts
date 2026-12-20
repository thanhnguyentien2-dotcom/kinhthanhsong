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
	| { kind: 'reference'; key: string; title: string; subtitle: string; book: string; c: number; v: number }
	| { kind: 'book'; key: string; title: string; subtitle: string; book: string; ready: boolean };

export type LibraryBook = { id: string; name: string; englishName?: string; abbr?: string; ready: boolean };

/** Chữ dùng trong dòng phụ của kết quả, theo ngôn ngữ giao diện. */
export type SearchLabels = {
	events: (n: number) => string;
	ready: string;
	soon: string;
	/** Dòng phụ của kết quả "đi tới câu ở sách khác". */
	goTo: string;
	bookName: (id: string, name: string) => string;
};
const VI: SearchLabels = {
	events: (n) => `${n} sự kiện`,
	ready: 'Có bản đồ và tranh',
	soon: 'Chỉ có văn bản',
	goTo: 'Mở câu này',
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

type RefBook = { id: string; title: string; subtitle: string };
/** Khóa tên sách → sách; null khi hai sách khác nhau trùng khóa (mơ hồ, không đoán). */
export type SearchIndex = { books: Map<string, RefBook | null>; entries: Entry[]; bundle: BookBundle; text?: string[][] };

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
	const books = new Map<string, RefBook | null>();
	const setBook = (alias: string, target: RefBook) => {
		const k = compact(normalize(alias));
		const prev = books.get(k);
		books.set(k, prev === undefined || prev?.id === target.id ? target : null);
	};
	for (const b of library) {
		const title = l.bookName(b.id, b.name);
		const target = { id: b.id, title, subtitle: l.goTo };
		for (const alias of [b.id, b.name, b.englishName, b.abbr, title]) {
			if (!alias) continue;
			setBook(alias, target);
			// "I Giăng" cũng gõ được là "1 Giăng".
			const roman = /^(I{1,3})\s+(.+)$/.exec(alias);
			if (roman) setBook(`${roman[1].length} ${roman[2]}`, target);
		}
		add({ kind: 'book', key: `b:${b.id}`, title, subtitle: b.ready ? l.ready : l.soon, book: b.id, ready: b.ready }, `${b.name} ${b.id}`, b.ready ? 1 : 0);
	}
	for (const alias of [meta.id, meta.abbr, meta.title, meta.shortTitle]) {
		// Sách đang đọc luôn thắng khi trùng khóa.
		if (alias) books.set(compact(normalize(alias)), { id: meta.id, title: meta.title, subtitle: l.goTo });
	}
	return { entries, books, bundle, text };
}

const refText = (abbr: string, r: { c: number; v?: [number, number] }) => `${abbr} ${r.c}${r.v ? `:${r.v[0]}–${r.v[1]}` : ''}`;
const countLabel = (at: number[], events: BookBundle['events'], l: SearchLabels) =>
	at.length > 1 ? `${l.events(at.length)} · ${events[at[0]].title}` : events[at[0]].title;

/** Chỉ kiểm tra giới hạn chương/câu bằng văn bản của chính sách đang đọc. */
export function parseRef(q: string, index: SearchIndex): { c: number; v: number; target?: RefBook } | null {
	const m = /^(?:(.*?[^\d\s:.,])\s*)?(\d{1,3})(?:\s*[:.,]\s*(\d{1,3}))?$/.exec(q.trim());
	if (!m) return null;
	const c = +m[2];
	const v = m[3] ? +m[3] : 1;
	if (c < 1 || v < 1) return null;
	if (m[1]) {
		const target = index.books.get(compact(normalize(m[1])));
		if (!target) return null;
		if (target.id !== index.bundle.meta.id) return { c, v, target };
	}
	if (index.text && v > (index.text[c - 1]?.length ?? 0)) return null;
	return { c, v };
}

export function search(index: SearchIndex, query: string, limit = 6): SearchHit[] {
	const q = normalize(query);
	if (!q) return [];
	const out: SearchHit[] = [];

	const ref = parseRef(query, index);
	if (ref?.target) {
		const { target, c, v } = ref;
		out.push({
			kind: 'reference',
			key: `v:${target.id}:${c}:${v}`,
			title: `${target.title} ${c}:${v}`,
			subtitle: target.subtitle,
			book: target.id,
			c,
			v
		});
	} else if (ref) {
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
