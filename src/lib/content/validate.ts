import { MODELS } from '#lib/scene3d/anchors.ts';
import type { BookLocale, BookMeta, BibleEvent, Character, Explain, ImageInfo, Place, RouteFeature, Scene } from './schema.ts';

/**
 * Kiểm tra nội dung một sách. Không phụ thuộc Vite nên dùng được cả lúc build (loader)
 * lẫn trong `npm run validate`. Mỗi hàm trả về danh sách lỗi (rỗng = hợp lệ).
 */
export type RawBook = {
	meta: BookMeta;
	events: BibleEvent[];
	routes: RouteFeature[];
	scenes: Record<string, Scene>;
	explain: Record<string, Explain>;
	images: Record<string, ImageInfo>;
	places: Record<string, Place>;
	characters: Record<string, Character>;
};

/** Khung tọa độ của cảnh vẽ phác là 400 × 300; cho phép lệch ra ngoài một đoạn (đất, nền trải rộng). */
const SCENE_BOUNDS = { x: [-60, 460], y: [-60, 380] } as const;

export function checkLinks(b: RawBook): string[] {
	const errors: string[] = [];
	const hyps = new Set(['*', ...b.meta.hypotheses.map((h) => h.id)]);
	const eventIds = new Set<string>();

	for (const e of b.events) {
		if (eventIds.has(e.id)) errors.push(`sự kiện trùng id: ${e.id}`);
		eventIds.add(e.id);
		for (const [h, pid] of Object.entries(e.places)) {
			if (!hyps.has(h)) errors.push(`${e.id}: giả thuyết lạ "${h}"`);
			if (!b.places[pid]) errors.push(`${e.id}: thiếu địa danh "${pid}" trong places.json`);
		}
		// Mỗi giả thuyết đều phải có địa danh (riêng hoặc '*'), nếu không bản đồ không biết đi đâu.
		for (const h of b.meta.hypotheses)
			if (!e.places[h.id] && !e.places['*']) errors.push(`${e.id}: không có địa danh cho giả thuyết "${h.id}"`);
		for (const cid of e.characters) if (!b.characters[cid]) errors.push(`${e.id}: thiếu nhân vật "${cid}" trong characters.json`);
		if (e.scene && !b.scenes[e.scene]) errors.push(`${e.id}: thiếu cảnh "${e.scene}" trong scenes.json`);
	}
	for (const r of b.routes) {
		const { event, hypothesis } = r.properties;
		if (!eventIds.has(event)) errors.push(`routes: sự kiện lạ "${event}"`);
		if (!hyps.has(hypothesis)) errors.push(`routes: giả thuyết lạ "${hypothesis}"`);
	}
	return errors;
}

/** Hồi phải bắt đầu ở sự kiện có thật và theo đúng thứ tự; sự kiện đầu tiên phải thuộc một hồi. */
export function checkActs(b: RawBook): string[] {
	const acts = b.meta.acts;
	if (!acts.length) return [];
	const errors: string[] = [];
	const at = acts.map((a) => b.events.findIndex((e) => e.id === a.start));
	acts.forEach((a, i) => {
		if (at[i] < 0) errors.push(`hồi "${a.id}": sự kiện bắt đầu "${a.start}" không tồn tại`);
		else if (i > 0 && at[i] <= at[i - 1]) errors.push(`hồi "${a.id}" phải bắt đầu sau hồi "${acts[i - 1].id}"`);
	});
	if (at[0] > 0) errors.push(`hồi đầu tiên phải bắt đầu ở sự kiện đầu tiên (đang là "${acts[0].start}")`);
	return errors;
}

export function checkScenes(b: RawBook): string[] {
	const errors: string[] = [];
	for (const [id, sc] of Object.entries(b.scenes))
		sc.items.forEach((it, i) => {
			const { x, y } = it;
			if (x < SCENE_BOUNDS.x[0] || x > SCENE_BOUNDS.x[1] || y < SCENE_BOUNDS.y[0] || y > SCENE_BOUNDS.y[1])
				errors.push(`cảnh "${id}" hình #${i + 1} (${it.k}) nằm ngoài khung: x=${x}, y=${y}`);
		});
	return errors;
}

