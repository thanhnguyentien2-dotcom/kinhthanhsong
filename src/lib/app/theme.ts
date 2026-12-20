// Bảng màu bản đồ: một tấm bản đồ in trong sách, không phải bản đồ số.
// Ban ngày: giấy ngà, nước xanh nhạt như in một lớp mực loãng, địa hình nâu đỏ.
// Ban đêm: cùng tấm bản đồ ấy dưới ánh đèn, đất nâu sẫm, nước xanh đen.
// Đường đi luôn là xanh tekhelet (màu chỉ trên áo tua, Dân 15:38), vị trí hiện tại là màu trụ lửa;
// hai màu này khớp với --accent và --fire trong app.css.
export type MapPalette = {
	sea: string;
	/** Vệt mực đậm hơn dọc bờ, phía biển. */
	coast: string;
	land: string;
	landEdge: string;
	river: string;
	route: string;
	/** Viền giấy quanh đường đi và quanh các chấm. */
	paper: string;
	fire: string;
	/** Mực cho chấm địa danh. */
	ink: string;
	// Lớp trực tuyến: sa mạc, núi đá, đồng xanh (châu thổ sông Nin), bóng địa hình.
	sand: string;
	rock: string;
	green: string;
	shade: string;
	light: string;
	// Bầu trời khi nghiêng bản đồ 3D.
	sky: string;
	horizon: string;
	// Chữ trên bản đồ (nhãn là phần tử DOM, nhận màu qua biến CSS).
	label: string;
	labelSoft: string;
	labelWater: string;
	halo: string;
};

export const MAP_LIGHT: MapPalette = {
	sea: '#c9d8d8',
	coast: '#a3bdc3',
	land: '#f1e6cc',
	landEdge: '#6c929f',
	river: '#79a1af',
	route: '#2c4a9a',
	paper: '#fbf6ea',
	fire: '#d9822b',
	ink: '#241c14',
	sand: '#ead9b2',
	rock: '#cdb892',
	green: '#bcc694',
	shade: '#7a6040',
	light: '#fffaf0',
	sky: '#d5e3e6',
	horizon: '#f4ecd9',
	label: '#241c14',
	labelSoft: '#5c4f40',
	labelWater: '#345b70',
	halo: '#f6eedb'
};

export const MAP_DARK: MapPalette = {
	sea: '#182127',
	coast: '#22323b',
	land: '#383024',
	landEdge: '#5a7684',
	river: '#4d6d7c',
	route: '#9db0f2',
	paper: '#221d16',
	fire: '#e08a30',
	ink: '#ece2cd',
	sand: '#43392a',
	rock: '#4b4033',
	green: '#3b432e',
	shade: '#120e09',
	light: '#7d6c4e',
	sky: '#10161b',
	horizon: '#2b251c',
	label: '#ece2cd',
	labelSoft: '#bcae94',
	labelWater: '#9bbccb',
	halo: '#262018'
};

export const mapPalette = (dark: boolean): MapPalette => (dark ? MAP_DARK : MAP_LIGHT);

/** Giao diện đang tối? Cùng quy tắc với app.css: data-theme thắng, không có thì theo hệ thống. */
export function isDark(): boolean {
	if (typeof document === 'undefined') return false;
	const pref = document.documentElement.dataset.theme;
	if (pref === 'dark' || pref === 'light') return pref === 'dark';
	return typeof matchMedia !== 'undefined' && matchMedia('(prefers-color-scheme: dark)').matches;
}

/**
 * Báo khi giao diện đổi sáng/tối (người đọc đổi trong Cài đặt, hoặc hệ thống đổi khi đang "theo hệ thống").
 * Dành cho phần vẽ bằng WebGL (bản đồ, mô hình 3D) vốn không tự nhận biến CSS. Trả về hàm gỡ.
 */
export function watchDark(cb: (dark: boolean) => void): () => void {
	if (typeof document === 'undefined' || typeof matchMedia === 'undefined') return () => {};
	let last = isDark();
	const check = () => {
		const now = isDark();
		if (now !== last) cb((last = now));
	};
	const mo = new MutationObserver(check);
	mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
	const mq = matchMedia('(prefers-color-scheme: dark)');
	mq.addEventListener('change', check);
	return () => {
		mo.disconnect();
		mq.removeEventListener('change', check);
	};
}
