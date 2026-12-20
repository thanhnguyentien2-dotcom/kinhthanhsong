import type { SceneKind } from '#lib/content/schema.ts';

/**
 * Thư viện hình vẽ phác: mỗi hình là vài nét mực (lines) và mảng màu loang (wash) bên dưới.
 * Gốc tọa độ là điểm chạm đất ở giữa hình, trục y hướng xuống (y âm = phía trên).
 * Nét được làm lệch ngẫu nhiên theo seed cố định, nên cùng cảnh luôn ra cùng hình (khớp prerender).
 */
/** flat: không phủ lớp sáng/bóng (bọt sóng, tia sáng, dải sáng). */
/** soft: tia quạt không viền, tô bằng gradient hướng tâm (Sketch gắn gradient riêng cho trụ lửa). */
export type Wash = { d: string; c: string; o?: number; flat?: boolean; soft?: boolean };
/** ink: màu nét riêng (vd sao trên nền trời đêm). */
/** wc: bản vẽ riêng cho lớp màu nước (thay wash/lines của bản phác khi có); bản phác không bị ảnh hưởng. */
export type Shape = { lines: string[]; wash: Wash[]; ink?: string; wc?: { wash: Wash[]; lines?: string[] } };
type Params = Record<string, number | string | boolean>;
type Pt = [number, number];

export const COLOR = {
	robe: '#b5653d',
	robes: ['#b5653d', '#7d8fa0', '#a68a5b', '#8c6f8e', '#6f8a63'],
	skin: '#e8c49c',
	fire: '#f0a03a',
	fireCore: '#ffd986',
	sea: '#5b93b8',
	sand: '#d8b77c',
	rock: '#b39a78',
	green: '#7f9450',
	cloud: '#ffffff',
	storm: '#8d8f99',
	stone: '#cfc6b4',
	wool: '#f4efe4',
	sun: '#f6cf6e',
	moon: '#f3e6b8',
	bolt: '#ffe27a'
};

const f = (n: number) => Math.round(n * 10) / 10;