/** Mọi tham chiếu câu đều có trong văn bản; sách "full" thì mọi câu thuộc đúng một sự kiện. */
export function checkRefs(b: Pick<RawBook, 'meta' | 'events'>, text: string[][]): string[] {
	const errors: string[] = [];
	const count = text.map((ch) => ch.map(() => 0));
	for (const e of b.events)
		for (const r of e.refs) {
			const ch = text[r.c - 1];
			if (!ch) {
				errors.push(`${e.id}: không có chương ${r.c}`);
				continue;
			}
			if (r.v && (r.v[0] > r.v[1] || r.v[1] > ch.length)) {
				errors.push(`${e.id}: ${r.c}:${r.v[0]}-${r.v[1]} vượt quá ${ch.length} câu`);
				continue;
			}
			const [a, z] = r.v ?? [1, ch.length];
			for (let v = a; v <= z; v++) count[r.c - 1][v - 1]++;
		}
	if (b.meta.coverage === 'full') {
		const gaps = (pred: (n: number) => boolean) => range(count, pred);
		const missing = gaps((n) => n === 0);
		const dup = gaps((n) => n > 1);
		if (missing.length) errors.push(`câu chưa thuộc sự kiện nào: ${missing.join(', ')}`);
		if (dup.length) errors.push(`câu thuộc nhiều sự kiện: ${dup.join(', ')}`);
	}
	return errors;
}

/** Gom các câu liên tiếp thành "c:a-b" cho dễ đọc. */
function range(count: number[][], pred: (n: number) => boolean): string[] {
	const out: string[] = [];
	count.forEach((ch, ci) => {
		let start = -1;
		for (let v = 0; v <= ch.length; v++) {
			const hit = v < ch.length && pred(ch[v]);
			if (hit && start < 0) start = v;
			if (!hit && start >= 0) {
				out.push(v - 1 === start ? `${ci + 1}:${start + 1}` : `${ci + 1}:${start + 1}-${v}`);
				start = -1;
			}
		}
	});
	return out;
}

/** Bản giải thích phải thuộc một sự kiện có thật; hình và nhãn nằm trong khung. */
export function checkExplain(b: RawBook): string[] {
	const errors: string[] = [];
	const ids = new Set(b.events.map((e) => e.id));
	const [lx, hx, ly, hy] = [SCENE_BOUNDS.x[0], SCENE_BOUNDS.x[1], SCENE_BOUNDS.y[0], SCENE_BOUNDS.y[1]];
	const out = (x: number, y: number) => x < lx || x > hx || y < ly || y > hy;
	for (const [eid, ex] of Object.entries(b.explain)) {
		if (!ids.has(eid)) errors.push(`explain: sự kiện lạ "${eid}"`);
		ex.steps.forEach((st, si) => {
			st.items.forEach((it, i) => {
				if (out(it.x, it.y)) errors.push(`explain "${eid}" bước ${si + 1} hình #${i + 1} (${it.k}) nằm ngoài khung: x=${it.x}, y=${it.y}`);
			});
			st.labels.forEach((l, i) => {
				if (out(l.x, l.y) || (l.to && out(l.to[0], l.to[1]))) errors.push(`explain "${eid}" bước ${si + 1} nhãn #${i + 1} "${l.text}" nằm ngoài khung`);
			});
			if (st.photo && !b.images[st.photo.id] && !st.card && !st.model)
				errors.push(`explain "${eid}" bước ${si + 1}: ảnh "${st.photo.id}" chưa có trong images.lock.json (chạy npm run fetch:images, hoặc thêm card dự phòng)`);
			if (st.model) {
				const def = MODELS[st.model.id];
				for (const t of st.model.tags)
					if (!(def.anchors as readonly string[]).includes(t.anchor)) errors.push(`explain "${eid}" bước ${si + 1}: mô hình ${st.model.id} không có điểm neo "${t.anchor}"`);
				for (const h of st.model.hide)
					if (!(def.groups as readonly string[]).includes(h)) errors.push(`explain "${eid}" bước ${si + 1}: mô hình ${st.model.id} không có nhóm "${h}"`);
			}
			if (!st.photo && !st.card && !st.model && !st.base && !st.items.length) errors.push(`explain "${eid}" bước ${si + 1}: không có ảnh, mô hình, thẻ hay hình nào`);
		});
	}
	return errors;
}

