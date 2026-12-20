import { z } from 'zod';
import { MODEL_IDS } from '#lib/scene3d/anchors.ts';
import type { Locale } from './locale.ts';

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
	/** Id cảnh vẽ phác trong scenes.json của sách; không có thì trang phải chỉ hiện bản đồ. */
	scene: z.string().optional()
});

/** Các hình vẽ phác có sẵn (xem src/lib/scene/prims.ts). */
export const SCENE_KINDS = [
	'ground', 'mountain', 'sun', 'moon', 'stars', 'cloud', 'birds', 'person', 'crowd', 'sheep',
	'bush', 'flame', 'pillarFire', 'waveWall', 'tent', 'lightning', 'pyramid', 'temple', 'bricks',
	'river', 'frog', 'hail', 'house', 'palm', 'pool', 'rock', 'calf', 'altar', 'tabernacle', 'manna',
	'swarm', 'cow', 'veil', 'basket', 'serpent', 'ark', 'menorah',
	// Hình chi tiết cho phần giải thích nghi thức
	'drops', 'censer', 'bread', 'jar', 'scroll', 'scales', 'horn', 'ephod', 'plan', 'wheel', 'years',
	'field', 'sheaf', 'laver', 'dove', 'cloth', 'fish', 'mark', 'goat', 'curtain', 'table', 'coins',
	'grainBasket', 'grainHeap', 'sickle', 'cityGate', 'sandal', 'baby',
	// Tân Ước
	'boat', 'cross', 'tomb', 'donkey', 'star', 'manger', 'cup'
] as const;
/** Chuyển động lặp lại khi dừng ở sự kiện. */
export const SCENE_LOOPS = ['flicker', 'sway', 'drift', 'bob', 'flash', 'pulse', 'fall', 'hop', 'buzz'] as const;

/** Độ lệch so với vị trí cuối, áp dụng lúc bắt đầu đoạn đường rồi giảm dần về 0 khi đến nơi. */
const SceneDelta = z.object({ x: z.number(), y: z.number(), r: z.number(), s: z.number(), o: z.number() }).partial();

export const SceneItem = z.object({
	k: z.enum(SCENE_KINDS),
	/** Tọa độ trong khung 400 × 300, gốc hình là điểm chạm đất ở giữa. */
	x: z.number(),
	y: z.number(),
	s: z.number().positive().default(1),
	flip: z.boolean().default(false),
	/** Tham số riêng của từng hình, vd { "pose": "raise", "staff": true }. */
	p: z.record(z.string(), z.union([z.number(), z.string(), z.boolean()])).default({}),
	/** Giây chờ trước khi bắt đầu vẽ; mặc định vẽ lần lượt theo thứ tự. */
	d: z.number().min(0).optional(),
	loop: z.enum(SCENE_LOOPS).optional(),
	from: SceneDelta.optional()
});

/** Nhãn có đường chỉ: chữ nằm ở (x, y), đầu mũi tên chỉ tới `to`. Xuống dòng bằng "\n". */
export const Label = z.object({
	x: z.number(),
	y: z.number(),
	text: z.string().min(1).max(60),
	to: z.tuple([z.number(), z.number()]).optional(),
	/** Căn chữ quanh điểm (x, y). */
	anchor: z.enum(['start', 'middle', 'end']).default('middle')
});

export const Scene = z.object({
	time: z.enum(['day', 'night']).default('day'),
	/** Mô tả cho trình đọc màn hình. */
	alt: z.string(),
	items: z.array(SceneItem).min(1)
});

export const Hypothesis = z.object({
	id: z.string(),
	label: z.string(),
	description: z.string(),
	default: z.boolean().optional()
});