export class Pen {
	#s: number;
	constructor(seed: number) {
		this.#s = seed | 0;
	}
	/** Số ngẫu nhiên 0..1 (mulberry32). */
	rnd() {
		let t = (this.#s = (this.#s + 0x6d2b79f5) | 0);
		t = Math.imul(t ^ (t >>> 15), 1 | t);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	}
	j(a: number) {
		return (this.rnd() - 0.5) * 2 * a;
	}
	/** Đường cong trơn (Catmull-Rom) qua các điểm, mỗi điểm lệch nhẹ như nét tay. */
	curve(pts: Pt[], jit = 0.8, closed = false): string {
		const p = pts.map(([x, y]) => [x + this.j(jit), y + this.j(jit)] as Pt);
		const n = p.length;
		const at = (i: number) => (closed ? p[(i + n) % n] : p[Math.min(Math.max(i, 0), n - 1)]);
		let d = `M${f(p[0][0])} ${f(p[0][1])}`;
		for (let i = 0; i < (closed ? n : n - 1); i++) {
			const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
			d += `C${f(p1[0] + (p2[0] - p0[0]) / 6)} ${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)} ${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])} ${f(p2[1])}`;
		}
		return closed ? d + 'Z' : d;
	}
	/** Đường gấp khúc thẳng (nhà, cột, gạch), góc giữ nguyên, chỉ lệch nhẹ như nét tay. */
	poly(pts: Pt[], jit = 0.5, closed = false): string {
		const d = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${f(x + this.j(jit))} ${f(y + this.j(jit))}`).join('');
		return closed ? d + 'Z' : d;
	}
	ellipse(cx: number, cy: number, rx: number, ry: number, jit = 0.6, wobble = 0, k = 8): string {
		const pts: Pt[] = [];
		for (let i = 0; i < k; i++) {
			const a = (i / k) * Math.PI * 2;
			const w = 1 + this.j(wobble);
			pts.push([cx + Math.cos(a) * rx * w, cy + Math.sin(a) * ry * w]);
		}
		return this.curve(pts, jit, true);
	}
}

const num = (p: Params, k: string, d: number) => (typeof p[k] === 'number' ? (p[k] as number) : d);
const mirror = (pts: Pt[]): Pt[] => pts.map(([x, y]) => [-x, y]);

function ground(pen: Pen, p: Params): Shape {
	const w = num(p, 'w', 460);
	const lines = [pen.curve([[-w / 2, 0], [-w / 4, -2], [0, 1], [w / 4, -1.5], [w / 2, 0]], 1.2)];
	if (p.hills) lines.unshift(pen.curve([[-w / 2, -4], [-w / 4, -22], [-w / 10, -9], [w / 6, -18], [w / 2, -3]], 2));
	for (let i = 0; i < 7; i++) {
		const x = pen.j(w / 2.4);
		const y = 10 + pen.rnd() * 55;
		lines.push(pen.curve([[x, y], [x + 8 + pen.rnd() * 14, y + pen.j(1)]], 0.6));
	}
	// Mảng đất trải rộng quá khung để khung rộng hơn 4:3 không hở hai bên.
	const fill = 'M-900 0L900 0L900 400L-900 400Z';
	return { lines, wash: [{ d: fill, c: String(p.color ?? COLOR.sand), o: 0.45 }] };
}

function mountain(pen: Pen, p: Params): Shape {
	const w = num(p, 'w', 180);
	const h = num(p, 'h', 120);
	const pts: Pt[] = [
		[-w / 2, 0], [-w * 0.33, -h * 0.34], [-w * 0.19, -h * 0.55], [-w * 0.07, -h * 0.9], [0, -h],
		[w * 0.08, -h * 0.87], [w * 0.2, -h * 0.6], [w * 0.34, -h * 0.38], [w / 2, 0]
	];
	const outline = pen.curve(pts, 2.5);
	const lines = [
		outline,
		pen.curve([[0, -h], [-w * 0.05, -h * 0.62], [-w * 0.13, -h * 0.3]], 2),
		pen.curve([[w * 0.08, -h * 0.87], [w * 0.11, -h * 0.5], [w * 0.2, -h * 0.22]], 2)
	];
	// Gạch bóng sườn phải.
	for (let i = 0; i < 5; i++) {
		const t = 0.25 + i * 0.13;
		const x = w * (0.08 + t * 0.3);
		const y = -h * (0.85 - t * 0.85);
		lines.push(pen.curve([[x, y], [x + 7, y + 9]], 0.5));
	}
	return { lines, wash: [{ d: outline + 'Z', c: String(p.color ?? COLOR.rock), o: 0.5 }] };
}

function sun(pen: Pen, p: Params): Shape {
	const r = num(p, 'r', 16);
	const disc = pen.ellipse(0, 0, r, r, 0.6);
	const lines = [disc];
	for (let i = 0; i < 8; i++) {
		const a = (i / 8) * Math.PI * 2 + 0.2;
		lines.push(pen.curve([[Math.cos(a) * (r + 5), Math.sin(a) * (r + 5)], [Math.cos(a) * (r + 12), Math.sin(a) * (r + 12)]], 0.6));
	}
	return { lines, wash: [{ d: disc, c: COLOR.sun, o: 0.7 }] };
}

function moon(_pen: Pen, p: Params): Shape {
	const r = num(p, 'r', 13);
	const d = `M0 ${-r}A${r} ${r} 0 1 0 0 ${r}A${r * 0.72} ${r} 0 1 1 0 ${-r}Z`;
	return { lines: [d], wash: [{ d, c: COLOR.moon, o: 0.85 }] };
}

function stars(pen: Pen, p: Params): Shape {
	const n = num(p, 'n', 14);
	const w = num(p, 'w', 360);
	const h = num(p, 'h', 90);
	let d = '';
	for (let i = 0; i < n; i++) {
		const x = pen.rnd() * w - w / 2;
		const y = -pen.rnd() * h;
		const s = 1.5 + pen.rnd() * 2;
		d += `M${f(x - s)} ${f(y)}L${f(x + s)} ${f(y)}M${f(x)} ${f(y - s)}L${f(x)} ${f(y + s)}`;
	}
	return { lines: [d], wash: [], ink: COLOR.moon };
}

function cloud(pen: Pen, p: Params): Shape {
	const w = num(p, 'w', 70);
	const d = pen.curve(
		[
			[-w / 2, 0], [-w * 0.46, -w * 0.13], [-w * 0.3, -w * 0.21], [-w * 0.14, -w * 0.18], [0, -w * 0.33],
			[w * 0.18, -w * 0.29], [w * 0.31, -w * 0.17], [w * 0.46, -w * 0.14], [w / 2, 0]
		],
		1,
		true
	);
	const base = { lines: [d], wash: [{ d, c: p.storm ? COLOR.storm : COLOR.cloud, o: p.storm ? 0.7 : 0.85 }] };
	// Màu nước: vài cụm wash chồng nhau (không viền đóng kín); chỉ nhân sau cùng để bản phác giữ nguyên.
	const puff = (cx: number, cy: number, rx: number, ry: number) => pen.ellipse(cx, cy, rx, ry, 0.8, 0.12, 9);
	const bodyD = pen.ellipse(0, -w * 0.09, w * 0.5, w * 0.12, 1, 0.1, 10);
	const wash: Wash[] = [{ d: bodyD, c: p.storm ? '#a6a9b3' : '#f3eee3', o: 0.85 }];
	if (p.storm) wash.push({ d: pen.ellipse(0, -w * 0.04, w * 0.4, w * 0.07, 0.8, 0.1, 9), c: '#7d8190', o: 0.5 });
	wash.push({ d: puff(-w * 0.2, -w * 0.15, w * 0.2, w * 0.13), c: p.storm ? '#c3c6cf' : '#fffaf0', o: 0.92 });
	wash.push({ d: puff(w * 0.06, -w * 0.23, w * 0.24, w * 0.15), c: p.storm ? '#c9ccd4' : '#fffaf0', o: 0.92 });
	wash.push({ d: puff(w * 0.28, -w * 0.12, w * 0.17, w * 0.1), c: p.storm ? '#c3c6cf' : '#fffaf0', o: 0.9 });
	return { ...base, wc: { wash, lines: [] } };
}

function birds(pen: Pen, p: Params): Shape {
	const n = num(p, 'n', 3);
	const lines: string[] = [];
	for (let i = 0; i < n; i++) {
		const x = i * 16 + pen.j(4);
		const y = pen.j(6);
		lines.push(pen.curve([[x - 5, y - 2], [x - 2, y - 1], [x, y + 1], [x + 2, y - 1], [x + 5, y - 2]], 0.3));
	}
	return { lines, wash: [] };
}

/**
 * Một người mặc áo choàng.
 * pose: stand | staff | raise | kneel | tablets | carry | dance | throw | strike.
 * p.crown: khăn vua Ai Cập; p.beard: râu; p.robe: màu áo; p.spots: nổi ghẻ chốc.
 */
function person(pen: Pen, p: Params): Shape {
	const pose = String(p.pose ?? 'stand');
	const kneel = pose === 'kneel';
	const hy = kneel ? -38 : -56;
	const sy = hy + 9;
	const hem = kneel ? [-14, 13] : [-11, 11];
	const robe = pen.curve([[-5, sy], [-7.5, sy + 11], [hem[0], -1], [hem[1], -1], [7.5, sy + 11], [5, sy]], 0.5, true);
	const head = pen.ellipse(0, hy, 5.5, 6, 0.3);
	const lines = [robe, head];
	const wash: Wash[] = [
		{ d: robe, c: String(p.robe ?? COLOR.robe), o: 0.75 },
		{ d: head, c: COLOR.skin, o: 0.8 }
	];
	// Đôi nét mặt và nếp áo đủ để nhân vật đọc được khi để lớn, nhưng vẫn gọn trong tranh thu nhỏ.
	lines.push(
		pen.curve([[-2.2, hy - 0.4], [-1.2, hy - 0.6]], 0.12),
		pen.curve([[1.2, hy - 0.6], [2.2, hy - 0.4]], 0.12),
		pen.curve([[0, hy + 0.7], [0.7, hy + 2.1]], 0.12),
		pen.curve([[-2.5, sy + 8], [-1, sy + 20], [-1.8, -2]], 0.3),
		pen.curve([[2.5, sy + 10], [1.2, sy + 19], [2, -2]], 0.3)
	);
	if (!p.veil) {
		const hair = pen.curve([[-4.5, hy - 1], [-3.7, hy - 5], [0, hy - 7], [4.2, hy - 4.5], [4.7, hy - 1]], 0.25);
		lines.push(hair);
	}
	if (p.veil) {
		const drape = pen.curve([[-8, hy - 1], [-7, hy - 11], [0, hy - 14], [7, hy - 11], [8, hy - 1], [11, sy + 14], [5, sy + 21], [5, hy + 4], [-5, hy + 4], [-5, sy + 21], [-11, sy + 14]], 0.4, true);
		lines.splice(1, 0, drape);
		wash.splice(1, 0, { d: drape, c: String(p.veilColor ?? '#d9c5a3'), o: 0.82 });
	}
	// Vầng sáng sau đầu: đánh dấu Chúa Giê-xu giữa đám đông.
	if (p.halo) {
		const h = pen.ellipse(0, hy - 1, 10, 10, 0.3, 0, 10);
		lines.unshift(h);
		wash.unshift({ d: h, c: COLOR.sun, o: 0.55 });
	}
	if (p.beard) lines.push(pen.curve([[-4, hy + 3], [0, hy + 11], [4, hy + 3]], 0.3));
	if (p.spots)
		for (const [x, y] of [[-3, hy - 1], [2.5, hy + 2], [-4, sy + 8], [3, sy + 14], [-6, sy + 24], [5, sy + 30]] as Pt[]) {
			const d = pen.ellipse(x, y, 1.6, 1.6, 0.1, 0, 6);
			lines.push(d);
			wash.push({ d, c: '#b23a3a', o: 0.9 });
		}
	if (p.crown) {
		const c = pen.curve([[-8, hy + 6], [-7, hy - 6], [0, hy - 9], [7, hy - 6], [8, hy + 6], [5, hy + 2], [0, hy - 4], [-5, hy + 2]], 0.3, true);
		lines.push(c, pen.curve([[-6, hy - 2], [6, hy - 2]], 0.3));
		wash.push({ d: c, c: '#d9b44a', o: 0.9 });
	}

	const arm = (pts: Pt[]) => lines.push(pen.curve(pts, 0.4));
	const L: Pt[] = [[-5, sy + 1], [-8, sy + 12], [-8, sy + 20]];
	if (pose === 'raise') {
		const up: Pt[] = [[5, sy + 1], [12, sy - 8], [17, sy - 19]];
		arm(up);
		arm(mirror(up));
		if (p.staff) lines.push(pen.curve([[13, sy - 38], [21, sy - 2]], 0.4));
	} else if (pose === 'staff') {
		arm(L);
		arm([[5, sy + 1], [10, sy + 10], [14, sy + 13]]);
		lines.push(pen.curve([[15, sy - 16], [15.5, 0]], 0.4));
	} else if (pose === 'kneel') {
		arm([[4, sy + 2], [11, sy + 5], [17, sy]]);
		arm([[-3, sy + 2], [7, sy + 9], [15, sy + 6]]);
	} else if (pose === 'tablets') {
		arm([[-5, sy + 1], [-7, sy + 9], [-3, sy + 14]]);
		arm([[5, sy + 1], [7, sy + 9], [3, sy + 14]]);
		for (const x of [-9, 1]) {
			const t = pen.curve([[x, sy + 19], [x, sy + 8], [x + 4, sy + 4], [x + 8, sy + 8], [x + 8, sy + 19]], 0.3, true);
			lines.push(t);
			wash.push({ d: t, c: COLOR.stone, o: 0.9 });
		}
	} else if (pose === 'carry') {
		const up: Pt[] = [[5, sy + 1], [10, sy - 5], [7, hy - 9]];
		arm(up);
		arm(mirror(up));
		const b = pen.poly([[-10, hy - 9], [10, hy - 9], [10, hy - 17], [-10, hy - 17]], 0.4, true);
		lines.push(b);
		wash.push({ d: b, c: '#a8573a', o: 0.85 });
	} else if (pose === 'dance') {
		arm([[5, sy + 1], [12, sy - 9], [15, sy - 20]]);
		arm([[-5, sy + 1], [-13, sy + 4], [-20, sy]]);
		const t = pen.ellipse(17, sy - 24, 6, 6, 0.3);
		lines.push(t);
		wash.push({ d: t, c: '#e2c27a', o: 0.9 });
	} else if (pose === 'throw') {
		arm([[5, sy + 1], [13, sy - 4], [19, sy - 10]]);
		arm(L);
		lines.push(pen.curve([[17, sy - 6], [26, sy - 13], [36, sy - 16]], 0.4));
		for (const x of [24, 30, 35]) lines.push(pen.ellipse(x, sy - 16 + (x - 24) * -0.2, 2.5, 1.5, 0.2, 0, 6));
	} else if (pose === 'spread') {
		// Hai tay dang ngang.
		const out: Pt[] = [[5, sy + 1], [15, sy + 1], [25, sy - 1]];
		arm(out);
		arm(mirror(out));
	} else if (pose === 'teach') {
		// Một tay đưa ra phía trước, như đang giảng.
		arm(L);
		arm([[5, sy + 1], [13, sy + 1], [21, sy - 5]]);
	} else if (pose === 'strike') {
		arm(L);
		arm([[5, sy + 1], [11, sy + 6], [15, sy + 9]]);
		lines.push(pen.curve([[9, sy - 2], [32, -3]], 0.4));
	} else {
		arm(L);
		arm(mirror(L));
	}
	return { lines, wash };
}

/** Đám đông nhỏ, xếp ba hàng; hàng sau nhỏ hơn. */
function crowd(pen: Pen, p: Params): Shape {
	const n = num(p, 'n', 14);
	const w = num(p, 'w', 160);
	const lines: string[] = [];
	const wash: Wash[] = [];
	for (let i = 0; i < n; i++) {
		const row = i % 3;
		const s = 0.75 + row * 0.15;
		const x = -w / 2 + (w * (i + 0.5)) / n + pen.j(4);
		const y = row * 6;
		const body = pen.curve([[x - 2.5 * s, y - 13 * s], [x - 5 * s, y], [x + 5 * s, y], [x + 2.5 * s, y - 13 * s]], 0.3, true);
		const head = pen.ellipse(x, y - 16.5 * s, 2.6 * s, 2.8 * s, 0.2, 0, 6);
		lines.push(body, head);
		wash.push({ d: body, c: COLOR.robes[i % COLOR.robes.length], o: 0.7 });
	}
	return { lines, wash };
}

function sheep(pen: Pen): Shape {
	const body = pen.ellipse(0, -10, 10, 6.5, 0.5, 0.18, 10);
	const head = pen.curve([[8, -13], [14, -15], [16, -10], [11, -8]], 0.3, true);
	const lines = [body, head];
	for (const x of [-6, -2, 3, 7]) lines.push(pen.curve([[x, -5], [x + pen.j(1), 0]], 0.3));
	return { lines, wash: [{ d: body, c: COLOR.wool, o: 0.95 }, { d: head, c: '#5a4636', o: 0.7 }] };
}

function bush(pen: Pen): Shape {
	const crown = pen.ellipse(0, -14, 19, 12, 1.2, 0.3, 11);
	const lines = [
		crown,
		pen.curve([[-9, -16], [-3, -20], [4, -15], [10, -19]], 1),
		pen.curve([[0, 0], [-2, -5], [-7, -8]], 0.4),
		pen.curve([[0, 0], [3, -6], [7, -8]], 0.4)
	];
	return { lines, wash: [{ d: crown, c: COLOR.green, o: 0.6 }] };
}

function flame(pen: Pen, p: Params): Shape {
	const h = num(p, 'h', 30);
	const k = h / 30;
	const outer = pen.curve([[0, 0], [-8 * k, -8 * k], [-6 * k, -18 * k], [0, -h], [3 * k, -21 * k], [7 * k, -12 * k], [6 * k, -4 * k]], 0.6, true);
	const inner = pen.curve([[0, -3 * k], [-3 * k, -9 * k], [0, -18 * k], [3 * k, -9 * k]], 0.4, true);
	return { lines: [outer, inner], wash: [{ d: outer, c: COLOR.fire, o: 0.7 }, { d: inner, c: COLOR.fireCore, o: 0.9 }] };
}

/** Trụ lửa (ban đêm) hoặc trụ mây (p.cloud = true). */
function pillarFire(pen: Pen, p: Params): Shape {
	const h = num(p, 'h', 170);
	if (p.cloud) {
		// Trụ mây: các cụm mây chồng lên nhau, to dần về phía trên.
		const lines: string[] = [];
		const wash: Wash[] = [];
		const n = Math.max(4, Math.round(h / 22));
		for (let i = 0; i < n; i++) {
			const t = i / (n - 1);
			const r = 13 + t * 9;
			const d = pen.ellipse(pen.j(4), -r * 0.8 - t * (h - r * 1.6), r, r * 0.8, 0.6, 0.18, 10);
			lines.push(d);
			wash.push({ d, c: COLOR.cloud, o: 0.95 });
		}
		return { lines, wash };
	}
	const side: Pt[] = [[-10, 0], [-13, -h * 0.25], [-9, -h * 0.5], [-15, -h * 0.75], [-11, -h]];
	const right = mirror(side).reverse();
	const top: Pt[] = [[-5, -h - 14], [0, -h - 4], [5, -h - 19]];
	const outline = pen.curve([...side, ...top, ...right], 1.2, true);
	const lines = [outline];
	for (let i = 0; i < 3; i++) {
		const y0 = -h * (0.15 + i * 0.28);
		lines.push(pen.curve([[-5, y0], [3, y0 - 12], [-3, y0 - 26], [4, y0 - 38]], 0.8));
	}
	// Màu nước: 3 lớp wash (vỏ cam, thân vàng, lõi trắng ấm) và quạt tia sáng hướng lên.
	const layer = (k: number, top: number): string => {
		const sd: Pt[] = side.map(([x, y]) => [x * k, y * top] as Pt);
		const s2: Pt[] = [...sd, [-5 * k, -h * top - 14 * k], [0, -h * top - 4], [5 * k, -h * top - 19 * k], ...mirror(sd).reverse()];
		return pen.curve(s2, 0.8, true);
	};
	// Tia sáng: quạt mềm không viền, mỗi tia là 3 lớp chồng hẹp dần để mép tan, gradient hướng tâm làm mờ về phía xa.
	const rays: Wash[] = [];
	for (let i = 0; i < 7; i++) {
		const a = (-42 + i * 14 + pen.j(3)) * (Math.PI / 180);
		const len = h * (0.8 + pen.rnd() * 0.3);
		const wd = 20 + pen.rnd() * 10;
		const tx = Math.sin(a) * len;
		const ty = -h * 0.55 - Math.cos(a) * len;
		const nx = Math.cos(a);
		const ny = Math.sin(a);
		for (const k of [1, 0.62, 0.3]) {
			const hw = (wd / 2) * k;
			rays.push({
				d: `M${f(-hw * 0.2)} ${f(-h * 0.55)}L${f(tx - nx * hw)} ${f(ty - ny * hw)}L${f(tx + nx * hw)} ${f(ty + ny * hw)}L${f(hw * 0.2)} ${f(-h * 0.55)}Z`,
				c: '#ffe9ad',
				o: 0.13,
				flat: true,
				soft: true
			});
		}
	}
	return {
		lines,
		wash: [{ d: outline, c: COLOR.fire, o: 0.6 }],
		wc: {
			wash: [
				...rays,
				{ d: layer(1, 1), c: '#e87030', o: 0.72 },
				{ d: layer(0.62, 0.97), c: '#f7c452', o: 0.85 },
				{ d: layer(0.3, 0.9), c: '#fff8dc', o: 0.96 }
			]
		}
	};
}

/** Bức tường nước; mặt nước ở x = 0, thân kéo sang trái. flip để làm bức bên phải. */
function waveWall(pen: Pen, p: Params): Shape {
	const h = num(p, 'h', 150);
	const w = num(p, 'w', 200);
	const crest: Pt[] = [[0, 0], [3, -h * 0.3], [-2, -h * 0.6], [4, -h * 0.82], [12, -h * 0.97], [26, -h * 0.95], [27, -h * 0.87], [19, -h * 0.85]];
	const face = pen.curve(crest, 1);
	const body = pen.curve([...crest.slice(0, 5), [-w * 0.3, -h * 1.02], [-w * 0.7, -h * 0.94], [-w, -h * 0.98], [-w, 0]], 1, true);
	const lines = [face];
	// Các lớp sóng chạy ngang thân nước.
	for (let i = 1; i <= 6; i++) {
		const y = -h * (i / 7.2);
		const x0 = -4 + pen.j(2);
		lines.push(pen.curve([[x0, y], [-w * 0.12, y - 5], [-w * 0.26, y + 3], [-w * 0.42, y - 4], [-w * 0.6, y + 2]], 1.2));
	}
	for (let i = 0; i < 6; i++) lines.push(pen.ellipse(2 + pen.rnd() * 24, -h * (0.84 + pen.rnd() * 0.16), 1.8, 1.8, 0.2, 0, 6));
	const faceD = pen.curve([[0, 0], [3, -h * 0.3], [-2, -h * 0.6], [4, -h * 0.82], [-10, -h * 0.8], [-14, -h * 0.4], [-10, 0]], 0.5, true);
	// Màu nước: thân xanh trong, dải sáng ngọc cong theo tường nước, bọt kem dọc đỉnh và chấm bọt đặc.
	// Dải sáng ngọc ôm theo độ cong vách nước (mép trong sát mặt tường, mép ngoài cách ~15 đơn vị), thon dần ở hai đầu.
	const fx: Pt[] = [[-1, -h * 0.04], [2, -h * 0.3], [-3, -h * 0.6], [3, -h * 0.82], [8, -h * 0.92]];
	const gap = [4, 12, 15, 11, 5];
	const band = pen.curve([...fx.map(([x, y]) => [x - 1, y] as Pt), ...fx.map(([x, y], i) => [x - gap[i], y + (i === 4 ? 6 : 0)] as Pt).reverse()], 0.5, true);
	// Bọt: dải uốn lượn dày ở mép tách đôi (x ~ 26), mỏng và nhạt dần về phía thân sóng; mỗi đoạn là một dải kín có độ dày biến thiên.
	const foam: Wash[] = [];
	const segs = 5;
	for (let i = 0; i < segs; i++) {
		const t0 = i / segs;
		const t1 = (i + 1.35) / segs;
		const xa = 26 - t0 * w * 0.8;
		const xb = 26 - Math.min(t1, 1) * w * 0.8;
		const th = (t: number) => 9 * (1 - t) ** 1.4 + 1.6;
		const top: Pt[] = [];
		const bot: Pt[] = [];
		const m = 5;
		for (let j = 0; j <= m; j++) {
			const u = j / m;
			const t = t0 + (Math.min(t1, 1) - t0) * u;
			const x = xa + (xb - xa) * u;
			const yc = -h * 0.975 + Math.sin(t * 17 + pen.j(0.6)) * 3.2 + pen.j(0.8);
			const tk = th(t) * (0.75 + pen.rnd() * 0.5) * (j === 0 || j === m ? 0.55 : 1);
			top.push([x, yc - tk * 0.55]);
			bot.push([x, yc + tk * 0.45]);
		}
		foam.push({ d: pen.curve([...top, ...bot.reverse()], 0.5, true), c: '#f8f5ec', o: 0.95 - t0 * 0.5, flat: true });
	}
	for (let i = 0; i < 7; i++) foam.push({ d: pen.ellipse(8 + pen.rnd() * 20, -h * (0.8 + pen.rnd() * 0.16), 1.5, 1.3, 0.2, 0, 6), c: '#fffdf7', o: 0.8, flat: true });
	return {
		lines,
		wash: [
			{ d: body, c: '#2f6f9c', o: 0.82 },
			{ d: faceD, c: '#9fd0ea', o: 0.55 }
		],
		wc: {
			wash: [
				{ d: body, c: '#4a93be', o: 0.74 },
				{ d: band, c: '#8fd0e0', o: 0.2, flat: true },
				{ d: faceD, c: '#a9d8ee', o: 0.4, flat: true },
				...foam
			],
			lines
		}
	};
}

function tent(pen: Pen, p: Params): Shape {
	const w = num(p, 'w', 40);
	const h = num(p, 'h', 28);
	const body = pen.poly([[-w / 2, 0], [-w * 0.12, -h * 0.8], [0, -h], [w * 0.12, -h * 0.8], [w / 2, 0]], 0.6, true);
	const lines = [
		body,
		pen.curve([[0, -h], [-3, 0]], 0.4),
		pen.curve([[0, -h], [4, 0]], 0.4),
		pen.curve([[-w / 2, 0], [-w / 2 - 8, 2]], 0.3)
	];
	return { lines, wash: [{ d: body, c: '#c9a774', o: 0.75 }] };
}

function lightning(pen: Pen): Shape {
	const d = pen.curve([[0, 0], [-7, 18], [1, 19], [-6, 40], [11, 13], [2, 12], [7, 0]], 0.3, true);
	return { lines: [d], wash: [{ d, c: COLOR.bolt, o: 0.95 }] };
}

function pyramid(pen: Pen, p: Params): Shape {
	const w = num(p, 'w', 120);
	const h = num(p, 'h', 80);
	const body = pen.poly([[-w / 2, 0], [0, -h], [w / 2, 0]], 1, true);
	const lines = [body, pen.curve([[0, -h], [w * 0.14, 0]], 0.8)];
	for (let i = 1; i <= 4; i++) {
		const y = -h * (i / 5);
		const half = (w / 2) * (1 - i / 5);
		lines.push(pen.curve([[-half + 3, y], [half - 3, y]], 0.8));
	}
	return { lines, wash: [{ d: body, c: '#d9be8a', o: 0.7 }] };
}

/** Đền Ai Cập: mái phẳng, hàng cột. */
function temple(pen: Pen, p: Params): Shape {
	const w = num(p, 'w', 90);
	const h = num(p, 'h', 60);
	const roof = pen.poly([[-w / 2 - 4, -h], [w / 2 + 4, -h], [w / 2 + 4, -h + 10], [-w / 2 - 4, -h + 10]], 0.5, true);
	const lines = [roof, pen.curve([[-w / 2 - 6, 0], [w / 2 + 6, 0]], 0.6)];
	const wash: Wash[] = [{ d: roof, c: '#e2cfa6', o: 0.85 }];
	for (let i = 0; i < 5; i++) {
		const x = -w / 2 + 6 + (i * (w - 12)) / 4;
		const col = pen.poly([[x - 4, -h + 10], [x - 4, 0], [x + 4, 0], [x + 4, -h + 10]], 0.4, true);
		lines.push(col);
		wash.push({ d: col, c: '#e2cfa6', o: 0.7 });
	}
	return { lines, wash };
}

function bricks(pen: Pen, p: Params): Shape {
	const rows = num(p, 'rows', 3);
	const lines: string[] = [];
	const wash: Wash[] = [];
	for (let r = 0; r < rows; r++)
		for (let c = 0; c < rows - r + 1; c++) {
			const x = -((rows - r + 1) * 14) / 2 + c * 14 + (r % 2) * 1;
			const y = -r * 7;
			const b = pen.poly([[x, y], [x + 13, y], [x + 13, y - 6.5], [x, y - 6.5]], 0.3, true);
			lines.push(b);
			wash.push({ d: b, c: '#a8573a', o: 0.75 });
		}
	return { lines, wash };
}

/** Dải nước nằm ngang (sông Nin, biển); p.color đổi màu (vd nước hóa huyết). */
function river(pen: Pen, p: Params): Shape {
	const w = num(p, 'w', 460);
	const h = num(p, 'h', 26);
	const top = pen.curve([[-w / 2, -h / 2], [-w / 4, -h / 2 - 3], [0, -h / 2 + 2], [w / 4, -h / 2 - 2], [w / 2, -h / 2]], 1.2);
	const bottom = pen.curve([[-w / 2, h / 2], [-w / 4, h / 2 + 2], [0, h / 2 - 2], [w / 4, h / 2 + 3], [w / 2, h / 2]], 1.2);
	const lines = [top, bottom];
	for (let i = 0; i < 9; i++) {
		const x = pen.j(w / 2.3);
		const y = pen.j(h / 3);
		lines.push(pen.curve([[x, y], [x + 5, y - 2], [x + 10, y], [x + 15, y - 2]], 0.4));
	}
	const fill = `M${-w / 2} ${-h / 2}L${w / 2} ${-h / 2}L${w / 2} ${h / 2}L${-w / 2} ${h / 2}Z`;
	return { lines, wash: [{ d: fill, c: String(p.color ?? COLOR.sea), o: 0.75 }] };
}

function frog(pen: Pen): Shape {
	const body = pen.ellipse(0, -5, 7, 4.5, 0.4, 0.1, 8);
	const lines = [
		body,
		pen.ellipse(-3, -9.5, 1.8, 1.8, 0.1, 0, 6),
		pen.ellipse(3, -9.5, 1.8, 1.8, 0.1, 0, 6),
		pen.curve([[-6, -2], [-10, -4], [-11, 0]], 0.3),
		pen.curve([[6, -2], [10, -4], [11, 0]], 0.3)
	];
	return { lines, wash: [{ d: body, c: '#6f8f3c', o: 0.85 }] };
}

/** Mưa đá: vùng w × h phía trên gốc. */
function hail(pen: Pen, p: Params): Shape {
	const w = num(p, 'w', 120);
	const h = num(p, 'h', 110);
	let d = '';
	for (let i = 0; i < 26; i++) {
		const x = pen.rnd() * w - w / 2;
		const y = -pen.rnd() * h;
		d += `M${f(x)} ${f(y)}l${f(-2)} ${f(6)}`;
		if (i % 3 === 0) d += `M${f(x - 3)} ${f(y + 9)}a1.6 1.6 0 1 0 0.1 0`;
	}
	return { lines: [d], wash: [] };
}

/** Nhà mái bằng; p.blood: huyết chiên con bôi trên cột và mày cửa (Xuất 12:7). */
function house(pen: Pen, p: Params): Shape {
	const w = num(p, 'w', 60);
	const h = num(p, 'h', 44);
	const body = pen.poly([[-w / 2, 0], [-w / 2, -h], [w / 2, -h], [w / 2, 0]], 0.6, true);
	const side = pen.poly([[w / 2, 0], [w / 2, -h], [w / 2 + 12, -h + 7], [w / 2 + 12, -3]], 0.5, true);
	const roof = pen.poly([[-w / 2 - 3, -h], [w / 2 - 1, -h], [w / 2 + 14, -h + 7], [-w / 2 + 8, -h + 7]], 0.5, true);
	const door = pen.poly([[-7, 0], [-7, -24], [7, -24], [7, 0]], 0.3);
	const lines = [body, side, roof, door, pen.poly([[w / 4 - 4, -h + 10], [w / 4 + 5, -h + 10], [w / 4 + 5, -h + 18], [w / 4 - 4, -h + 18]], 0.3, true)];
	const wash: Wash[] = [
		{ d: side, c: '#b18f61', o: 0.78 },
		{ d: roof, c: '#c5a779', o: 0.88 },
		{ d: body, c: '#d9c295', o: 0.82 }
	];
	if (p.blood) {
		const frame = `M-10 0L-10 -27L10 -27L10 0L7 0L7 -24L-7 -24L-7 0Z`;
		wash.push({ d: frame, c: '#a3252a', o: 0.9 });
	}
	return { lines, wash };
}

function palm(pen: Pen, p: Params): Shape {
	const h = num(p, 'h', 70);
	const trunk = pen.curve([[0, 0], [3, -h * 0.4], [2, -h * 0.75], [6, -h]], 0.6);
	const lines = [trunk];
	for (let i = 1; i < 6; i++) lines.push(pen.curve([[-2 + i * 0.6, -h * (i / 6)], [4 + i * 0.6, -h * (i / 6) - 2]], 0.2));
	const top: Pt = [6, -h];
	const fronds: Pt[][] = [
		[top, [-8, -h - 8], [-22, -h + 4]],
		[top, [-4, -h - 14], [-16, -h - 12]],
		[top, [10, -h - 16], [22, -h - 10]],
		[top, [20, -h - 6], [30, -h + 8]],
		[top, [2, -h - 6], [-10, -h + 10]],
		[top, [14, -h + 2], [20, -h + 14]]
	];
	const wash: Wash[] = [];
	for (const fr of fronds) {
		lines.push(pen.curve(fr, 0.6));
		const [a, b, c] = fr;
		wash.push({ d: pen.curve([a, [b[0], b[1] - 3], c, [b[0], b[1] + 3]], 0.3, true), c: COLOR.green, o: 0.55 });
	}
	return { lines, wash };
}

function pool(pen: Pen, p: Params): Shape {
	const w = num(p, 'w', 120);
	const h = num(p, 'h', 22);
	const d = pen.ellipse(0, 0, w / 2, h / 2, 1, 0.06, 12);
	const lines = [d];
	for (let i = 0; i < 4; i++) {
		const x = pen.j(w / 3);
		lines.push(pen.curve([[x - 8, pen.j(h / 5)], [x, pen.j(1) - 2], [x + 8, pen.j(h / 5)]], 0.4));
	}
	return { lines, wash: [{ d, c: String(p.color ?? COLOR.sea), o: 0.75 }] };
}

/** Hòn đá; p.water: nước phun ra (Xuất 17:6). */
function rock(pen: Pen, p: Params): Shape {
	const w = num(p, 'w', 60);
	const h = num(p, 'h', 45);
	const body = pen.curve([[-w / 2, 0], [-w * 0.45, -h * 0.6], [-w * 0.2, -h], [w * 0.15, -h * 0.92], [w * 0.45, -h * 0.55], [w / 2, 0]], 1.5, true);
	const lines = [body, pen.curve([[w * 0.05, -h * 0.85], [w * 0.12, -h * 0.55], [w * 0.05, -h * 0.35]], 0.6), pen.curve([[-w * 0.25, -h * 0.4], [-w * 0.1, -h * 0.25]], 0.5)];
	const wash: Wash[] = [{ d: body, c: '#a99377', o: 0.8 }];
	if (p.water) {
		const s = pen.curve([[w * 0.08, -h * 0.4], [w * 0.4, -h * 0.35], [w * 0.62, -h * 0.12], [w * 0.75, 0], [w * 0.55, 3], [w * 0.4, -h * 0.15], [w * 0.1, -h * 0.3]], 0.6, true);
		const puddle = pen.ellipse(w * 0.85, 3, w * 0.35, 5, 0.4, 0.05, 10);
		lines.push(s, puddle);
		wash.push({ d: s, c: '#7fbfe0', o: 0.85 }, { d: puddle, c: COLOR.sea, o: 0.7 });
	}
	return { lines, wash };
}

/** Bò con bằng vàng trên bệ đá (Xuất 32:4). */
function calf(pen: Pen): Shape {
	const base = pen.poly([[-18, 0], [-18, -10], [18, -10], [18, 0]], 0.4, true);
	const body = pen.ellipse(-1, -22, 13, 7, 0.4, 0.05, 10);
	const head = pen.curve([[10, -26], [17, -31], [21, -27], [18, -22], [12, -21]], 0.3, true);
	const lines = [base, body, head, pen.curve([[16, -30], [14, -36], [11, -37]], 0.2), pen.curve([[19, -30], [22, -36], [25, -35]], 0.2), pen.curve([[-14, -24], [-19, -18], [-18, -14]], 0.3)];
	for (const x of [-9, -4, 4, 8]) lines.push(pen.curve([[x, -17], [x, -10]], 0.2));
	return { lines, wash: [{ d: base, c: COLOR.stone, o: 0.85 }, { d: body, c: '#e2b23c', o: 0.95 }, { d: head, c: '#e2b23c', o: 0.95 }] };
}

function altar(pen: Pen): Shape {
	const block = pen.poly([[-15, 0], [-15, -20], [15, -20], [15, 0]], 0.5, true);
	const lines = [block, pen.curve([[-15, -10], [15, -10]], 0.4), pen.curve([[-15, -20], [-17, -25]], 0.2), pen.curve([[15, -20], [17, -25]], 0.2)];
	return { lines, wash: [{ d: block, c: COLOR.stone, o: 0.85 }] };
}

/** Đền Tạm: hàng rào sân, nơi thánh ở giữa (Xuất 26–27). */
function tabernacle(pen: Pen, p: Params): Shape {
	const w = num(p, 'w', 150);
	const lines: string[] = [];
	const wash: Wash[] = [];
	const back = pen.curve([[-w / 2 + 16, -24], [w / 2 - 16, -24]], 0.6);
	const front = pen.curve([[-w / 2, 0], [w / 2, 0]], 0.6);
	const fenceFront = `M${-w / 2} 0L${w / 2} 0L${w / 2} -12L${-w / 2} -12Z`;
	lines.push(back, front, pen.curve([[-w / 2, -12], [w / 2, -12]], 0.6), pen.curve([[-w / 2, 0], [-w / 2 + 16, -24]], 0.4), pen.curve([[w / 2, 0], [w / 2 - 16, -24]], 0.4));
	for (let i = 0; i <= 10; i++) {
		const x = -w / 2 + (i * w) / 10;
		lines.push(pen.curve([[x, 0], [x, -14]], 0.2));
	}
	const tent = pen.poly([[-24, -14], [-24, -44], [-16, -54], [26, -54], [34, -44], [34, -14]], 0.5, true);
	lines.push(tent, pen.poly([[-24, -44], [34, -44]], 0.4), pen.poly([[-6, -14], [-6, -40], [6, -40], [6, -14]], 0.3));
	wash.push({ d: tent, c: '#8c5a7a', o: 0.75 }, { d: fenceFront, c: '#f1ebdc', o: 0.85 });
	// Cửa sân màu xanh, tím, đỏ.
	wash.push({ d: `M-14 0L14 0L14 -12L-14 -12Z`, c: '#3f5a9a', o: 0.7 });
	return { lines, wash, wc: { wash: wash.map((w) => (w.d === tent ? { ...w, o: 0.97 } : w)), lines } };
}

/** Ma-na: những hạt nhỏ trắng trên mặt đất (Xuất 16:14). */
function manna(pen: Pen, p: Params): Shape {
	const w = num(p, 'w', 300);
	const n = num(p, 'n', 60);
	let d = '';
	for (let i = 0; i < n; i++) {
		const x = pen.rnd() * w - w / 2;
		const y = pen.rnd() * 30 - 10;
		const r = 1 + pen.rnd() * 1.2;
		d += `M${f(x - r)} ${f(y)}a${f(r)} ${f(r * 0.7)} 0 1 0 ${f(r * 2)} 0a${f(r)} ${f(r * 0.7)} 0 1 0 ${f(-r * 2)} 0`;
	}
	return { lines: [d], wash: [{ d, c: '#fffbe8', o: 1 }] };
}

/** Đàn côn trùng trong vùng w × h phía trên gốc. p.kind: gnat (muỗi) | fly (ruồi) | locust (cào cào). */
function swarm(pen: Pen, p: Params): Shape {
	const w = num(p, 'w', 160);
	const h = num(p, 'h', 90);
	const kind = String(p.kind ?? 'gnat');
	const n = num(p, 'n', kind === 'gnat' ? 70 : kind === 'fly' ? 34 : 28);
	let d = '';
	for (let i = 0; i < n; i++) {
		// Dày ở giữa, thưa ra mép.
		const a = pen.rnd() * Math.PI * 2;
		const r = Math.sqrt(pen.rnd());
		const x = Math.cos(a) * r * (w / 2);
		const y = -h / 2 + Math.sin(a) * r * (h / 2);
		if (kind === 'gnat') d += `M${f(x)} ${f(y)}l0.6 0.3`;
		else if (kind === 'fly') d += `M${f(x - 1.2)} ${f(y)}l2.4 0M${f(x)} ${f(y)}l-2 -2.2M${f(x)} ${f(y)}l2 -2.2`;
		else {
			const t = pen.j(0.6);
			d += `M${f(x - 4)} ${f(y + t)}L${f(x + 4)} ${f(y - t)}M${f(x - 1)} ${f(y)}l-2 3M${f(x + 1)} ${f(y)}l2 3M${f(x)} ${f(y)}l-3 -3M${f(x)} ${f(y)}l3 -3`;
		}
	}
	return { lines: [d], wash: [], ink: p.color ? String(p.color) : undefined };
}

/** Con bò; p.down: nằm chết (tai vạ dịch lệ). */
function cow(pen: Pen, p: Params): Shape {
	const c = String(p.color ?? '#c9b08a');
	if (p.down) {
		const body = pen.ellipse(0, -7, 18, 7, 0.4, 0.05, 10);
		const head = pen.curve([[16, -6], [24, -7], [27, -3], [24, 0], [17, -1]], 0.3, true);
		const lines = [body, head, pen.curve([[23, -6], [25, -9]], 0.2)];
		for (const x of [-10, -4, 4, 10]) lines.push(pen.curve([[x, -13], [x + 3, -19]], 0.3));
		return { lines, wash: [{ d: body, c, o: 0.8 }, { d: head, c, o: 0.8 }] };
	}
	const body = pen.ellipse(0, -18, 17, 8, 0.4, 0.05, 10);
	const head = pen.curve([[14, -22], [21, -27], [25, -23], [22, -17], [15, -16]], 0.3, true);
	const lines = [body, head, pen.curve([[19, -26], [18, -31]], 0.2), pen.curve([[22, -26], [25, -30]], 0.2), pen.curve([[-17, -19], [-21, -12]], 0.3)];
	for (const x of [-11, -6, 6, 11]) lines.push(pen.curve([[x, -11], [x, 0]], 0.3));
	return { lines, wash: [{ d: body, c, o: 0.85 }, { d: head, c, o: 0.85 }] };
}

/** Màn tối phủ một vùng, mép phải mờ dần (tai vạ tối tăm). */
function veil(_pen: Pen, p: Params): Shape {
	const w = num(p, 'w', 260);
	const h = num(p, 'h', 420);
	const c = String(p.color ?? '#141826');
	const rect = (x1: number) => `M-900 ${-h}L${x1} ${-h}L${x1} 200L-900 200Z`;
	return { lines: [], wash: [{ d: rect(w / 2 - 40), c, o: 0.45 }, { d: rect(w / 2 - 20), c, o: 0.2 }, { d: rect(w / 2), c, o: 0.15 }] };
}

/** Rương bằng sậy trên mặt nước (Xuất 2:3). */
function basket(pen: Pen): Shape {
	const body = pen.curve([[-14, -6], [-12, 0], [12, 0], [14, -6], [8, -10], [-8, -10]], 0.4, true);
	const lines = [body, pen.curve([[-12, -3], [12, -3]], 0.3), pen.curve([[-9, -10], [-9, 0]], 0.2), pen.curve([[0, -10], [0, 0]], 0.2), pen.curve([[9, -10], [9, 0]], 0.2)];
	const baby = pen.ellipse(0, -12, 3.2, 3.2, 0.2, 0, 6);
	lines.push(baby);
	return { lines, wash: [{ d: body, c: '#b79a62', o: 0.9 }, { d: baby, c: COLOR.skin, o: 0.9 }] };
}

/** Con rắn (gậy hóa rắn, Xuất 4:3; 7:10). */
function serpent(pen: Pen, p: Params): Shape {
	const k = num(p, 'k', 1);
	const body = pen.curve([[-28 * k, 0], [-20 * k, -8 * k], [-10 * k, 0], [0, -8 * k], [10 * k, 0], [20 * k, -8 * k], [28 * k, -3 * k]], 0.6);
	const head = pen.curve([[28 * k, -3 * k], [34 * k, -9 * k], [38 * k, -4 * k], [32 * k, 0]], 0.3, true);
	return { lines: [body, head, pen.curve([[38 * k, -4 * k], [42 * k, -3 * k]], 0.2)], wash: [{ d: head, c: '#6f8f3c', o: 0.9 }] };
}

/** Hòm giao ước: thùng vàng, nắp có hai chê-ru-bim xòe cánh (Xuất 25:10-22). */
function ark(pen: Pen): Shape {
	const box = pen.poly([[-22, 0], [-22, -22], [22, -22], [22, 0]], 0.4, true);
	const lid = pen.poly([[-24, -22], [24, -22], [24, -26], [-24, -26]], 0.3, true);
	const lines = [box, lid, pen.poly([[-22, -12], [22, -12]], 0.3), pen.curve([[-26, -4], [-30, -8]], 0.2), pen.curve([[26, -4], [30, -8]], 0.2)];
	const wash: Wash[] = [{ d: box, c: '#e2b23c', o: 0.9 }, { d: lid, c: '#c99a2a', o: 0.95 }];
	for (const sd of [-1, 1]) {
		const w = pen.curve([[sd * 3, -26], [sd * 10, -40], [sd * 20, -36], [sd * 14, -28], [sd * 20, -28]], 0.4);
		lines.push(w);
	}
	return { lines, wash };
}

function menorah(pen: Pen): Shape {
	const lines = [pen.curve([[0, 0], [0, -40]], 0.3), pen.curve([[-6, 0], [6, 0]], 0.3)];
	const wash: Wash[] = [];
	for (const r of [10, 20, 30]) {
		for (const sd of [-1, 1]) lines.push(pen.curve([[0, -12], [sd * r * 0.7, -10], [sd * r, -18], [sd * r, -34]], 0.3));
		for (const sd of [-1, 1]) {
			const fl = pen.curve([[sd * r, -34], [sd * r - 2, -38], [sd * r, -43], [sd * r + 2, -38]], 0.2, true);
			wash.push({ d: fl, c: COLOR.fire, o: 0.9 });
		}
	}
	wash.push({ d: pen.curve([[0, -40], [-2, -44], [0, -49], [2, -44]], 0.2, true), c: COLOR.fire, o: 0.9 });
	return { lines, wash };
}


/** Giọt (huyết hoặc dầu); p.n: số giọt, p.color: màu, xếp theo đường cong nhẹ. */
function drops(pen: Pen, p: Params): Shape {
	const n = num(p, 'n', 6);
	const w = num(p, 'w', 60);
	const c = String(p.color ?? '#9b2d2a');
	const lines: string[] = [];
	const wash: Wash[] = [];
	for (let i = 0; i < n; i++) {
		const x = -w / 2 + (w * (i + 0.5)) / n + pen.j(2);
		const y = pen.j(3);
		const d = pen.curve([[x, y - 6], [x - 3, y - 2], [x - 2, y + 1], [x, y + 2], [x + 2, y + 1], [x + 3, y - 2]], 0.2, true);
		lines.push(d);
		wash.push({ d, c, o: 0.9 });
	}
	return { lines, wash };
}

/** Lư hương: cán cầm, thân chén và cột khói bốc lên. */
function censer(pen: Pen, p: Params): Shape {
	const bowl = pen.curve([[-11, -8], [11, -8], [9, 0], [-9, 0]], 0.3, true);
	const handle = pen.curve([[-11, -8], [-20, -14], [-24, -10]], 0.4);
	const base = pen.poly([[-6, 0], [6, 0], [8, 4], [-8, 4]], 0.3, true);
	const smoke = pen.curve([[-6, -10], [-3, -18], [3, -24], [-2, -32], [4, -40], [-1, -48]], 0.8);
	const flame = pen.curve([[-4, -8], [-2, -13], [0, -16], [2, -13], [4, -8]], 0.3, true);
	return {
		lines: [bowl, handle, base, smoke, flame],
		wash: [
			{ d: bowl, c: '#c99a2a', o: 0.95 },
			{ d: base, c: '#c99a2a', o: 0.95 },
			{ d: flame, c: p.incense ? '#e2d0a0' : COLOR.fire, o: 0.85 }
		]
	};
}

/** Ổ bánh tròn hoặc một chồng bánh (p.stack: số ổ xếp lên nhau). */
function bread(pen: Pen, p: Params): Shape {
	const r = num(p, 'r', 7);
	const stack = Math.max(1, num(p, 'stack', 1));
	const lines: string[] = [];
	const wash: Wash[] = [];
	for (let i = 0; i < stack; i++) {
		const y = -i * r * 0.9;
		const d = pen.ellipse(0, y, r, r * 0.55, 0.3, 0.1, 10);
		lines.push(d);
		wash.push({ d, c: '#dba860', o: 0.95 });
	}
	return { lines, wash };
}

function jar(pen: Pen, p: Params): Shape {
	const body = pen.curve([[-8, 0], [-10, -14], [-6, -24], [6, -24], [10, -14], [8, 0]], 0.4, true);
	const neck = pen.poly([[-5, -24], [-5, -28], [5, -28], [5, -24]], 0.3);
	const handle = pen.curve([[-10, -14], [-16, -18], [-14, -8], [-10, -4]], 0.4);
	return { lines: [body, neck, handle], wash: [{ d: body, c: String(p.color ?? '#8c6b3a'), o: 0.9 }] };
}

/** Cuộn sách / bảng luật mở ra, có vài dòng chữ. */
function scroll(pen: Pen, p: Params): Shape {
	const w = num(p, 'w', 70);
	const h = num(p, 'h', 44);
	const body = pen.poly([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], 0.4, true);
	const roll1 = pen.ellipse(-w / 2, 0, 4, h / 2 + 3, 0.2, 0.05, 10);
	const roll2 = pen.ellipse(w / 2, 0, 4, h / 2 + 3, 0.2, 0.05, 10);
	const lines = [body, roll1, roll2];
	for (let i = 0; i < 4; i++) {
		const y = -h / 2 + 7 + i * 8;
		lines.push(pen.curve([[-w / 2 + 7, y], [w / 2 - 7 - i * 2, y + pen.j(0.4)]], 0.3));
	}
	return { lines, wash: [{ d: body, c: '#f1e2bf', o: 0.95 }, { d: roll1, c: '#8c6b3a', o: 0.9 }, { d: roll2, c: '#8c6b3a', o: 0.9 }] };
}

/** Cân thăng bằng công bình. */
function scales(pen: Pen, p: Params): Shape {
	const h = num(p, 'h', 36);
	const beam = pen.curve([[-20, -h], [20, -h]], 0.3);
	const post = pen.curve([[0, -h], [0, 0]], 0.3);
	const base = pen.poly([[-9, 0], [9, 0], [7, 4], [-7, 4]], 0.3, true);
	const panL = pen.curve([[-26, -h + 6], [-14, -h + 6], [-20, -h + 12]], 0.3, true);
	const panR = pen.curve([[14, -h + 6], [26, -h + 6], [20, -h + 12]], 0.3, true);
	const string = pen.curve([[-20, -h], [-20, -h + 6]], 0.2);
	const stringR = pen.curve([[20, -h], [20, -h + 6]], 0.2);
	return {
		lines: [beam, post, base, panL, panR, string, stringR],
		wash: [{ d: base, c: '#8c6b3a', o: 0.9 }, { d: panL, c: '#c99a2a', o: 0.85 }, { d: panR, c: '#c99a2a', o: 0.85 }]
	};
}

/** Kèn (shofar) hình sừng. */
function horn(pen: Pen, p: Params): Shape {
	const body = pen.curve([[0, 0], [16, -4], [28, -2], [36, -8], [38, -2], [30, 2], [16, 2], [0, 6]], 0.5, true);
	const mouth = pen.curve([[0, 0], [-4, -2], [-4, 6], [0, 6]], 0.3, true);
	const lines = [body, mouth];
	// Vài vòng xoắn.
	for (let i = 0; i < 3; i++) lines.push(pen.curve([[10 + i * 8, -3], [12 + i * 8, 3]], 0.2));
	// Hơi thở nếu đang thổi.
	if (p.blow) {
		const puff = pen.curve([[38, -4], [48, -8], [56, -4]], 0.4);
		lines.push(puff);
	}
	return { lines, wash: [{ d: body, c: String(p.color ?? '#d9b876'), o: 0.9 }] };
}

/** Ê-phót / áo thầy tế lễ, có bảng che ngực mười hai hòn đá. */
function ephod(pen: Pen, p: Params): Shape {
	const body = pen.curve([[-18, 0], [-20, -46], [-14, -54], [14, -54], [20, -46], [18, 0]], 0.5, true);
	const breast = pen.poly([[-10, -40], [10, -40], [10, -22], [-10, -22]], 0.3, true);
	const lines = [body, breast];
	const wash: Wash[] = [{ d: body, c: '#3f5a9a', o: 0.85 }, { d: breast, c: '#f1ebdc', o: 0.95 }];
	// 12 viên đá.
	for (let r = 0; r < 4; r++)
		for (let c = 0; c < 3; c++) {
			const x = -6 + c * 6;
			const y = -37 + r * 5;
			const g = pen.ellipse(x, y, 1.8, 1.8, 0.1, 0, 6);
			lines.push(g);
			wash.push({ d: g, c: ['#9b2d2a', '#3f5a9a', '#6f8a63', '#c99a2a'][(r + c) % 4], o: 0.9 });
		}
	// Dải vai vàng.
	lines.push(pen.curve([[-14, -54], [-14, -46]], 0.3), pen.curve([[14, -54], [14, -46]], 0.3));
	return { lines, wash };
}

/** Mặt bằng Đền Tạm nhìn từ trên: sân chữ nhật, nơi thánh và nơi chí thánh. */
function plan(pen: Pen, p: Params): Shape {
	const w = num(p, 'w', 180);
	const h = num(p, 'h', 90);
	const court = pen.poly([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], 0.4, true);
	const holy = pen.poly([[-6, -h / 2 + 4], [w / 2 - 10, -h / 2 + 4], [w / 2 - 10, h / 2 - 4], [-6, h / 2 - 4]], 0.4, true);
	const inner = pen.poly([[w / 2 - 34, -h / 2 + 10], [w / 2 - 12, -h / 2 + 10], [w / 2 - 12, h / 2 - 10], [w / 2 - 34, h / 2 - 10]], 0.3, true);
	const altar = pen.poly([[-w / 2 + 20, -8], [-w / 2 + 36, -8], [-w / 2 + 36, 8], [-w / 2 + 20, 8]], 0.3, true);
	const laver = pen.ellipse(-w / 2 + 54, 0, 6, 5, 0.2, 0.05, 10);
	const lines = [court, holy, inner, altar, laver];
	return {
		lines,
		wash: [
			{ d: court, c: '#f1ebdc', o: 0.6 },
			{ d: holy, c: '#8c5a7a', o: 0.65 },
			{ d: inner, c: '#9b2d2a', o: 0.7 },
			{ d: altar, c: '#a99377', o: 0.9 },
			{ d: laver, c: '#5b93b8', o: 0.9 }
		]
	};
}

/** Vòng tròn số, dùng cho năm Sa-bát (p.n = 7) và năm hân hỉ (p.n = 50). */
function wheel(pen: Pen, p: Params): Shape {
	const r = num(p, 'r', 36);
	const outer = pen.ellipse(0, 0, r, r, 0.6, 0.04, 20);
	const lines = [outer];
	const wash: Wash[] = [{ d: outer, c: '#f1ebdc', o: 0.9 }];
	const n = Math.max(2, num(p, 'n', 7));
	const highlight = num(p, 'highlight', -1);
	for (let i = 0; i < n; i++) {
		const a = (i / n) * Math.PI * 2 - Math.PI / 2;
		const x1 = Math.cos(a) * (r - 5);
		const y1 = Math.sin(a) * (r - 5);
		const x2 = Math.cos(a) * r;
		const y2 = Math.sin(a) * r;
		lines.push(pen.curve([[x1, y1], [x2, y2]], 0.3));
		if (i === highlight) {
			const dot = pen.ellipse(Math.cos(a) * (r - 10), Math.sin(a) * (r - 10), 4, 4, 0.2, 0, 8);
			lines.push(dot);
			wash.push({ d: dot, c: COLOR.fire, o: 0.95 });
		}
	}
	return { lines, wash };
}

/** Dòng chữ số năm, cho năm hân hỉ (= wheel nhưng chỉ hiện 50). */
function years(pen: Pen, p: Params): Shape {
	const text = String(p.text ?? '50');
	// Vẽ số bằng vài nét: dùng ellipse cho khung bao.
	const r = num(p, 'r', 20);
	const box = pen.ellipse(0, -r / 2, r * 1.2, r * 0.8, 0.4);
	const lines = [box];
	void text;
	return { lines, wash: [{ d: box, c: COLOR.fire, o: 0.8 }] };
}

/** Ruộng lúa với các bông chín và một hàng để lại cho người nghèo. */
function field(pen: Pen, p: Params): Shape {
	const w = num(p, 'w', 200);
	const rows = Math.max(1, Math.round(num(p, 'rows', 3)));
	const color = String(p.color ?? '#c9a35e');
	const lines: string[] = [];
	const wash: Wash[] = [];
	for (let row = 0; row < rows; row++) {
		const depth = row / rows;
		const y = row * 8;
		const rowW = w * (0.78 + depth * 0.22);
		const base = pen.poly([[-rowW / 2, y], [rowW / 2, y], [rowW / 2, y + 5], [-rowW / 2, y + 5]], 0.3, true);
		lines.push(base);
		wash.push({ d: base, c: color, o: 0.48 + depth * 0.2 });
		const stalks = Math.max(8, Math.round(rowW / 15));
		for (let i = 0; i < stalks; i++) {
			const x = -rowW / 2 + (rowW * i) / Math.max(1, stalks - 1) + pen.j(2);
			const h = 12 + (rows - row) * 2 + pen.rnd() * 6;
			lines.push(pen.curve([[x, y], [x + pen.j(0.8), y - h]], 0.4));
			lines.push(
				pen.curve([[x - 2.2, y - h + 1], [x + 0.8, y - h - 3], [x + 2.2, y - h - 5], [x + 1, y - h], [x - 2.2, y - h + 1]], 0.2, true)
			);
		}
	}
	return { lines, wash };
}

/** Bó lúa; dùng cho của lễ bông trái đầu mùa. */
function sheaf(pen: Pen, p: Params): Shape {
	const h = num(p, 'h', 40);
	const bundle = pen.curve([[-9, 0], [-12, -h * 0.4], [-6, -h], [6, -h], [12, -h * 0.4], [9, 0]], 0.4, true);
	const tie = pen.poly([[-10, -h * 0.3], [10, -h * 0.3], [10, -h * 0.3 + 4], [-10, -h * 0.3 + 4]], 0.3, true);
	const lines = [bundle, tie];
	for (let i = 0; i < 7; i++) {
		const x = -8 + i * 2.6;
		lines.push(pen.curve([[x, -h], [x - 2, -h - 4], [x, -h - 7]], 0.3));
	}
	return { lines, wash: [{ d: bundle, c: '#c9a35e', o: 0.9 }, { d: tie, c: '#8c6b3a', o: 0.9 }] };
}

/** Giỏ đan để chứa lúa đã mót; khác rương sậy chở Môi-se. */
function grainBasket(pen: Pen, p: Params): Shape {
	const w = num(p, 'w', 42);
	const h = num(p, 'h', 28);
	const body = pen.poly([[-w / 2, 0], [-w * 0.42, -h], [w * 0.42, -h], [w / 2, 0]], 0.5, true);
	const rim = pen.curve([[-w * 0.46, -h], [w * 0.46, -h]], 0.4);
	const lines = [body, rim];
	const wash: Wash[] = [{ d: body, c: '#9c7542', o: 0.92 }];
	for (let r = 0; r < 4; r++) {
		const y = -h + 5 + r * 5;
		lines.push(pen.curve([[-w * 0.4, y], [w * 0.4, y + pen.j(0.6)]], 0.25));
	}
	for (let c = -2; c <= 2; c++) lines.push(pen.curve([[c * w * 0.12, -h], [c * w * 0.15, 0]], 0.25));
	for (let i = 0; i < 10; i++) {
		const x = pen.j(w * 0.38);
		const y = -h - 5 - pen.rnd() * 8;
		const grain = pen.ellipse(x, y, 3.4, 1.8, 0.2, 0.2, 6);
		lines.push(grain);
		wash.push({ d: grain, c: '#dcb65f', o: 0.95 });
	}
	return { lines, wash };
}

/** Đống lúa hoặc thóc trên sân đạp. */
function grainHeap(pen: Pen, p: Params): Shape {
	const w = num(p, 'w', 92);
	const h = num(p, 'h', 42);
	const mound = pen.curve([[-w / 2, 0], [-w * 0.3, -h * 0.42], [-w * 0.13, -h * 0.78], [0, -h], [w * 0.14, -h * 0.8], [w * 0.34, -h * 0.35], [w / 2, 0]], 0.9, true);
	const lines = [mound];
	const wash: Wash[] = [{ d: mound, c: '#d8b15a', o: 0.9 }];
	for (let i = 0; i < 16; i++) {
		const x = pen.j(w * 0.38);
		const top = -h * (1 - Math.abs(x) / (w / 2));
		const y = top + pen.rnd() * Math.max(8, -top);
		lines.push(pen.curve([[x - 3, y], [x, y - 2], [x + 3, y]], 0.2));
	}
	return { lines, wash };
}

/** Liềm gặt lúa. */
function sickle(pen: Pen): Shape {
	const handle = pen.poly([[-28, 0], [-8, 0], [-8, 5], [-28, 5]], 0.3, true);
	const blade = pen.curve([[-8, 2], [2, -2], [13, -15], [22, -31], [27, -34], [29, -28], [23, -19], [12, -5], [2, 8], [-7, 6]], 0.5, true);
	return { lines: [handle, blade], wash: [{ d: handle, c: '#8c6b3a', o: 0.95 }, { d: blade, c: '#c8c1b4', o: 0.9 }] };
}

/** Cổng thành thời cổ đại với hai tháp và mái bằng. */
function cityGate(pen: Pen, p: Params): Shape {
	const w = num(p, 'w', 150);
	const h = num(p, 'h', 72);
	const wall = pen.poly([[-w / 2, 0], [-w / 2, -h], [-25, -h], [-25, 0], [25, 0], [25, -h], [w / 2, -h], [w / 2, 0]], 0.6);
	const leftTower = pen.poly([[-w / 2, 0], [-w / 2, -h - 16], [-w / 2 + 28, -h - 16], [-w / 2 + 28, 0]], 0.5, true);
	const rightTower = pen.poly([[w / 2 - 28, 0], [w / 2 - 28, -h - 16], [w / 2, -h - 16], [w / 2, 0]], 0.5, true);
	const arch = pen.curve([[-23, 0], [-23, -35], [-15, -49], [0, -56], [15, -49], [23, -35], [23, 0]], 0.6);
	const lines = [wall, leftTower, rightTower, arch];
	const wash: Wash[] = [
		{ d: leftTower, c: '#b59b74', o: 0.95 },
		{ d: rightTower, c: '#b59b74', o: 0.95 },
		{ d: pen.poly([[-w / 2 + 28, 0], [-w / 2 + 28, -h], [w / 2 - 28, -h], [w / 2 - 28, 0]], 0.5), c: '#ccb58d', o: 0.85 }
	];
	for (const x of [-w / 2 + 6, -w / 2 + 18, w / 2 - 18, w / 2 - 6]) {
		lines.push(pen.poly([[x - 4, -h - 16], [x - 4, -h - 25], [x + 4, -h - 25], [x + 4, -h - 16]], 0.3, true));
	}
	return { lines, wash };
}

/** Chiếc dép cởi ra để xác nhận việc nhường quyền chuộc. */
function sandal(pen: Pen): Shape {
	const sole = pen.curve([[-18, 0], [-12, -5], [2, -4], [18, 0], [16, 7], [0, 9], [-15, 7]], 0.4, true);
	const strap = pen.curve([[-8, -2], [-2, -9], [7, -8], [10, 1]], 0.4);
	return { lines: [sole, strap], wash: [{ d: sole, c: '#805a35', o: 0.95 }] };
}

/** Trẻ sơ sinh được quấn khăn, dùng cho Ô-bết và các cảnh gia đình. */
function baby(pen: Pen): Shape {
	const wrap = pen.curve([[-11, 0], [-15, -10], [-9, -24], [0, -31], [10, -23], [14, -10], [10, 0]], 0.4, true);
	const head = pen.ellipse(0, -30, 6.5, 7, 0.3, 0, 8);
	const seam = pen.curve([[-10, -17], [1, -11], [10, -18]], 0.3);
	return {
		lines: [wrap, head, seam],
		wash: [
			{ d: wrap, c: '#f1ebdc', o: 0.96 },
			{ d: head, c: COLOR.skin, o: 0.9 }
		]
	};
}

/** Thùng nước (laver) đồng, trước Đền Tạm. */
function laver(pen: Pen, p: Params): Shape {
	const bowl = pen.curve([[-14, -14], [14, -14], [12, 0], [-12, 0]], 0.4, true);
	const water = pen.curve([[-13, -14], [13, -14], [11, -10], [-11, -10]], 0.3, true);
	const stem = pen.poly([[-5, 0], [5, 0], [5, 10], [-5, 10]], 0.3, true);
	const base = pen.poly([[-9, 10], [9, 10], [11, 14], [-11, 14]], 0.3, true);
	return {
		lines: [bowl, stem, base, water],
		wash: [{ d: bowl, c: '#b57a3a', o: 0.95 }, { d: water, c: '#5b93b8', o: 0.85 }, { d: stem, c: '#b57a3a', o: 0.95 }, { d: base, c: '#b57a3a', o: 0.95 }]
	};
}

/** Chim câu (của lễ của người nghèo); flip = quay đầu. */
function dove(pen: Pen, p: Params): Shape {
	const body = pen.ellipse(0, -5, 7, 4.5, 0.3, 0.08, 10);
	const head = pen.ellipse(7, -8, 3, 3, 0.2, 0, 8);
	const wing = pen.curve([[-2, -6], [-6, -4], [-8, -1], [-3, -2]], 0.3, true);
	const tail = pen.curve([[-7, -5], [-11, -3], [-11, -6]], 0.3, true);
	const beak = pen.curve([[10, -8], [12, -8]], 0.2);
	return { lines: [body, head, wing, tail, beak], wash: [{ d: body, c: '#f4efe4', o: 0.95 }, { d: head, c: '#f4efe4', o: 0.95 }, { d: wing, c: '#cfc6b4', o: 0.85 }] };
}

/** Mảnh vải / áo (dùng cho áo vải gai, hoặc vải bị mốc). */
function cloth(pen: Pen, p: Params): Shape {
	const w = num(p, 'w', 50);
	const h = num(p, 'h', 36);
	const body = pen.curve([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2 - 4, h / 2], [-w / 2 + 4, h / 2]], 0.6, true);
	const lines = [body];
	const wash: Wash[] = [{ d: body, c: String(p.color ?? '#f1ebdc'), o: 0.9 }];
	if (p.moldy) {
		for (let i = 0; i < 6; i++) {
			const x = pen.j(w / 3);
			const y = pen.j(h / 3);
			const d = pen.ellipse(x, y, 2.5, 2.5, 0.3, 0, 8);
			lines.push(d);
			wash.push({ d, c: '#6f8a63', o: 0.9 });
		}
	}
	return { lines, wash };
}

function fish(pen: Pen, p: Params): Shape {
	const body = pen.curve([[-14, 0], [-6, -6], [6, -6], [12, 0], [6, 6], [-6, 6]], 0.4, true);
	const tail = pen.curve([[12, 0], [20, -4], [20, 4]], 0.3, true);
	const eye = pen.ellipse(-6, -2, 1, 1, 0.1, 0, 6);
	return { lines: [body, tail, eye], wash: [{ d: body, c: String(p.color ?? '#5b93b8'), o: 0.9 }, { d: tail, c: String(p.color ?? '#5b93b8'), o: 0.9 }] };
}

/** Dấu tích (ngôi sao / dấu x). */
function mark(pen: Pen, p: Params): Shape {
	const r = num(p, 'r', 10);
	if (p.cross) {
		const d1 = pen.curve([[-r, -r], [r, r]], 0.3);
		const d2 = pen.curve([[-r, r], [r, -r]], 0.3);
		return { lines: [d1, d2], wash: [] };
	}
	const star = pen.curve([
		[0, -r], [r * 0.3, -r * 0.3], [r, 0], [r * 0.3, r * 0.3],
		[0, r], [-r * 0.3, r * 0.3], [-r, 0], [-r * 0.3, -r * 0.3]
	], 0.4, true);
	return { lines: [star], wash: [{ d: star, c: COLOR.fire, o: 0.9 }] };
}

function goat(pen: Pen, p: Params): Shape {
	const c = String(p.color ?? '#a68a5b');
	const body = pen.ellipse(0, -16, 14, 7, 0.4, 0.05, 10);
	const head = pen.curve([[12, -18], [20, -22], [22, -18], [18, -14], [13, -14]], 0.3, true);
	const horn1 = pen.curve([[18, -22], [22, -28]], 0.2);
	const horn2 = pen.curve([[16, -22], [12, -28]], 0.2);
	const lines = [body, head, horn1, horn2];
	for (const x of [-10, -4, 4, 10]) lines.push(pen.curve([[x, -10], [x, 0]], 0.3));
	if (p.mark) {
		const m = pen.curve([[-4, -22], [4, -22]], 0.3);
		lines.push(m);
	}
	return { lines, wash: [{ d: body, c, o: 0.9 }, { d: head, c, o: 0.9 }] };
}

/** Bức màn trong Đền Tạm (ngăn nơi thánh và nơi chí thánh). */
function curtain(pen: Pen, p: Params): Shape {
	const w = num(p, 'w', 90);
	const h = num(p, 'h', 70);
	const body = pen.poly([[-w / 2, -h], [w / 2, -h], [w / 2, 0], [-w / 2, 0]], 0.4, true);
	const lines = [body];
	for (let i = 1; i < 7; i++) {
		const x = -w / 2 + (w * i) / 7;
		lines.push(pen.curve([[x, -h + 2], [x + 1, 0]], 0.5));
	}
	return { lines, wash: [{ d: body, c: '#8c5a7a', o: 0.85 }] };
}

/** Bàn (bàn thờ hương, bàn trần thiết). */
function table(pen: Pen, p: Params): Shape {
	const w = num(p, 'w', 50);
	const top = pen.poly([[-w / 2, -14], [w / 2, -14], [w / 2, -10], [-w / 2, -10]], 0.3, true);
	const leg1 = pen.poly([[-w / 2 + 4, -10], [-w / 2 + 8, -10], [-w / 2 + 8, 0], [-w / 2 + 4, 0]], 0.3, true);
	const leg2 = pen.poly([[w / 2 - 8, -10], [w / 2 - 4, -10], [w / 2 - 4, 0], [w / 2 - 8, 0]], 0.3, true);
	return {
		lines: [top, leg1, leg2],
		wash: [{ d: top, c: '#c99a2a', o: 0.95 }, { d: leg1, c: '#c99a2a', o: 0.95 }, { d: leg2, c: '#c99a2a', o: 0.95 }]
	};
}

/** Tiền xu / nén bạc. */
function coins(pen: Pen, p: Params): Shape {
	const n = num(p, 'n', 5);
	const lines: string[] = [];
	const wash: Wash[] = [];
	for (let i = 0; i < n; i++) {
		const x = -(n - 1) * 4 + i * 8 + pen.j(0.8);
		const y = pen.j(1);
		const d = pen.ellipse(x, y, 4, 2.5, 0.2, 0, 8);
		lines.push(d);
		wash.push({ d, c: '#c99a2a', o: 0.95 });
	}
	return { lines, wash };
}

// ---- Hình cho Tân Ước ----

/** Thuyền đánh cá trên biển Ga-li-lê; p.sail = false: không có buồm. */
function boat(pen: Pen, p: Params): Shape {
	const w = num(p, 'w', 90);
	const hull = pen.curve([[-w / 2, -14], [-w * 0.36, -2], [0, 0], [w * 0.36, -2], [w / 2, -14], [w * 0.3, -10], [-w * 0.3, -10]], 0.6, true);
	const lines = [hull, pen.curve([[-w * 0.42, -8], [0, -6], [w * 0.42, -8]], 0.4)];
	const wash: Wash[] = [{ d: hull, c: '#8a5a3a', o: 0.85 }];
	if (p.sail !== false) {
		const sail = pen.curve([[2, -64], [24, -40], [3, -16]], 0.6, true);
		lines.push(pen.poly([[0, -10], [0, -70]], 0.4), sail);
		wash.push({ d: sail, c: COLOR.wool, o: 0.9 });
	}
	return { lines, wash };
}

/** Thập tự giá bằng gỗ. */
function cross(pen: Pen, p: Params): Shape {
	const h = num(p, 'h', 110);
	const w = h * 0.52;
	const y = -h * 0.74;
	const post = pen.poly([[-3.5, 0], [-3.5, -h], [3.5, -h], [3.5, 0]], 0.5, true);
	const beam = pen.poly([[-w / 2, y], [w / 2, y], [w / 2, y - 7], [-w / 2, y - 7]], 0.5, true);
	return { lines: [post, beam], wash: [{ d: post, c: '#7b5a3c', o: 0.85 }, { d: beam, c: '#7b5a3c', o: 0.85 }] };
}

/** Mộ đục trong đá với hòn đá tròn chặn cửa; p.open: đá đã lăn sang bên. */
function tomb(pen: Pen, p: Params): Shape {
	const w = num(p, 'w', 130);
	const h = num(p, 'h', 80);
	const hill = pen.curve([[-w / 2, 0], [-w * 0.45, -h * 0.7], [-w * 0.1, -h], [w * 0.3, -h * 0.9], [w / 2, -h * 0.4], [w / 2, 0]], 1.5, true);
	const door = pen.curve([[-12, 0], [-12, -22], [0, -32], [12, -22], [12, 0]], 0.4, true);
	const sx = p.open ? 34 : 0;
	const stone = pen.ellipse(sx, -18, 18, 18, 0.5, 0.04, 10);
	const lines = [hill, door, stone, pen.ellipse(sx, -18, 7, 7, 0.3, 0, 8)];
	const wash: Wash[] = [
		{ d: hill, c: COLOR.rock, o: 0.75 },
		{ d: door, c: '#2a2420', o: p.open ? 0.9 : 0.6 },
		{ d: stone, c: COLOR.stone, o: 0.95 }
	];
	return { lines, wash };
}

/** Con lừa (Ma-thi-ơ 21). */
function donkey(pen: Pen): Shape {
	const body = pen.ellipse(0, -22, 17, 9, 0.5, 0.06, 10);
	const head = pen.curve([[12, -27], [17, -38], [25, -41], [28, -35], [20, -29]], 0.4, true);
	const lines = [body, head, pen.curve([[19, -40], [17, -50]], 0.3), pen.curve([[22, -41], [23, -51]], 0.3), pen.curve([[-17, -24], [-23, -16]], 0.4)];
	for (const x of [-11, -6, 7, 12]) lines.push(pen.curve([[x, -15], [x + pen.j(1), 0]], 0.3));
	return { lines, wash: [{ d: body, c: '#8d8478', o: 0.8 }, { d: head, c: '#8d8478', o: 0.8 }] };
}

/** Ngôi sao lớn có đuôi sáng (Ma-thi-ơ 2:9). */
function star(pen: Pen, p: Params): Shape {
	const r = num(p, 'r', 13);
	const pts: Pt[] = [];
	for (let i = 0; i < 16; i++) {
		const a = (i / 16) * Math.PI * 2 - Math.PI / 2;
		const k = i % 2 ? 0.32 : i % 4 ? 0.7 : 1;
		pts.push([Math.cos(a) * r * k, Math.sin(a) * r * k]);
	}
	const body = pen.poly(pts, 0.3, true);
	const tail = pen.curve([[0, r * 0.4], [-3, r * 2.5], [0, r * 4.5]], 0.4);
	return { lines: [body, tail], wash: [{ d: body, c: '#ffe9a0', o: 0.95 }], ink: COLOR.moon };
}

/** Máng cỏ có em bé quấn khăn. */
function manger(pen: Pen): Shape {
	const trough = pen.poly([[-22, -22], [22, -22], [16, -8], [-16, -8]], 0.4, true);
	const lines = [trough, pen.poly([[-16, -8], [-22, 0]], 0.3), pen.poly([[16, -8], [22, 0]], 0.3), pen.poly([[-12, -8], [-6, 0]], 0.3), pen.poly([[12, -8], [6, 0]], 0.3)];
	const straw = pen.curve([[-20, -22], [-12, -27], [-2, -24], [8, -28], [20, -22]], 0.6);
	const baby = pen.ellipse(-1, -27, 11, 5, 0.3, 0, 10);
	const face = pen.ellipse(10, -28, 3.5, 3.5, 0.2, 0, 8);
	lines.push(straw, baby, face);
	return {
		lines,
		wash: [
			{ d: trough, c: '#a07a50', o: 0.85 },
			{ d: baby, c: COLOR.wool, o: 0.95 },
			{ d: face, c: COLOR.skin, o: 0.9 }
		]
	};
}

/** Chén; p.wine: có rượu (Ma-thi-ơ 26:27). */
function cup(pen: Pen, p: Params): Shape {
	const bowl = pen.curve([[-9, -22], [-7, -13], [0, -10], [7, -13], [9, -22]], 0.3, true);
	const lines = [bowl, pen.poly([[0, -10], [0, -3]], 0.2), pen.ellipse(0, -2, 7, 2, 0.2, 0, 8)];
	const wash: Wash[] = [{ d: bowl, c: '#d9b44a', o: 0.9 }];
	if (p.wine) {
		const wine = pen.ellipse(0, -21, 8, 2, 0.2, 0, 8);
		lines.push(wine);
		wash.push({ d: wine, c: '#7a1f2b', o: 0.95 });
	}
	return { lines, wash };
}

// 22 hình bổ sung dành cho phần giải thích chi tiết

export const PRIMS: Record<SceneKind, (pen: Pen, p: Params) => Shape> = {
	ground,
	mountain,
	sun,
	moon,
	stars,
	cloud,
	birds,
	person,
	crowd,
	sheep,
	bush,
	flame,
	pillarFire,
	waveWall,
	tent,
	lightning,
	pyramid,
	temple,
	bricks,
	river,
	frog,
	hail,
	house,
	palm,
	pool,
	rock,
	calf,
	altar,
	tabernacle,
	manna,
	swarm,
	cow,
	veil,
	basket,
	serpent,
	ark,
	menorah,
	drops,
	censer,
	bread,
	jar,
	scroll,
	scales,
	horn,
	ephod,
	plan,
	wheel,
	years,
	field,
	sheaf,
	laver,
	dove,
	cloth,
	fish,
	mark,
	goat,
	curtain,
	table,
	coins,
	grainBasket,
	grainHeap,
	sickle,
	cityGate,
	sandal,
	baby,
	boat,
	cross,
	tomb,
	donkey,
	star,
	manger,
	cup
};
