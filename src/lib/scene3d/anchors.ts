/**
 * Danh mục mô hình 3D: tên mô hình, các điểm neo (gắn nhãn) và các nhóm có thể ẩn/hiện.
 * Chỉ là dữ liệu thuần (không import three) để bước kiểm tra nội dung dùng được mà không nạp thư viện 3D.
 * Builder trong build.ts phải tạo đúng các tên này; lúc dựng ở chế độ dev sẽ cảnh báo nếu lệch.
 */
export const MODELS = {
	/** Đền Tạm và sân (Xuất 26–27, 36–38). Đơn vị: khuỷu tay (≈ 45 cm). Cửa hướng về +z. */
	tabernacle: {
		anchors: ['court', 'gate', 'altar', 'laver', 'tent', 'holy', 'most-holy', 'veil', 'ark', 'table', 'menorah', 'incense', 'roof-layers', 'boards'],
		groups: ['roof', 'wall-near', 'court-near']
	},
	/** Y phục thầy tế lễ thượng phẩm (Xuất 28). */
	ephod: {
		anchors: ['turban-plate', 'shoulder-stone', 'breastplate', 'ephod', 'girdle', 'hem', 'robe'],
		groups: []
	},
	/** Hòm giao ước và nắp thi ân (Xuất 25:10–22). */
	ark: {
		anchors: ['mercy-seat', 'cherub', 'pole', 'ring', 'tablets', 'crown', 'wood'],
		groups: ['lid']
	},
	/** Bàn thờ của lễ thiêu (Xuất 27:1–8). */
	altar: {
		anchors: ['horn', 'grate', 'fire', 'pole', 'ring', 'bronze'],
		groups: []
	}
} as const;

export type ModelId = keyof typeof MODELS;
export const MODEL_IDS = Object.keys(MODELS) as [ModelId, ...ModelId[]];