/** Một hồi của câu chuyện; gom các sự kiện liên tiếp trên thanh thời gian. */
export const Act = z.object({
	id: z.string(),
	title: z.string(),
	/** Id sự kiện đầu tiên của hồi; hồi kéo dài đến trước hồi kế tiếp. */
	start: z.string()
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
	hypotheses: z.array(Hypothesis).default([]),
	acts: z.array(Act).default([]),
	/** full = mọi câu của sách phải thuộc đúng một sự kiện (kiểm tra lúc build). */
	coverage: z.enum(['full', 'partial']).default('partial')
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

export type Act = z.infer<typeof Act>;
export type Place = z.infer<typeof Place>;
export type Character = z.infer<typeof Character>;
export type Ref = z.infer<typeof Ref>;
export type BibleEvent = z.infer<typeof Event>;
export type Hypothesis = z.infer<typeof Hypothesis>;
export type BookMeta = z.infer<typeof BookMeta>;
export type RouteFeature = z.infer<typeof RouteFeature>;
export type Scene = z.infer<typeof Scene>;
export type Label = z.infer<typeof Label>;
export type ExplainStep = z.infer<typeof ExplainStep>;
export type Explain = z.infer<typeof Explain>;
export type ImageInfo = z.infer<typeof ImageInfo>;
export type PhotoView = z.infer<typeof PhotoView>;
export type ModelStep = z.infer<typeof ModelStep>;
export type ModelTag = z.infer<typeof ModelTag>;
export type InfoCard = z.infer<typeof InfoCard>;
export type SceneItem = z.infer<typeof SceneItem>;
export type SceneKind = (typeof SCENE_KINDS)[number];

/** Mọi thứ một trang sách cần — dữ liệu thuần, serialize được. */
export interface BookBundle {
	meta: BookMeta;
	events: BibleEvent[];
	routes: RouteFeature[];
	places: Record<string, Place>;
	characters: Record<string, Character>;
	/** Chỉ các cảnh sự kiện của sách này dùng. */
	scenes: Record<string, Scene>;
	/** Bản giải thích chi tiết, khóa theo id sự kiện (chỉ các sự kiện có). */
	explain: Record<string, Explain>;
	/** Ảnh các bước Chi tiết dùng (kèm ghi công), khóa theo id ảnh. */
	images: Record<string, ImageInfo>;
	/** Bản dịch nội dung theo ngôn ngữ (chỉ phần sách này dùng); thiếu chỗ nào thì dùng bản gốc. */
	locales: Partial<Record<Locale, BookLocale>>;
}


/**
 * Bản giải thích chi tiết của một sự kiện: chuỗi các bước, mỗi bước là một khung vẽ phác có chú thích
 * và nhãn chỉ vào từng vật. Dùng cho nội dung khó hình dung như nghi thức và luật lệ.
 */
/** Ảnh thật (Wikimedia Commons): thông tin ghi công lấy từ content/images.lock.json. */
export const ImageInfo = z.object({
	file: z.string(),
	w: z.number(),
	h: z.number(),
	alt: z.string(),
	author: z.string(),
	license: z.string(),
	licenseUrl: z.string().default(''),
	source: z.string()
});
export const ImageLock = z.record(z.string(), ImageInfo);

/** Vị trí khung nhìn trên ảnh: tâm (x, y) tính theo tỉ lệ 0..1 của ảnh và độ phóng đại (1 = vừa khung). */
export const PhotoView = z.object({
	id: z.string(),
	x: z.number().min(0).max(1).default(0.5),
	y: z.number().min(0).max(1).default(0.5),
	zoom: z.number().min(1).max(4).default(1)
});

/** Thẻ thông tin dạng infographic cho bước không có ảnh phù hợp: vài ý, mỗi ý có số/ký hiệu lớn. */
export const InfoCard = z.object({
	kicker: z.string().max(40).optional(),
	title: z.string().max(80),
	points: z.array(z.object({ k: z.string().max(8), t: z.string().max(110) })).min(1).max(5)
});

/** Khung nhìn 3D: camera quay quanh điểm nhìn (độ, đơn vị khuỷu tay). az = 0 nhìn từ cửa vào; el = góc ngẩng. */
export const ModelView = z.object({
	az: z.number(),
	el: z.number().min(3).max(88),
	dist: z.number().positive(),
	target: z.tuple([z.number(), z.number(), z.number()]).default([0, 0, 0])
});
export const ModelTag = z.object({
	anchor: z.string(),
	text: z.string().min(1).max(70),
	/** Vị trí nhãn so với điểm neo, tính bằng px; mặc định chếch lên phải. */
	dx: z.number().default(36),
	dy: z.number().default(-32)
});
/** Mô hình 3D tự dựng (three.js) theo mô tả trong Kinh Thánh; dùng khi không có ảnh thật. */
export const ModelStep = z.object({
	id: z.enum(MODEL_IDS),
	view: ModelView,
	/** Nhóm của mô hình cần ẩn ở bước này (vd mái và vách để thấy bên trong). */
	hide: z.array(z.string()).default([]),
	/** Tách các bộ phận (0..1), vd mở nắp hòm. */
	explode: z.number().min(0).max(1).default(0),
	tags: z.array(ModelTag).default([]),
	/** Đoạn Kinh Thánh làm căn cứ, hiện dưới mô hình. */
	ref: z.string().max(60).optional()
});

export const ExplainStep = z.object({
	/** Lời giải thích hiện bên dưới tranh. */
	caption: z.string().min(1).max(260),
	/** Ảnh thật làm nền bước này (ưu tiên). Nhãn dùng tọa độ khung 400 × 300 như tranh phác. */
	photo: PhotoView.optional(),
	/** Thẻ thông tin: thay cho ảnh khi chưa có ảnh phù hợp, và dùng dự phòng khi ảnh chưa tải được. */
	card: InfoCard.optional(),
	/** Mô hình 3D tự dựng, ưu tiên hơn ảnh. */
	model: ModelStep.optional(),
	/** Dùng kèm các hình của cảnh chính (scenes.json) làm nền; chỉ áp dụng cho bước vẽ phác. */
	base: z.boolean().default(false),
	time: z.enum(['day', 'night']).optional(),
	/** Máy quay cho bước vẽ phác: tâm (x, y) trong khung 400 × 300 và độ phóng đại. */
	focus: z.object({ x: z.number(), y: z.number(), s: z.number().min(1).max(3) }).optional(),
	items: z.array(SceneItem).default([]),
	labels: z.array(Label).default([])
});
export const Explain = z.object({ steps: z.array(ExplainStep).min(2).max(10) });

// ---- Bản dịch nội dung (content/locales/<mã>/) ----
// Mỗi file khóa theo id của nội dung gốc. Giới hạn độ dài giống bản gốc vì nhãn, thẻ có kích thước cố định.
// Mọi trường đều không bắt buộc: chỗ nào chưa dịch thì hiện bản gốc, `npm run validate` liệt kê chỗ thiếu.
const Txt = z.string().min(1);

export const PlaceText = z.strictObject({ name: Txt, aliases: z.array(z.string()).default([]), note: Txt.optional() });
export const CharacterText = z.strictObject({ name: Txt, aliases: z.array(z.string()).default([]), summary: Txt });
export const CanonText = z.strictObject({
	groups: z.record(z.string(), Txt).default({}),
	books: z.record(z.string(), Txt).default({})
});
export const BookMetaText = z.strictObject({
	title: Txt.optional(),
	shortTitle: Txt.optional(),
	abbr: Txt.optional(),
	intro: Txt.optional(),
	hypotheses: z.record(z.string(), z.strictObject({ label: Txt, description: Txt })).default({}),
	acts: z.record(z.string(), Txt).default({})
});
export const EventText = z.strictObject({ title: Txt, summary: Txt });
export const SceneText = z.strictObject({ alt: Txt });
/** Một bước Chi tiết: các mảng (labels, points, tags) theo đúng thứ tự và số lượng của bản gốc. */
export const ExplainStepText = z.strictObject({
	caption: Txt.max(260),
	labels: z.array(Txt.max(60)).optional(),
	card: z
		.strictObject({
			kicker: z.string().max(40).optional(),
			title: Txt.max(80),
			points: z.array(z.strictObject({ k: z.string().max(8).optional(), t: Txt.max(110) }))
		})
		.optional(),
	tags: z.array(Txt.max(70)).optional(),
	ref: Txt.max(60).optional()
});
export const ExplainText = z.strictObject({ steps: z.array(ExplainStepText) });

/** Bản dịch đi kèm gói dữ liệu một sách. */
export type BookLocale = {
	meta?: z.infer<typeof BookMetaText>;
	events: Record<string, z.infer<typeof EventText>>;
	scenes: Record<string, z.infer<typeof SceneText>>;
	explain: Record<string, z.infer<typeof ExplainText>>;
	places: Record<string, z.infer<typeof PlaceText>>;
	characters: Record<string, z.infer<typeof CharacterText>>;
};
export type CanonText = z.infer<typeof CanonText>;
