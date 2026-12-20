/**
 * Nhân vật đồng hành: dữ liệu các "khoảnh khắc" và giá trị mặc định của tùy chọn.
 * Mỗi khoảnh khắc gắn với một khoảng câu; chương không có khoảnh khắc chỉ có chú sẻ đồng hành.
 */
export type MomentKind = 'sparrows' | 'shepherd' | 'doves' | 'wave';
export type Moment = { book: string; c: number; from: number; to: number; kind: MomentKind };

/** Tùy chọn tắt mặc định: người đọc tự bật trong bảng "Tùy chọn hiển thị". */
export const COMPANION_DEFAULT = false;
export const parseCompanion = (v: unknown): boolean => (typeof v === 'boolean' ? v : COMPANION_DEFAULT);

export const MOMENTS: readonly Moment[] = [
	{ book: 'Matt', c: 6, from: 26, to: 26, kind: 'sparrows' },
	{ book: 'Luke', c: 15, from: 5, to: 6, kind: 'shepherd' },
	{ book: 'Gen', c: 7, from: 8, to: 9, kind: 'doves' },
	{ book: 'Exod', c: 14, from: 21, to: 22, kind: 'wave' }
];

/** Khoảnh khắc chứa câu này, hoặc undefined. */
export function momentAt(book: string, c: number, v: number): Moment | undefined {
	return MOMENTS.find((m) => m.book === book && m.c === c && v >= m.from && v <= m.to);
}
