import { z } from 'zod';

/** [kinh độ, vĩ độ] — cùng thứ tự với GeoJSON và MapLibre. */
export const Coord = z.tuple([z.number().min(-180).max(180), z.number().min(-90).max(90)]);

export const Place = z.object({
	id: z.string(),
	name: z.string(),
	aliases: z.array(z.string()).default([]),
	coords: Coord,
	certainty: z.enum(['high', 'medium', 'low', 'region']),
	/** Đặt nhãn bên trái điểm khi hai địa danh quá gần nhau. */
	labelSide: z.enum(['left', 'right']).default('right'),
	note: z.string().optional()
});

export const Character = z.object({
	id: z.string(),
	name: z.string(),
	aliases: z.array(z.string()).default([]),
	summary: z.string()
});

/** Một đoạn Kinh Thánh trong sách hiện tại. Bỏ `v` = cả chương. */
export const Ref = z.object({
	c: z.number().int().positive(),
	v: z.tuple([z.number().int().positive(), z.number().int().positive()]).optional()
});

export const Event = z.object({
	id: z.string(),
	title: z.string(),
	refs: z.array(Ref).min(1),
	summary: z.string(),
	/** Khóa là id giả thuyết, '*' = dùng cho mọi giả thuyết. */
	places: z.record(z.string(), z.string()),
	characters: z.array(z.string()).default([]),
	/** File animation Rive cho cảnh đặc biệt (giai đoạn sau). */
	scene: z.string().optional()
});

export const Hypothesis = z.object({
	id: z.string(),
	label: z.string(),
	description: z.string(),
	default: z.boolean().optional()
});

export const BookMeta = z.object({
	id: z.string(),
	title: z.string(),
	shortTitle: z.string(),
	/** Viết tắt dùng trong tham chiếu, vd "Xuất 14:1–31". */
	abbr: z.string(),
	intro: z.string(),
	translation: z.string(),
	view: z.object({ bounds: z.tuple([Coord, Coord]) }),
	hypotheses: z.array(Hypothesis).default([])
});

export const RouteFeature = z.object({
	type: z.literal('Feature'),
	properties: z.object({ event: z.string(), hypothesis: z.string() }),
	geometry: z.object({ type: z.literal('LineString'), coordinates: z.array(Coord).min(2) })
});
export const RouteCollection = z.object({
	type: z.literal('FeatureCollection'),
	features: z.array(RouteFeature)
});

export const Canon = z.object({
	groups: z.array(z.object({ id: z.string(), name: z.string() })),
	books: z.array(
		z.object({
			id: z.string(),
			index: z.number(),
			name: z.string(),
			testament: z.enum(['OT', 'NT']),
			group: z.string()
		})
	)
});

export type Place = z.infer<typeof Place>;
export type Character = z.infer<typeof Character>;
export type Ref = z.infer<typeof Ref>;
export type BibleEvent = z.infer<typeof Event>;
export type Hypothesis = z.infer<typeof Hypothesis>;
export type BookMeta = z.infer<typeof BookMeta>;
export type RouteFeature = z.infer<typeof RouteFeature>;

/** Mọi thứ một trang sách cần — dữ liệu thuần, serialize được. */
export interface BookBundle {
	meta: BookMeta;
	events: BibleEvent[];
	routes: RouteFeature[];
	places: Record<string, Place>;
	characters: Record<string, Character>;
}
