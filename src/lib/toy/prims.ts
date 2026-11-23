import type { SceneKind } from '#lib/content/schema.ts';
import { COLOR, PRIMS, Pen } from '#lib/scene/prims.ts';
import { Paint, dk, lt, norm } from './paint.ts';

/**
 * Hình vẽ "đồ chơi bóng" cho cảnh, cùng khung 400 × 300 và cùng tham số với bộ hình vẽ phác (scene/prims.ts),
 * nên mọi cảnh trong content/ dùng được ngay. Gốc hình là điểm chạm đất ở giữa, y âm là phía trên.
 * Hình chưa vẽ lại thì lấy hình phác cũ, tô khối bằng gradient và kẻ nét mềm (xem `fallback`).
 */
type Params = Record<string, number | string | boolean>;
type Toy = (P: Paint, p: Params, pen: Pen) => string;

const num = (p: Params, k: string, d: number) => (typeof p[k] === 'number' ? (p[k] as number) : d);
const str = (p: Params, k: string, d: string) => (typeof p[k] === 'string' ? norm(p[k] as string) : d);
const f = (n: number) => Math.round(n * 10) / 10;

const SKIN = ['#f4c09a', '#e8b088', '#d99a6c', '#c98a5c'];
const SCARF = ['#ffffff', '#ffb01a', '#18b7c9', '#ff7fae', '#3fcf5a', '#f4ecdc', '#a35ee8', '#2f6bff'];
export const ROBES = ['#e0573b', '#2f6bff', '#3fcf5a', '#ffb01a', '#a35ee8', '#ff7fae', '#18b7c9', '#c78a3a'];
const INK = '#2a1f4f';

/* ---------------- Người ---------------- */
type Arm = { a: number; hold?: 'staff' | 'tamb' | 'none' };
const POSES: Record<string, [number, number]> = {
	stand: [12, -12],
	raise: [150, -150],
	staff: [10, -28],
	kneel: [-70, -55],
	tablets: [-40, 40],
	carry: [168, -168],
	dance: [70, -150],
	throw: [12, -120],
	spread: [92, -92],
	teach: [12, -105],
	strike: [12, -55]
};