export const checkBook = (b: RawBook) => [...checkLinks(b), ...checkActs(b), ...checkScenes(b), ...checkExplain(b)];

export function fail(id: string, what: string, errors: string[]): never {
	throw new Error(`${what} ${id}:\n- ${errors.join('\n- ')}`);
}

/**
 * Bản dịch một sách so với bản gốc. errors = sai cấu trúc (id lạ, lệch số bước/nhãn/ý) làm build thất bại;
 * missing = chỗ chưa dịch (vẫn chạy được, hiện bản gốc).
 */
export function checkLocale(b: RawBook, loc: BookLocale): { errors: string[]; missing: string[] } {
	const errors: string[] = [];
	const missing: string[] = [];
	const unknown = (kind: string, ids: string[], known: (id: string) => boolean) => {
		for (const id of ids) if (!known(id)) errors.push(`${kind}: id lạ "${id}"`);
	};

	const m = loc.meta;
	if (!m) missing.push('book.json');
	else {
		for (const k of ['title', 'shortTitle', 'abbr', 'intro'] as const) if (!m[k]) missing.push(`book.${k}`);
		unknown('book.hypotheses', Object.keys(m.hypotheses), (id) => b.meta.hypotheses.some((h) => h.id === id));
		unknown('book.acts', Object.keys(m.acts), (id) => b.meta.acts.some((a) => a.id === id));
		for (const h of b.meta.hypotheses) if (!m.hypotheses[h.id]) missing.push(`giả thuyết ${h.id}`);
		for (const a of b.meta.acts) if (!m.acts[a.id]) missing.push(`hồi ${a.id}`);
	}

	unknown('events', Object.keys(loc.events), (id) => b.events.some((e) => e.id === id));
	for (const e of b.events) if (!loc.events[e.id]) missing.push(`sự kiện ${e.id}`);
	unknown('scenes', Object.keys(loc.scenes), (id) => !!b.scenes[id]);
	for (const id of Object.keys(b.scenes)) if (!loc.scenes[id]) missing.push(`cảnh ${id}`);

	unknown('explain', Object.keys(loc.explain), (id) => !!b.explain[id]);
	for (const [id, ex] of Object.entries(b.explain)) {
		const tx = loc.explain[id];
		if (!tx) {
			missing.push(`chi tiết ${id}`);
			continue;
		}
		if (tx.steps.length !== ex.steps.length) {
			errors.push(`explain ${id}: ${tx.steps.length} bước, bản gốc có ${ex.steps.length}`);
			continue;
		}
		ex.steps.forEach((st, i) => {
			const t = tx.steps[i];
			const at = `explain ${id} bước ${i + 1}`;
			const same = (what: string, n: number | undefined, base: number) => {
				if (n !== undefined && n !== base) errors.push(`${at}: ${n} ${what}, bản gốc có ${base}`);
				if (n === undefined && base > 0) missing.push(`${at}: ${what}`);
			};
			same('nhãn', t.labels?.length, st.labels.length);
			same('nhãn mô hình', t.tags?.length, st.model?.tags.length ?? 0);
			if (t.card && !st.card) errors.push(`${at}: có thẻ nhưng bản gốc không có`);
			else if (st.card) same('ý trong thẻ', t.card?.points.length, st.card.points.length);
			if (t.ref && !st.model?.ref) errors.push(`${at}: có ref nhưng bản gốc không có`);
			if (st.model?.ref && !t.ref) missing.push(`${at}: ref`);
		});
	}

	const usedPlaces = new Set(b.events.flatMap((e) => Object.values(e.places)));
	const usedPeople = new Set(b.events.flatMap((e) => e.characters));
	for (const id of usedPlaces) if (!loc.places[id]) missing.push(`địa danh ${id}`);
	for (const id of usedPeople) if (!loc.characters[id]) missing.push(`nhân vật ${id}`);
	return { errors, missing };
}
