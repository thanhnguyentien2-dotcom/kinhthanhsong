import type { BookBundle } from '#lib/content/schema.ts';

/** Trạng thái hành trình cần nhớ giữa các lần mở: sự kiện, giả thuyết, tốc độ. */
export type Saved = { e?: string; h?: string; r?: number; c?: number; v?: number };

/** Câu đang ở dòng đọc: chương c, câu v (đều từ 1). */
export type Anchor = { c: number; v: number };

const isPos = (n: unknown): n is number => typeof n === 'number' && Number.isInteger(n) && n >= 1 && n <= 999;

/** Lấy câu neo từ dữ liệu đã lưu; thiếu một trong hai (dữ liệu cũ) thì không có neo. */
export function anchorOf(s: { c?: unknown; v?: unknown } | null | undefined): Anchor | null {
	return s && isPos(s.c) && isPos(s.v) ? { c: s.c, v: s.v } : null;
}

/** Một câu hoặc đoạn câu trong cùng một chương, vd "14:5" hoặc "14:5-7". */
export type Pin = { c: number; a: number; b: number };

const key = (book: string) => `journey:${book}`;

/** Đọc từ chuỗi query của liên kết cũ (?e=ex-red-sea&h=south). Giá trị lạ bị bỏ qua. */
export function fromQuery(bundle: BookBundle, search: string): Saved {
	const q = new URLSearchParams(search);
	const at = /^(\d+):(\d+)$/.exec(q.get('at') ?? '');
	return validate(bundle, { e: q.get('e') ?? undefined, h: q.get('h') ?? undefined, ...(at ? { c: +at[1], v: +at[2] } : {}) });
}

export function parsePin(search: string, text?: string[][]): Pin | null {
	const m = /^(\d+):(\d+)(?:-(\d+))?$/.exec(new URLSearchParams(search).get('v') ?? '');
	if (!m) return null;
	const [c, a] = [+m[1], +m[2]];
	const b = m[3] ? +m[3] : a;
	const n = text?.[c - 1]?.length;
	if (text && (!n || a < 1 || b < a || b > n)) return null;
	return { c, a, b: Math.max(a, b) };
}

export const pinLabel = (p: Pin) => `${p.c}:${p.a}${p.b > p.a ? `-${p.b}` : ''}`;

export function load(bundle: BookBundle): Saved {
	try {
		return validate(bundle, JSON.parse(localStorage.getItem(key(bundle.meta.id)) ?? '{}'));
	} catch {
		return {};
	}
}

export function save(bundle: BookBundle, s: Saved) {
	try {
		localStorage.setItem(key(bundle.meta.id), JSON.stringify(s));
		localStorage.setItem(LAST, JSON.stringify({ book: bundle.meta.id, e: s.e, ...anchorOf(s) }));
	} catch {}
}

/** Sách và sự kiện đọc gần nhất (cho nút "Đọc tiếp" ở trang chủ). */
const LAST = 'last-read';
export function lastRead(): ({ book: string; e?: string } & Partial<Anchor>) | null {
	try {
		const v = JSON.parse(localStorage.getItem(LAST) ?? 'null');
		return v && typeof v.book === 'string' ? { book: v.book, e: typeof v.e === 'string' ? v.e : undefined, ...anchorOf(v) } : null;
	} catch {
		return null;
	}
}

/** Sự kiện đã lưu của một sách (chưa kiểm tra với nội dung sách). */
export function savedEvent(book: string): string | undefined {
	try {
		const v = JSON.parse(localStorage.getItem(key(book)) ?? '{}');
		return typeof v.e === 'string' ? v.e : undefined;
	} catch {
		return undefined;
	}
}

/**
 * Địa chỉ để chia sẻ: /Exod/ex-red-sea?h=arabia&v=14:5-7. Sự kiện đầu tiên dùng /Exod cho ngắn;
 * giả thuyết mặc định được bỏ.
 */
export function toUrl(bundle: BookBundle, s: Saved, pin?: Pin | null, withAnchor = false): string {
	const id = bundle.meta.id;
	const path = s.e && s.e !== bundle.events[0].id ? `/${id}/${s.e}` : `/${id}`;
	const q: string[] = [];
	const def = bundle.meta.hypotheses.find((h) => h.default)?.id ?? bundle.meta.hypotheses[0]?.id;
	if (s.h && s.h !== def && s.h !== '*') q.push(`h=${encodeURIComponent(s.h)}`);
	// Dấu ":" hợp lệ trong query; giữ nguyên cho liên kết dễ đọc (?v=14:5-7).
	if (pin) q.push(`v=${pinLabel(pin)}`);
	// Câu đang đọc (?at=14:21): mỗi mục lịch sử nhớ chỗ đọc của riêng nó, nên Back/Forward/F5 đều về đúng câu.
	// Câu đầu sự kiện thì bỏ cho địa chỉ gọn.
	else if (withAnchor && s.c && s.v) {
		const first = bundle.events.find((e) => e.id === (s.e ?? bundle.events[0].id))?.refs[0];
		if (!first || first.c !== s.c || (first.v?.[0] ?? 1) !== s.v) q.push(`at=${s.c}:${s.v}`);
	}
	return q.length ? `${path}?${q.join('&')}` : path;
}

/** Kiểm tra dữ liệu lưu (cũ hoặc mới): giá trị lạ bị bỏ, c/v chỉ giữ khi đủ cặp. */
export function validate(bundle: BookBundle, s: Saved): Saved {
	const out: Saved = {};
	if (typeof s.e === 'string' && bundle.events.some((e) => e.id === s.e)) out.e = s.e;
	if (typeof s.h === 'string' && bundle.meta.hypotheses.some((h) => h.id === s.h)) out.h = s.h;
	if (typeof s.r === 'number' && s.r > 0 && s.r <= 4) out.r = s.r;
	const a = anchorOf(s);
	if (a) Object.assign(out, a);
	return out;
}

/** Câu gần nhất còn tồn tại trong chương có `len` câu (bản dịch khác nhau có thể lệch số câu). 0 nếu chương rỗng. */
export function nearestVerse(len: number, v: number): number {
	return len < 1 ? 0 : Math.min(Math.max(Math.trunc(v) || 1, 1), len);
}

const plainKey = (book: string) => `plain-at:${book}`;

/** Sách chỉ có chữ: nhớ câu đang đọc (chương c, câu v). */
export function savePlain(book: string, a: Anchor) {
	try {
		localStorage.setItem(plainKey(book), JSON.stringify(a));
	} catch {}
}
export function loadPlain(book: string): Anchor | null {
	try {
		return anchorOf(JSON.parse(localStorage.getItem(plainKey(book)) ?? 'null'));
	} catch {
		return null;
	}
}

/** Chỉ số sự kiện chứa câu c:v, hoặc -1. */
export function eventOfVerse(bundle: BookBundle, c: number, v: number): number {
	return bundle.events.findIndex((e) =>
		e.refs.some((r) => r.c === c && (!r.v || (v >= r.v[0] && v <= r.v[1])))
	);
}