function person(P: Paint, p: Params, pen: Pen): string {
	const pose = String(p.pose ?? 'stand');
	const kneel = pose === 'kneel';
	const robe = str(p, 'robe', COLOR.robe);
	const skin = SKIN[Math.floor(pen.rnd() * 2)];
	const scarf = SCARF[Math.floor(pen.rnd() * SCARF.length)];
	const halo = !!p.halo;
	const crown = !!p.crown;
	const beard = !!p.beard;
	const hair = halo ? '#6b4226' : '#4a2e1a';
	const [aL, aR] = POSES[pose] ?? POSES.stand;
	const top = kneel ? -32 : -46;
	const hy = kneel ? -40 : -55;
	const delay = f(-pen.rnd() * 4.8);

	const sleeve = (side: -1 | 1, a: number, extra = '') =>
		`<g transform="translate(${side * 7.2} ${top + 3})"><g transform="rotate(${a})">${extra}<rect x="-3" y="-1.5" width="6" height="15" rx="3" fill="${P.H(robe)}"/><circle cy="15" r="2.9" fill="${P.G(skin)}"/></g></g>`;
	const staffOn = (p.staff && (pose === 'raise' || pose === 'staff')) || pose === 'strike';
	// Gậy luôn dựng thẳng trong tay phải: xoay ngược lại góc tay.
	const staff = staffOn
		? `<g transform="translate(0 15) rotate(${-aR}) ${pose === 'strike' ? 'rotate(-35)' : ''}"><rect x="-1.2" y="-30" width="2.4" height="${pose === 'strike' ? 44 : 50}" rx="1.2" fill="${P.H('#8a5226')}"/><path d="M0 -29.5 q-4.5 -1.5 -4 -6.5 q.6 -3.5 4 -3" fill="none" stroke="#6b3c1c" stroke-width="2.2" stroke-linecap="round"/></g>`
		: '';
	const tamb =
		pose === 'dance'
			? `<g transform="translate(0 18)"><circle r="5.5" fill="#fff4dc" stroke="${P.H('#ffcc1a')}" stroke-width="2.2"/>${[0, 72, 144, 216, 288].map((d) => `<circle cx="${f(5.5 * Math.cos((d * Math.PI) / 180))}" cy="${f(5.5 * Math.sin((d * Math.PI) / 180))}" r="1.2" fill="${P.G('#ffd84d')}"/>`).join('')}</g>`
			: '';
	const carry =
		pose === 'carry'
			? `<rect x="-13" y="${hy - 22}" width="26" height="9" rx="2.5" fill="${P.V('#c0603a', 0.25)}"/><path d="M-13 ${hy - 18} h26" stroke="#8a3c22" stroke-width="1"/>`
			: '';
	const tablets =
		pose === 'tablets'
			? [-6, 6].map((x) => `<path d="M${x - 5} ${top + 22} v-10 q5 -6 10 0 v10 z" fill="${P.G('#e9e1cf', '#b8ae98')}"/><path d="M${x - 3} ${top + 15} h6 M${x - 3} ${top + 18} h6" stroke="#9a8f78" stroke-width=".8"/>`).join('')
			: '';
	const robePath = kneel
		? `M-7 ${top} C-11 ${top + 4} -15 -12 -17 -2 Q0 3 17 -2 C15 -12 11 ${top + 4} 7 ${top} Q0 ${top - 3} -7 ${top}Z`
		: `M-7 ${top} C-10 ${top + 6} -11 -20 -12.5 -1 Q0 3 12.5 -1 C11 -20 10 ${top + 6} 7 ${top} Q0 ${top - 3} -7 ${top}Z`;

	let head = '';
	if (crown)
		head += `<path d="M-11.5 10 L-10.5 -4 Q0 -15 10.5 -4 L11.5 10 L7 10 L7.5 -1 Q0 -4.5 -7.5 -1 L-7 10Z" fill="${P.G('#ffd23d')}"/><path d="M-10.5 1.5 h21 M-10.8 5.5 h21.6" stroke="#2f6bff" stroke-width="1.4"/>`;
	else if (!halo) head += `<path d="M-10 2 Q-11.5 -11 0 -12 Q11.5 -11 10 2 Q11 9 8 12 L-8 12 Q-11 9 -10 2Z" fill="${P.G(scarf)}"/>`;
	else head += `<path d="M-9.5 0 Q-10.5 -10.5 0 -10.5 Q10.5 -10.5 9.5 0 Q10.5 9 7 11.5 L-7 11.5 Q-10.5 9 -9.5 0Z" fill="${P.G(hair)}"/>`;
	head += `<circle r="8" fill="${P.G(skin, dk(skin, 0.25))}"/>`;
	head += P.spec(-3, -3.8, 2.6, 1.6, 0.55);
	if (crown) head += `<path d="M-8.5 -1.5 Q-8.5 -9.5 0 -10 Q8.5 -9.5 8.5 -1.5 Q5 -5 0 -5 Q-5 -5 -8.5 -1.5Z" fill="${P.G('#ffd23d')}"/>`;
	else if (!halo) head += `<path d="M-9 1.5 Q-10 -10.5 0 -10.8 Q10 -10.5 9 1.5 Q7.4 -5.8 0 -6 Q-7.4 -5.8 -9 1.5Z" fill="${P.G(scarf)}"/><path d="M-8.8 -2.6 Q0 -7.2 8.8 -2.6" stroke="${dk(scarf, 0.45)}" stroke-width="1.3" fill="none" stroke-linecap="round"/>`;
	else head += `<path d="M-8.2 -.5 Q-9 -9.2 0 -9.4 Q9 -9.2 8.2 -.5 Q6.2 -5.6 0 -5.6 Q-6.2 -5.6 -8.2 -.5Z" fill="${P.G(hair)}"/>`;
	if (beard || halo) head += `<path d="M-7.4 1.8 Q-7.4 13 0 14.6 Q7.4 13 7.4 1.8 Q5.6 6.4 0 6.4 Q-5.6 6.4 -7.4 1.8Z" fill="${P.G(halo ? hair : '#e9e4da')}"/>`;
	head += `<ellipse cx="-4.6" cy="2.8" rx="1.7" ry="1.1" fill="#ff6b7a" opacity=".35"/><ellipse cx="4.6" cy="2.8" rx="1.7" ry="1.1" fill="#ff6b7a" opacity=".35"/>`;
	head += `<g class="te" style="animation-delay:${delay}s"><ellipse cx="-2.9" cy="-.3" rx="1.35" ry="1.9" fill="#fff"/><ellipse cx="2.9" cy="-.3" rx="1.35" ry="1.9" fill="#fff"/><ellipse cx="-2.7" cy="0" rx=".9" ry="1.3" fill="${INK}"/><ellipse cx="3.1" cy="0" rx=".9" ry="1.3" fill="${INK}"/><circle cx="-2.4" cy="-.6" r=".38" fill="#fff"/><circle cx="3.4" cy="-.6" r=".38" fill="#fff"/></g>`;
	head += `<ellipse cx=".3" cy="2.6" rx="1.5" ry="1.3" fill="${P.G(lt(skin, 0.05), dk(skin, 0.3))}"/>`;
	head += beard || halo ? `<path d="M-1.8 7 Q0 8.2 1.8 7" stroke="#7a2e2e" stroke-width=".9" fill="none" stroke-linecap="round"/>` : `<path d="M-1.8 5.2 Q0 6.6 1.8 5.2" stroke="#7a2e2e" stroke-width=".9" fill="none" stroke-linecap="round"/>`;
	if (p.spots) head += [[-4, -3], [3, 4], [-5, 5]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1" fill="#d23a3a"/>`).join('');

	const glow = halo ? `<circle cx="0" cy="${hy}" r="20" fill="${P.glow('#ffd84d')}" opacity=".8"/>` : '';
	const feet = kneel ? '' : `<ellipse cx="-4.5" cy="-.3" rx="3.6" ry="2" fill="${P.G('#8a5226')}"/><ellipse cx="4.5" cy="-.3" rx="3.6" ry="2" fill="${P.G('#8a5226')}"/>`;
	const spots = p.spots ? [[-4, top + 10], [3, top + 18], [-6, top + 30], [5, top + 36]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.3" fill="#d23a3a"/>`).join('') : '';
	return `${glow}${P.ao(0, 0, 14, 3.2)}<g class="tb" style="animation-delay:${delay}s">${sleeve(-1, aL, '')}${feet}<path d="${robePath}" fill="${P.H(robe)}"/>${P.spec(-6, top + 14, 1.6, 9, 0.35, 4)}<path d="M-11 ${top + 17} Q0 ${top + 20} 11 ${top + 17} L11.3 ${top + 21} Q0 ${top + 24} -11.3 ${top + 21}Z" fill="${P.H(robe === '#ffcc1a' ? '#e0573b' : '#ffcc1a')}"/>${spots}${tablets}${sleeve(1, aR, staff + tamb)}${carry}<g transform="translate(0 ${hy})">${head}</g></g>`;
}

function mini(P: Paint, x: number, y: number, s: number, robe: string, hood: string, delay: number) {
	return `<g transform="translate(${f(x)} ${f(y)}) scale(${f(s)})">${P.ao(0, 0, 6, 1.4)}<g class="bob" style="animation-delay:${delay}s"><path d="M-3.8 -12.5 C-5.4 -8 -6 -3.2 -5.8 -.3 Q0 1.4 5.8 -.3 C6 -3.2 5.4 -8 3.8 -12.5 Q0 -14 -3.8 -12.5Z" fill="${P.H(robe)}"/><path d="M-4 -14 Q-4.6 -20 0 -20.3 Q4.6 -20 4 -14 Q4.6 -11.3 3.2 -10.3 L-3.2 -10.3 Q-4.6 -11.3 -4 -14Z" fill="${P.G(hood)}"/><circle cy="-15.6" r="3" fill="${P.G('#f1bd93')}"/><path d="M-3.2 -16 Q-3.2 -19.3 0 -19.3 Q3.2 -19.3 3.2 -16 Q2.1 -17.7 0 -17.7 Q-2.1 -17.7 -3.2 -16Z" fill="${P.G(hood)}"/><circle cx="-1.1" cy="-15.5" r=".5" fill="${INK}"/><circle cx="1.1" cy="-15.5" r=".5" fill="${INK}"/></g></g>`;
}

function crowd(P: Paint, p: Params, pen: Pen): string {
	const n = num(p, 'n', 14);
	const w = num(p, 'w', 160);
	const out: { y: number; s: string }[] = [];
	for (let i = 0; i < n; i++) {
		const row = i % 3;
		const s = 0.78 + row * 0.15;
		const x = -w / 2 + (w * (i + 0.5)) / n + pen.j(4);
		const y = row * 6;
		out.push({ y, s: mini(P, x, y, s, ROBES[i % ROBES.length], lt(SCARF[(i * 3 + 1) % SCARF.length], 0.2), f(-pen.rnd() * 1.4)) });
	}
	return out.sort((a, b) => a.y - b.y).map((o) => o.s).join('');
}

/* ---------------- Cảnh vật ---------------- */
function ground(P: Paint, p: Params, pen: Pen): string {
	const w = num(p, 'w', 460);
	const c = str(p, 'color', COLOR.sand);
	let hills = '';
	if (p.hills) for (let i = 0; i < 6; i++) hills += `<circle cx="${f(-w / 2 + (w / 5) * i + pen.j(20))}" cy="${f(14 + pen.rnd() * 8)}" r="${f(28 + pen.rnd() * 24)}" fill="${P.G(dk(c, 0.04))}"/>`;
	let pebbles = '';
	for (let i = 0; i < 6; i++) pebbles += `<ellipse cx="${f(pen.j(w / 2.4))}" cy="${f(12 + pen.rnd() * 50)}" rx="${f(4 + pen.rnd() * 6)}" ry="${f(1.6 + pen.rnd() * 1.4)}" fill="${dk(c, 0.12)}" opacity=".35"/>`;
	return `${hills}<path d="M-900 0 Q-200 -5 0 0 Q200 5 900 -2 L900 400 L-900 400Z" fill="${P.V(c, 0.16)}"/><path d="M-900 0 Q-200 -5 0 0 Q200 5 900 -2" fill="none" stroke="${lt(c, 0.55)}" stroke-width="2.2" opacity=".85"/>${pebbles}`;
}

function mountain(P: Paint, p: Params): string {
	const w = num(p, 'w', 180);
	const h = num(p, 'h', 120);
	const c = str(p, 'color', '#d0694a');
	return `${P.ao(0, 0, w * 0.48, 5)}<path d="M${-w / 2} 0 C${-w * 0.4} ${-h * 0.25} ${-w * 0.28} ${-h * 0.92} ${-w * 0.06} ${-h} Q0 ${-h * 1.02} ${w * 0.06} ${-h * 0.98} C${w * 0.28} ${-h * 0.9} ${w * 0.4} ${-h * 0.25} ${w / 2} 0Z" fill="${P.G(c)}"/><path d="M${-w * 0.3} ${-h * 0.28} C${-w * 0.22} ${-h * 0.6} ${-w * 0.14} ${-h * 0.8} ${-w * 0.05} ${-h * 0.92}" stroke="${lt(c, 0.4)}" stroke-width="${f(w * 0.03)}" fill="none" stroke-linecap="round" opacity=".45"/>`;
}

function sun(P: Paint, p: Params): string {
	const r = num(p, 'r', 16);
	let rays = '';
	for (let i = 0; i < 10; i++) rays += `<path d="M-2.6 ${-r - 4} Q0 ${-r - 11} 2.6 ${-r - 4}Z" fill="#ffd84d" transform="rotate(${i * 36})"/>`;
	return `<circle r="${r * 2.6}" fill="${P.glow('#ffcc1a')}" opacity=".75"/><g class="tspin">${rays}</g><circle r="${r}" fill="${P.G('#ffd23d', '#ff9a1a')}"/>${P.spec(-r * 0.35, -r * 0.4, r * 0.32, r * 0.2, 0.85)}`;
}

function moon(P: Paint, p: Params): string {
	const r = num(p, 'r', 13);
	return `<circle r="${r * 2.4}" fill="${P.glow('#fff6d6')}" opacity=".45"/><path d="M0 ${-r}A${r} ${r} 0 1 0 0 ${r}A${r * 0.72} ${r} 0 1 1 0 ${-r}Z" fill="${P.G('#fff6d6', '#e9c97a')}"/>${P.spec(-r * 0.45, -r * 0.35, r * 0.18, r * 0.3, 0.8, 20)}`;
}

function stars(_P: Paint, p: Params, pen: Pen): string {
	const n = num(p, 'n', 14);
	const w = num(p, 'w', 360);
	const h = num(p, 'h', 90);
	let s = '';
	for (let i = 0; i < n; i++) {
		const x = pen.rnd() * w - w / 2;
		const y = -pen.rnd() * h;
		const z = 1.6 + pen.rnd() * 2.2;
		s += `<path class="ttw" style="animation-delay:${f(-pen.rnd() * 2.6)}s" d="M${f(x)} ${f(y - z)} Q${f(x + 0.5)} ${f(y - 0.5)} ${f(x + z)} ${f(y)} Q${f(x + 0.5)} ${f(y + 0.5)} ${f(x)} ${f(y + z)} Q${f(x - 0.5)} ${f(y + 0.5)} ${f(x - z)} ${f(y)} Q${f(x - 0.5)} ${f(y - 0.5)} ${f(x)} ${f(y - z)}Z" fill="#fff6c8"/>`;
	}
	return s;
}

function cloud(P: Paint, p: Params): string {
	const w = num(p, 'w', 70);
	const k = w / 70;
	const fill = p.storm ? P.G('#a9adc6', '#5f6488') : P.G('#ffffff', '#bfdcff');
	const puffs = [[-24, -6, 13], [-8, -14, 17], [12, -10, 15], [27, -4, 10], [2, -2, 14]];
	return `${puffs.map(([x, y, r]) => `<circle cx="${f(x * k)}" cy="${f(y * k)}" r="${f(r * k)}" fill="${fill}"/>`).join('')}${P.spec(-10 * k, -22 * k, 7 * k, 3.5 * k, 0.9)}`;
}

function birds(_P: Paint, p: Params, pen: Pen): string {
	const n = num(p, 'n', 3);
	let s = '';
	for (let i = 0; i < n; i++) {
		const x = i * 16 + pen.j(4);
		const y = pen.j(6);
		s += `<path d="M${f(x - 6)} ${f(y - 1)} Q${f(x - 3)} ${f(y - 5)} ${f(x)} ${f(y)} Q${f(x + 3)} ${f(y - 5)} ${f(x + 6)} ${f(y - 1)}" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" opacity=".75"/>`;
	}
	return s;
}

function tent(P: Paint, p: Params, pen: Pen): string {
	const w = num(p, 'w', 40);
	const h = num(p, 'h', 28);
	const c = str(p, 'color', ['#e0573b', '#2f6bff', '#ffb01a', '#a35ee8', '#18b7c9'][Math.floor(pen.rnd() * 5)]);
	return `${P.ao(0, 0, w * 0.55, 3.5)}<path d="M${-w / 2} 0 Q${-w * 0.36} ${-h * 0.75} 0 ${-h} Q${w * 0.36} ${-h * 0.75} ${w / 2} 0Z" fill="${P.G(c)}"/><path d="M${-w * 0.25} -1 Q${-w * 0.17} ${-h * 0.6} 0 ${-h * 0.95} M${w * 0.25} -1 Q${w * 0.17} ${-h * 0.6} 0 ${-h * 0.95}" stroke="${lt(c, 0.5)}" stroke-width="${f(w * 0.05)}" fill="none" opacity=".7"/><path d="M${-w * 0.1} 0 Q0 ${-h * 0.55} ${w * 0.1} 0Z" fill="${dk(c, 0.6)}"/>${P.spec(-w * 0.2, -h * 0.55, w * 0.06, h * 0.18, 0.5, 30)}`;
}

function house(P: Paint, p: Params): string {
	const w = num(p, 'w', 60);
	const h = num(p, 'h', 44);
	const c = '#f2d7a6';
	const d = w * 0.18;
	const blood = p.blood ? `<path d="M-6.5 0 V-19 H6.5 V0" fill="none" stroke="#c0262c" stroke-width="2.4" stroke-linejoin="round"/>` : '';
	return `${P.ao(d / 2, 0, w * 0.6, 4)}<path d="M${w / 2} ${-h} L${w / 2 + d} ${-h + d * 0.5} L${w / 2 + d} ${d * 0.2} L${w / 2} 0Z" fill="${dk(c, 0.22)}"/><rect x="${-w / 2}" y="${-h}" width="${w}" height="${h}" rx="3" fill="${P.V(c, 0.12)}"/><rect x="${-w / 2 - 2}" y="${-h - 4}" width="${w + 4}" height="5.5" rx="2.5" fill="${P.G(lt(c, 0.1))}"/><path d="M${w / 2 + 2} ${-h - 4} L${w / 2 + d + 2} ${-h - 4 + d * 0.5} L${w / 2 + d + 2} ${-h + d * 0.5 + 1} L${w / 2 + 2} ${-h + 1.5}Z" fill="${dk(c, 0.3)}"/><rect x="${f(w / 4 - 4)}" y="${-h + 9}" width="8" height="8" rx="2.5" fill="#5a3a7a"/><rect x="-5" y="-17" width="10" height="17" rx="4" fill="${P.V('#9a5a2a', 0.2)}"/>${blood}${P.spec(-w * 0.28, -h + 6, w * 0.14, 1.4, 0.6, 0)}`;
}

function palm(P: Paint, p: Params): string {
	const h = num(p, 'h', 70);
	let trunk = '';
	for (let i = 0; i < 7; i++) trunk += `<ellipse cx="${f((i / 6) * 6)}" cy="${f(-(i / 6.5) * h - 3)}" rx="${f(4.4 - i * 0.3)}" ry="${f(h / 13)}" fill="${P.G('#c07a3a')}"/>`;
	const leaf = (r: number) => `<path d="M0 0 C11 -8 27 -6 36 5 C24 0 13 1 0 0Z" fill="${P.G('#4ad35a', '#1d8a3a')}" transform="rotate(${r})"/>`;
	return `${P.ao(0, 0, 12, 2.6)}<g class="tsw">${trunk}<g transform="translate(6 ${-h})">${[-160, -125, -60, -20, 20, 160].map(leaf).join('')}<circle cx="-2" cy="2.4" r="2.8" fill="${P.G('#8a5226')}"/><circle cx="2.4" cy="3" r="2.8" fill="${P.G('#8a5226')}"/></g></g>`;
}

function flame(P: Paint, p: Params): string {
	const h = num(p, 'h', 30);
	const k = h / 30;
	return `<circle cy="${-h * 0.4}" r="${h * 0.9}" fill="${P.glow('#ffb01a')}" opacity=".8"/><path class="tfl" d="M0 0 C${-11 * k} ${-3 * k} ${-11 * k} ${-17 * k} ${-4 * k} ${-26 * k} C${-4 * k} ${-19 * k} 0 ${-18 * k} ${1.5 * k} ${-22 * k} C${2.5 * k} ${-28 * k} 0 ${-33 * k} ${1 * k} ${-h} C${11 * k} ${-28 * k} ${14 * k} ${-12 * k} ${8 * k} ${-3 * k} Q${5 * k} ${0.5 * k} 0 0Z" fill="${P.flame()}"/><path class="tfl b" d="M.5 ${-1 * k} C${-6 * k} ${-3 * k} ${-6 * k} ${-12 * k} ${-1 * k} ${-18 * k} C0 ${-13.5 * k} ${2.8 * k} ${-13 * k} ${3.3 * k} ${-17 * k} C${7 * k} ${-11 * k} ${7 * k} ${-4 * k} ${3.3 * k} ${-1.6 * k}Z" fill="${P.flame(true)}"/>`;
}

function pillarFire(P: Paint, p: Params, pen: Pen): string {
	const h = num(p, 'h', 170);
	if (p.cloud) {
		const n = Math.max(4, Math.round(h / 22));
		let s = '';
		for (let i = 0; i < n; i++) {
			const t = i / (n - 1);
			const r = 13 + t * 9;
			s += `<circle cx="${f(pen.j(4))}" cy="${f(-r * 0.8 - t * (h - r * 1.6))}" r="${f(r)}" fill="${P.G('#ffffff', '#c9d3ec')}"/>`;
		}
		return `${P.ao(0, 0, 18, 4)}${s}`;
	}
	return `<ellipse cy="${-h / 2}" rx="${h * 0.32}" ry="${h * 0.6}" fill="${P.glow('#ffb01a')}" opacity=".75"/><path class="tfl" d="M-11 0 C-14 ${-h * 0.3} -8 ${-h * 0.6} -12 ${-h} Q0 ${-h - 18} 12 ${-h} C8 ${-h * 0.6} 14 ${-h * 0.3} 11 0Z" fill="${P.flame()}"/><path class="tfl b" d="M-4 0 C-6 ${-h * 0.3} -2 ${-h * 0.6} -4 ${-h * 0.9} Q0 ${-h * 0.98} 4 ${-h * 0.9} C2 ${-h * 0.6} 6 ${-h * 0.3} 4 0Z" fill="${P.flame(true)}" opacity=".85"/>`;
}

function waveWall(P: Paint, p: Params, pen: Pen): string {
	const h = num(p, 'h', 150);
	const w = num(p, 'w', 200);
	let foam = '';
	for (let i = 0; i < 7; i++) foam += `<circle class="bob" style="animation-delay:${f(-pen.rnd() * 1.3)}s" cx="${f(-w * (i / 7) + 6)}" cy="${f(-h * (0.98 + pen.j(0.02)))}" r="${f(5 + pen.rnd() * 5)}" fill="${P.G('#ffffff', '#bfe9ff')}"/>`;
	let waves = '';
	for (let i = 1; i <= 5; i++) {
		const y = -h * (i / 6.2);
		waves += `<path d="M-4 ${f(y)} q${f(-w * 0.1)} -6 ${f(-w * 0.2)} 0 t${f(-w * 0.2)} 0 t${f(-w * 0.2)} 0" stroke="#bff0ff" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".5"/>`;
	}
	return `<path d="M0 0 C3 ${-h * 0.3} -2 ${-h * 0.6} 4 ${-h * 0.82} Q10 ${-h * 0.98} 0 ${-h} Q${-w * 0.5} ${-h * 1.04} ${-w} ${-h * 0.98} L${-w} 0Z" fill="${P.V('#2aa8f0', 0.35)}"/><path d="M0 0 C3 ${-h * 0.3} -2 ${-h * 0.6} 4 ${-h * 0.82} L-12 ${-h * 0.8} C-16 ${-h * 0.4} -12 ${-h * 0.2} -12 0Z" fill="#d8f7ff" opacity=".55"/>${waves}${foam}`;
}

function pyramid(P: Paint, p: Params): string {
	const w = num(p, 'w', 120);
	const h = num(p, 'h', 80);
	return `${P.ao(w * 0.1, 0, w * 0.55, 4)}<path d="M${-w / 2} 0 L0 ${-h} L${w * 0.14} 0Z" fill="${P.V('#ffd06a', 0.2)}"/><path d="M0 ${-h} L${w / 2} 0 L${w * 0.14} 0Z" fill="#d48a2a"/><path d="M${-w / 2} 0 L0 ${-h}" stroke="#fff3c0" stroke-width="2" stroke-linecap="round"/>`;
}

function temple(P: Paint, p: Params): string {
	const w = num(p, 'w', 90);
	const h = num(p, 'h', 60);
	let cols = '';
	for (let i = 0; i < 5; i++) {
		const x = -w / 2 + 6 + (i * (w - 12)) / 4;
		cols += `<rect x="${f(x - 4)}" y="${-h + 9}" width="8" height="${h - 9}" rx="3" fill="${P.H('#f2dfb6')}"/>`;
	}
	return `${P.ao(0, 0, w * 0.55, 4)}${cols}<rect x="${-w / 2 - 5}" y="${-h}" width="${w + 10}" height="11" rx="4" fill="${P.V('#f6e6c2', 0.18)}"/><rect x="${-w / 2 - 7}" y="-3" width="${w + 14}" height="4" rx="2" fill="${P.V('#e2cfa6')}"/>${P.spec(-w * 0.3, -h + 3, w * 0.2, 1.6, 0.6, 0)}`;
}

function rock(P: Paint, p: Params): string {
	const w = num(p, 'w', 60);
	const h = num(p, 'h', 45);
	const water = p.water
		? `<path class="tfl" d="M${w * 0.08} ${-h * 0.4} Q${w * 0.5} ${-h * 0.45} ${w * 0.62} ${-h * 0.1} L${w * 0.76} 0 L${w * 0.5} 1 Q${w * 0.42} ${-h * 0.2} ${w * 0.1} ${-h * 0.28}Z" fill="${P.V('#7fd8ff', 0.3)}"/><ellipse cx="${w * 0.85}" cy="2" rx="${w * 0.35}" ry="4" fill="${P.V('#3fb8f0')}"/>`
		: '';
	return `${P.ao(0, 0, w * 0.55, 3.5)}<path d="M${-w / 2} 0 Q${-w * 0.52} ${-h * 0.62} ${-w * 0.2} ${-h} Q${w * 0.2} ${-h * 1.05} ${w * 0.45} ${-h * 0.55} Q${w * 0.55} ${-h * 0.2} ${w / 2} 0Z" fill="${P.G('#b9a08a')}"/>${P.spec(-w * 0.18, -h * 0.72, w * 0.12, h * 0.08, 0.6)}${water}`;
}

function bush(P: Paint): string {
	const blobs = [[-11, -11, 9], [0, -16, 11], [11, -10, 8.5], [-3, -7, 9], [7, -5, 7]];
	return `${P.ao(0, 0, 18, 3)}${blobs.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${P.G('#3fbf4a')}"/>`).join('')}${P.spec(-4, -23, 4, 2, 0.7)}`;
}

function river(P: Paint, p: Params, pen: Pen): string {
	const w = num(p, 'w', 460);
	const h = num(p, 'h', 26);
	const c = str(p, 'color', '#1fa6f0');
	let waves = '';
	for (let i = 0; i < 8; i++) {
		const x = pen.j(w / 2.3);
		const y = pen.j(h / 4);
		waves += `<path d="M${f(x)} ${f(y)} q4 -3 8 0 t8 0" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".55"/>`;
	}
	return `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" fill="${P.V(c, 0.25)}"/><path d="M${-w / 2} ${-h / 2} H${w / 2}" stroke="${lt(c, 0.6)}" stroke-width="2" opacity=".8"/><g class="tsl">${waves}</g>`;
}

