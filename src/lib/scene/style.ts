/**
 * Phong cách vẽ cảnh. 'watercolor' = lớp màu nước (mặc định, chủ sản phẩm chọn 20/12/2026);
 * 'sketch' = bản phác mực cũ, giữ lại để so sánh. Đổi hằng này, hoặc mở trang với `?scene=sketch`
 * / `?scene=watercolor` để xem thử không cần build lại.
 */
export type SceneStyle = 'watercolor' | 'sketch';
// Mặc định màu nước (v3, agy chấm vượt nét ký sự 4/4 tiêu chí); xem lại nét ký sự bằng ?scene=sketch.
export const SCENE_STYLE: SceneStyle = 'watercolor';

/** Hình giữ nét cứng, rõ viền (người, vật nuôi, cột lửa/mây): màu loang rất ít. */
export const CRISP_KINDS: ReadonlySet<string> = new Set([
	'person', 'crowd', 'sheep', 'baby', 'donkey', 'cow', 'calf', 'goat', 'pillarFire', 'flame', 'dove', 'fish',
	'serpent', 'frog', 'ark', 'altar', 'menorah', 'censer', 'scroll', 'cross', 'cup', 'sandal', 'basket', 'jar'
]);
/** Mảng lớn: loang mạnh, thêm lớp nước chồng. */
export const WATER_KINDS: ReadonlySet<string> = new Set(['river', 'pool', 'waveWall', 'drops', 'hail']);
export const GLOW_KINDS: ReadonlySet<string> = new Set(['pillarFire', 'flame', 'sun', 'moon', 'lightning']);

/** Vân giấy: một ô 160px liền mạch (stitchTiles), trình duyệt raster một lần rồi lặp, không chạy lại bộ lọc. */
const grainSvg =
	`<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='g' x='0' y='0' width='100%' height='100%'>` +
	`<feTurbulence type='fractalNoise' baseFrequency='0.45' numOctaves='2' seed='9' stitchTiles='stitch'/>` +
	`<feColorMatrix values='0 0 0 0 0.55  0 0 0 0 0.48  0 0 0 0 0.38  0.75 0 0 0 -0.32'/></filter>` +
	`<rect width='160' height='160' filter='url(#g)'/></svg>`;
export const GRAIN_URI = `data:image/svg+xml,${encodeURIComponent(grainSvg)}`;

/** Hình không bị lớp bóng tím (multiply) phủ: mây phải giữ trắng ấm. */
export const NO_SHADE_KINDS: ReadonlySet<string> = new Set(['cloud']);

/** Vật/người tiền cảnh được lót giấy đặc dưới lớp màu trong. */
export const BACKED_KINDS: ReadonlySet<string> = new Set([
	'person', 'crowd', 'baby', 'altar', 'tabernacle', 'house', 'temple', 'tent', 'pyramid', 'bricks', 'ark', 'menorah',
	'laver', 'table', 'waveWall', 'sheep', 'cow', 'calf', 'goat', 'donkey'
]);
