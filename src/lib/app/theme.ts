// Bảng màu lấy từ chất liệu của câu chuyện:
// đá sa thạch Sinai, nước Biển Đỏ, xanh tekhelet (màu chỉ trên áo tua, Dân 15:38) cho đường đi,
// và màu trụ lửa cho vị trí hiện tại của dân sự.
export const MAP = {
	sea: '#82cde8',
	seaDeep: '#24435a',
	land: '#f6dfab',
	landEdge: '#d3b68b',
	river: '#56abd1',
	route: '#7962c9',
	routePast: '#7962c9',
	fire: '#e59a2f',
	fireCore: '#fff3d6',
	place: '#3a2e22',
	// Lớp trực tuyến: sa mạc, núi đá, đồng xanh (châu thổ sông Nin), bóng địa hình.
	sand: '#dcc49a',
	rock: '#a88f6c',
	green: '#9aa874',
	shade: '#5a4430',
	light: '#f3e6c8',
	// Bầu trời khi nghiêng bản đồ 3D.
	skyDay: '#8fb6cf',
	horizon: '#e9dcc0'
} as const;

