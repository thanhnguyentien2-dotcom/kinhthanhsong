/**
 * Chất liệu "đồ chơi bóng" cho hình vẽ SVG: mọi khối dùng gradient tạo khối, vệt bóng trắng và bóng đổ mềm.
 * Mỗi khung SVG có một Paint riêng: các gradient dùng tới được gom lại rồi xuất thành <defs> của chính khung đó,
 * nên chuỗi SVG tự đủ, dựng được cả lúc prerender. `uid` tránh trùng id khi nhiều khung cùng nằm trên trang.
 */
const hex = (h: string) => [0, 2, 4].map((i) => parseInt(h.slice(1 + i, 3 + i), 16));
export function mix(a: string, b: string, t: number): string {
	const A = hex(a);
	const B = hex(b);
	return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('');
}
export const lt = (c: string, t: number) => mix(c, '#ffffff', t);
export const dk = (c: string, t: number) => mix(c, '#1d1747', t);
/** Chấp nhận cả màu viết tắt (#abc); màu không phải hex thì trả nguyên. */
export function norm(c: string): string {
	if (/^#[0-9a-f]{3}$/i.test(c)) return '#' + [...c.slice(1)].map((x) => x + x).join('');
	return /^#[0-9a-f]{6}$/i.test(c) ? c.toLowerCase() : '#c78a3a';
}

export class Paint {
	#defs = new Map<string, string>();
	readonly uid: string;
	constructor(uid: string) {
		this.uid = uid.replace(/[^a-zA-Z0-9_-]/g, '');
	}
	#add(key: string, body: (id: string) => string) {
		const id = `${this.uid}-${key}`;
		if (!this.#defs.has(id)) this.#defs.set(id, body(id));
		return `url(#${id})`;
	}
	/** Khối cầu: sáng góc trên trái, tối dưới phải. */
	G(c: string, lo?: string): string {
		c = norm(c);
		const low = lo ? norm(lo) : dk(c, 0.38);
		return this.#add(`g${c.slice(1)}${low.slice(1)}`, (id) =>
			`<radialGradient id="${id}" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="${lt(c, 0.5)}"/><stop offset=".45" stop-color="${c}"/><stop offset="1" stop-color="${low}"/></radialGradient>`
		);
	}
	/** Khối trụ (áo, thân cây): sáng bên trái, tối bên phải. */
	H(c: string): string {
		c = norm(c);
		return this.#add(`h${c.slice(1)}`, (id) =>
			`<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${lt(c, 0.28)}"/><stop offset=".38" stop-color="${lt(c, 0.08)}"/><stop offset=".7" stop-color="${c}"/><stop offset="1" stop-color="${dk(c, 0.4)}"/></linearGradient>`
		);
	}
	/** Dọc (mặt đất, mái, nước): sáng trên, tối dưới. */
	V(c: string, t = 0.3): string {
		c = norm(c);
		return this.#add(`v${c.slice(1)}${Math.round(t * 100)}`, (id) =>
			`<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${lt(c, t)}"/><stop offset="1" stop-color="${dk(c, t)}"/></linearGradient>`
		);
	}
	/** Quầng sáng tròn (mặt trời, lửa, vầng sáng). */
	glow(c = '#ffcc1a'): string {
		c = norm(c);
		return this.#add(`glow${c.slice(1)}`, (id) =>
			`<radialGradient id="${id}"><stop offset="0" stop-color="${lt(c, 0.7)}" stop-opacity=".95"/><stop offset=".4" stop-color="${c}" stop-opacity=".45"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`
		);
	}
	/** Lửa: đỏ dưới, vàng trên. */
	flame(core = false): string {
		return this.#add(core ? 'flameCore' : 'flame', (id) =>
			core
				? `<linearGradient id="${id}" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ffd23d"/><stop offset="1" stop-color="#fffbe0"/></linearGradient>`
				: `<linearGradient id="${id}" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ff3d1f"/><stop offset=".45" stop-color="#ff8a1f"/><stop offset="1" stop-color="#ffe14d"/></linearGradient>`
		);
	}
	soft(): string {
		return this.#add('soft', (id) => `<filter id="${id}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="0.9"/></filter>`);
	}
	aoF(): string {
		return this.#add('ao', (id) => `<filter id="${id}" x="-50%" y="-80%" width="200%" height="260%"><feGaussianBlur stdDeviation="1.6"/></filter>`);
	}
	/** Vệt bóng trắng. */
	spec(x: number, y: number, rx: number, ry: number, o = 0.7, r = -20): string {
		return `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#fff" opacity="${o}" transform="rotate(${r} ${x} ${y})" filter="${this.soft()}"/>`;
	}
	/** Bóng đổ mềm dưới chân. */
	ao(x: number, y: number, rx: number, ry = rx * 0.22, o = 0.28): string {
		return `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#1d1747" opacity="${o}" filter="${this.aoF()}"/>`;
	}
	defs(): string {
		return this.#defs.size ? `<defs>${[...this.#defs.values()].join('')}</defs>` : '';
	}
}