function pool(P: Paint, p: Params): string {
	const w = num(p, 'w', 120);
	const h = num(p, 'h', 22);
	const c = str(p, 'color', '#1fa6f0');
	return `<ellipse rx="${w / 2}" ry="${h / 2}" fill="${P.V(c, 0.25)}"/><ellipse cy="${-h * 0.15}" rx="${w * 0.36}" ry="${h * 0.16}" fill="#fff" opacity=".25"/>`;
}

function sheep(P: Paint, _p: Params, pen: Pen): string {
	const wool = P.G('#ffffff', '#d7d0e6');
	return `${P.ao(0, 0, 12, 2.4)}<g class="tgz" style="animation-delay:${f(-pen.rnd() * 3.6)}s"><rect x="-7" y="-6" width="2.6" height="6" rx="1.3" fill="#4a3a4a"/><rect x="4" y="-6" width="2.6" height="6" rx="1.3" fill="#4a3a4a"/>${[[-6, -11, 5.5], [0, -13, 6.5], [6, -11, 5.5], [-3, -8, 5], [3.5, -8, 5]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${wool}"/>`).join('')}<ellipse cx="11" cy="-11.5" rx="3.6" ry="4.4" fill="${P.G('#5a4a5a')}"/><circle cx="12" cy="-12.5" r=".9" fill="#fff"/><circle cx="12.2" cy="-12.5" r=".5" fill="${INK}"/>${P.spec(-2.5, -17.5, 3, 1.5, 0.8)}</g>`;
}

function cow(P: Paint, p: Params): string {
	const c = str(p, 'color', '#c9b08a');
	if (p.down)
		return `${P.ao(0, 0, 20, 3)}<ellipse cy="-7" rx="18" ry="7" fill="${P.G(c)}"/><ellipse cx="21" cy="-4" rx="6" ry="4.5" fill="${P.G(c)}"/>${[-10, -4, 4, 10].map((x) => `<rect x="${x}" y="-17" width="2.6" height="7" rx="1.3" fill="${dk(c, 0.3)}" transform="rotate(20 ${x} -13)"/>`).join('')}`;
	return `${P.ao(0, 0, 20, 3.2)}${[-11, -6, 6, 11].map((x) => `<rect x="${x - 1.4}" y="-12" width="2.8" height="12" rx="1.4" fill="${dk(c, 0.25)}"/>`).join('')}<ellipse cy="-18" rx="17" ry="8.5" fill="${P.G(c)}"/><ellipse cx="20" cy="-23" rx="6.5" ry="6" fill="${P.G(c)}"/><path d="M17 -28 q-2 -5 -5 -5 M23 -28 q2 -5 5 -5" stroke="#f4ecdc" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="21.5" cy="-24" r="1" fill="${INK}"/><ellipse cx="24" cy="-20" rx="3" ry="2.2" fill="#f2a5a5"/>${P.spec(-5, -24, 6, 2, 0.6)}`;
}

function altar(P: Paint): string {
	return `${P.ao(0, 0, 18, 3)}<rect x="-15" y="-20" width="30" height="20" rx="3" fill="${P.V('#d9cdb4', 0.15)}"/><path d="M-15 -10 H15" stroke="#b8aa8c" stroke-width="1"/>${[-13, 13].map((x) => `<path d="M${x - 2} -20 L${x} -25 L${x + 2} -20Z" fill="${P.G('#d9cdb4')}"/>`).join('')}${P.spec(-8, -17, 5, 1.2, 0.6, 0)}`;
}

function tabernacle(P: Paint, p: Params): string {
	const w = num(p, 'w', 150);
	let posts = '';
	for (let i = 0; i <= 10; i++) posts += `<rect x="${f(-w / 2 + (i * w) / 10 - 1)}" y="-15" width="2" height="15" rx="1" fill="#d9c7a4"/>`;
	return `${P.ao(0, 0, w * 0.55, 5)}<g transform="translate(5 -14)"><rect x="-29" y="-40" width="58" height="40" rx="5" fill="${P.G('#7a5cd6')}"/><rect x="-30" y="-43" width="60" height="8" rx="4" fill="${P.G('#ff5436')}"/><rect x="-6" y="-26" width="12" height="26" rx="2" fill="${P.G('#2f6bff')}"/>${P.spec(-18, -38, 9, 1.5, 0.6, 0)}</g><rect x="${-w / 2}" y="-12" width="${w}" height="10" rx="2" fill="${P.V('#ffffff', 0.08)}"/>${posts}<rect x="-14" y="-12" width="28" height="10" rx="2" fill="${P.H('#2f6bff')}"/>`;
}

function lightning(P: Paint): string {
	return `<circle cy="20" r="26" fill="${P.glow('#ffe27a')}" opacity=".6"/><path d="M0 0 L-7 18 L1 19 L-6 40 L11 13 L2 12 L7 0Z" fill="${P.G('#fff27a', '#ffb01a')}" stroke="#fff" stroke-width="1" stroke-linejoin="round"/>`;
}

function boat(P: Paint, p: Params): string {
	const w = num(p, 'w', 90);
	const sail = p.sail !== false ? `<rect x="-1.2" y="-70" width="2.4" height="60" rx="1.2" fill="#8a5226"/><path d="M2 -64 Q30 -42 3 -16Z" fill="${P.G('#ffffff', '#cfd6ec')}"/>` : '';
	return `<g class="bob">${sail}<path d="M${-w / 2} -14 Q${-w * 0.36} 0 0 0 Q${w * 0.36} 0 ${w / 2} -14 Q0 -8 ${-w / 2} -14Z" fill="${P.G('#c07a3a')}"/>${P.spec(-w * 0.2, -6, w * 0.12, 1.4, 0.6, 4)}</g>`;
}

function cross(P: Paint, p: Params): string {
	const h = num(p, 'h', 110);
	const w = h * 0.52;
	const y = -h * 0.74;
	return `${P.ao(0, 0, 14, 3)}<rect x="-3.6" y="${-h}" width="7.2" height="${h}" rx="2.4" fill="${P.H('#8a5a36')}"/><rect x="${-w / 2}" y="${y - 7}" width="${w}" height="7" rx="2.4" fill="${P.V('#9a6a40', 0.18)}"/>`;
}

function tomb(P: Paint, p: Params): string {
	const w = num(p, 'w', 130);
	const h = num(p, 'h', 80);
	const sx = p.open ? 34 : 0;
	const light = p.open ? `<circle cy="-16" r="34" fill="${P.glow('#ffe14d')}" opacity=".85"/>` : '';
	return `${P.ao(0, 0, w * 0.55, 5)}<path d="M${-w / 2} 0 Q${-w / 2} ${-h} 0 ${-h} Q${w / 2} ${-h} ${w / 2} 0Z" fill="${P.G('#b8aac8')}"/><path d="M-12 0 V-20 Q0 -34 12 -20 V0Z" fill="#2a2050"/>${light}<circle cx="${sx}" cy="-17" r="17" fill="${P.G('#d6ccdf')}"/>${P.spec(sx - 6, -26, 5, 3, 0.7)}${P.spec(-w * 0.25, -h * 0.7, w * 0.1, h * 0.06, 0.4, 30)}`;
}

function donkey(P: Paint): string {
	const c = '#9a8f84';
	return `${P.ao(0, 0, 20, 3)}${[-11, -6, 7, 12].map((x) => `<rect x="${x - 1.3}" y="-15" width="2.6" height="15" rx="1.3" fill="${dk(c, 0.25)}"/>`).join('')}<ellipse cy="-22" rx="17" ry="9" fill="${P.G(c)}"/><path d="M12 -27 Q16 -38 24 -41 Q30 -38 26 -32 Q20 -28 16 -24Z" fill="${P.G(c)}"/><ellipse cx="17.5" cy="-45" rx="1.8" ry="5.5" fill="${P.G(c)}" transform="rotate(-12 17.5 -45)"/><ellipse cx="22" cy="-46" rx="1.8" ry="5.5" fill="${P.G(c)}" transform="rotate(10 22 -46)"/><circle cx="23" cy="-37" r="1" fill="${INK}"/>${P.spec(-5, -28, 6, 2, 0.6)}`;
}

function star(P: Paint, p: Params): string {
	const r = num(p, 'r', 13);
	const pts = Array.from({ length: 10 }, (_, i) => {
		const k = i % 2 ? 0.42 : 1;
		const a = (Math.PI / 5) * i - Math.PI / 2;
		return `${f(r * k * Math.cos(a))} ${f(r * k * Math.sin(a))}`;
	}).join(' L');
	return `<circle r="${r * 3}" fill="${P.glow('#ffe14d')}" opacity=".8"/><path d="M0 ${r * 0.6} Q-3 ${r * 2.5} 0 ${r * 4.5}" stroke="#fff6c8" stroke-width="2.2" fill="none" stroke-linecap="round" opacity=".7"/><g class="tpu"><path d="M${pts}Z" fill="${P.G('#ffe14d', '#ff9a1a')}" stroke="#fff3b0" stroke-width="1.2" stroke-linejoin="round"/></g>${P.spec(-r * 0.2, -r * 0.35, r * 0.2, r * 0.12, 0.9)}`;
}

function dove(P: Paint): string {
	const w = P.G('#ffffff', '#cfd6ec');
	return `<circle r="16" fill="${P.glow('#ffffff')}" opacity=".7"/><ellipse rx="9" ry="5" fill="${w}"/><circle cx="8" cy="-3" r="3.6" fill="${w}"/><path d="M11 -3 L14.5 -2 L11 -1Z" fill="#ff9a1a"/><circle cx="8.8" cy="-3.6" r=".7" fill="${INK}"/><path class="tfl" d="M-2 -2 Q-11 -19 3 -16 Q3 -8 -2 -2Z" fill="${w}"/>`;
}

function manger(P: Paint): string {
	return `${P.ao(0, 0, 22, 3)}<path d="M-16 -8 L-22 0 M16 -8 L22 0" stroke="#8a5a36" stroke-width="2.4" stroke-linecap="round"/><path d="M-22 -22 H22 L16 -8 H-16Z" fill="${P.V('#b07a4a', 0.2)}"/><path d="M-20 -22 Q-12 -27 -2 -24 Q8 -28 20 -22" stroke="#ffd56a" stroke-width="3" fill="none" stroke-linecap="round"/><ellipse cx="-1" cy="-26" rx="11" ry="5" fill="${P.G('#ffffff', '#d7d0e6')}"/><circle cx="10" cy="-27" r="3.6" fill="${P.G('#f4c09a')}"/><circle cy="-26" r="20" fill="${P.glow('#ffe14d')}" opacity=".45"/>`;
}

function frog(P: Paint): string {
	const g = P.G('#5fd06a', '#1d8a3a');
	return `${P.ao(0, 0, 8, 1.8)}<ellipse cy="-5" rx="7.5" ry="5" fill="${g}"/><circle cx="-3.2" cy="-9.5" r="2.4" fill="${g}"/><circle cx="3.2" cy="-9.5" r="2.4" fill="${g}"/><circle cx="-3.2" cy="-9.8" r="1.2" fill="#fff"/><circle cx="3.2" cy="-9.8" r="1.2" fill="#fff"/><circle cx="-3" cy="-9.7" r=".6" fill="${INK}"/><circle cx="3.4" cy="-9.7" r=".6" fill="${INK}"/>${P.spec(-2, -7.5, 2, 1, 0.7)}`;
}

function basket(P: Paint): string {
	return `<path d="M-14 -6 Q-12 0 0 0 Q12 0 14 -6 Q8 -10 0 -10 Q-8 -10 -14 -6Z" fill="${P.G('#d9b46a')}"/><path d="M-9 -9 V-1 M0 -10 V0 M9 -9 V-1" stroke="#a07a3a" stroke-width=".9"/><circle cy="-12" r="3.6" fill="${P.G('#f4c09a')}"/>`;
}

function coins(P: Paint, p: Params): string {
	const n = num(p, 'n', 5);
	let s = '';
	for (let i = 0; i < n; i++) s += `<ellipse cx="${-(n - 1) * 4 + i * 8}" cy="${(i % 2) * 1.2}" rx="4" ry="2.6" fill="${P.G('#ffd84d', '#c99a2a')}"/>`;
	return s;
}

const TOY: Partial<Record<SceneKind, Toy>> = {
	person,
	crowd,
	ground,
	mountain,
	sun,
	moon,
	stars,
	cloud,
	birds,
	tent,
	house,
	palm,
	flame,
	pillarFire,
	waveWall,
	pyramid,
	temple,
	rock,
	bush,
	river,
	pool,
	sheep,
	cow,
	altar,
	tabernacle,
	lightning,
	boat,
	cross,
	tomb,
	donkey,
	star,
	dove,
	manger,
	frog,
	basket,
	coins
};

/** Hình phác cũ, tô khối bằng gradient và kẻ nét mềm: dùng cho hình chưa vẽ lại. */
function fallback(kind: SceneKind, P: Paint, p: Params, pen: Pen): string {
	const sh = PRIMS[kind](pen, p);
	const ink = sh.ink ?? INK;
	return (
		sh.wash.map((w) => `<path d="${w.d}" fill="${P.G(norm(w.c))}" fill-opacity="${Math.min(1, (w.o ?? 0.6) + 0.3)}"/>`).join('') +
		sh.lines.map((d) => `<path d="${d}" fill="none" stroke="${ink}" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round" opacity=".55"/>`).join('')
	);
}

export function toyShape(kind: SceneKind, P: Paint, p: Params, seed: number): string {
	const pen = new Pen(seed);
	const draw = TOY[kind];
	return draw ? draw(P, p, pen) : fallback(kind, P, p, pen);
}
