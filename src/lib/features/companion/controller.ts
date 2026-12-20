import { DOVE, FLYER, LILY, SHEPHERD, SPARROW, WAVE } from './art.ts';
import { momentAt, type Moment } from './moments.ts';

/**
 * Nhân vật đồng hành (không phụ thuộc Svelte): một chú sẻ ở lề trái bay theo câu đang đọc, hoa huệ nở ở
 * cuối mỗi đoạn đã đọc qua, và vài khoảnh khắc đặc biệt. Mọi thứ nằm trong một lớp tuyệt đối đặt trong
 * `host`, không đổi bố cục của trang. Không có requestAnimationFrame và không có hoạt họa vô hạn:
 * chuyển động chỉ là Web Animations ngắn, chạy một lần. Mỗi lần cập nhật đo hết rồi mới ghi, để không ép layout.
 */
export type CompanionOptions = {
	/** Phần tử chứa chữ; lớp nhân vật nằm trong đó (cuộn cùng chữ). */
	host: HTMLElement;
	/** Khung cuộn riêng, hoặc null nếu trang cuộn cả cửa sổ. */
	scroller: HTMLElement | null;
	book: string;
	/** Các khoảnh khắc đã chạy; do trang sách giữ, nên mỗi lần mở sách chạy lại một lần. */
	played: Set<string>;
};

const TWEEN_MS = 360;
const REST_MS = 1500;
/** Cuộn nhanh hơn mức này (px/ms) thì chim nhảy thẳng, không bay. */
const FAST = 2.2;
/** Đoạn dài hơn mức này được chia thêm hoa huệ sau mỗi vài câu. */
const LONG_PARAGRAPH = 12;
const SOFT_BREAK = 8;
const GAP_MIN = 40;

type Pt = { x: number; y: number };
type Stage = { x: number; y: number; w: number; h: number; band: boolean };

export function startCompanion({ host, scroller, book, played }: CompanionOptions): () => void {
	const doc = host.ownerDocument;
	const win = doc.defaultView!;
	const layer = doc.createElement('div');
	layer.className = 'cmp-layer';
	layer.setAttribute('aria-hidden', 'true');
	const oldPos = host.style.position;
	if (win.getComputedStyle(host).position === 'static') host.style.position = 'relative';
	host.appendChild(layer);

	const verses = [...host.querySelectorAll<HTMLElement>('.verse[data-c][data-v]')];
	const index = new Map(verses.map((el, i) => [el, i]));
	// Cuối mỗi đoạn (câu cuối của thẻ <p>); đoạn dài còn có thêm điểm ngắt mềm để hoa huệ không quá thưa.
	const ends: number[] = [];
	{
		let start = 0;
		verses.forEach((el, i) => {
			if (verses[i + 1] && verses[i + 1].closest('p') === el.closest('p')) return;
			const len = i - start + 1;
			if (len > LONG_PARAGRAPH) for (let k = start + SOFT_BREAK - 1; i - k >= 4; k += SOFT_BREAK) ends.push(k);
			ends.push(i);
			start = i + 1;
		});
	}
	const bloomed = new Set<number>();
	const lilies: { i: number; el: HTMLElement }[] = [];
	const live = new Set<number>();
	let cur = -1;
	let bird: HTMLElement | null = null;
	let last: Pt | null = null;
	let flight: Animation | undefined;
	let io: IntersectionObserver | undefined;
	let restTimer: ReturnType<typeof setTimeout> | undefined;
	let layoutTimer: ReturnType<typeof setTimeout> | undefined;
	let fast = false;
	let lastTop = scroller ? scroller.scrollTop : win.scrollY;
	let lastAt = performance.now();
	const anims = new Set<Animation>();

	// ---- Đo (chỉ đọc) ----
	/** Khung nhìn của vùng đọc, theo toạ độ cửa sổ. */
	function viewBox() {
		if (!scroller) return { top: 0, bottom: win.innerHeight, left: 0 };
		const r = scroller.getBoundingClientRect();
		return { top: r.top, bottom: r.bottom, left: r.left };
	}
	/** Dòng đọc: cùng công thức với lineY() của trang đọc (một phần ba từ trên xuống, tối đa 320px). */
	const lineY = () => Math.min((scroller ? scroller.clientHeight : win.innerHeight) * 0.34, 320);

	type Spot = { first: DOMRect; last: DOMRect; pLeft: number };
	function spotOf(i: number): Spot | null {
		const el = verses[i];
		const rs = el?.getClientRects();
		if (!rs?.length) return null;
		const p = el.closest('p') ?? el;
		return { first: rs[0], last: rs[rs.length - 1], pLeft: p.getBoundingClientRect().left };
	}
	/** Chỗ đặt hình trong lề trái: giữa rãnh lề trên điện thoại, cách chữ vài px trên màn hình rộng. Không bao giờ đè chữ. */
	function slot(pLeft: number, vb: { left: number }) {
		const g = pLeft - vb.left;
		const s = g < 40 ? Math.min(16, Math.max(14, g - 4)) : 22;
		const x = g < s + 8 ? vb.left + (g - s) / 2 : pLeft - s - 8;
		return { s, x, g };
	}
	/** Toạ độ cửa sổ -> toạ độ trong `host` (đúng cả khi host là khung cuộn). */
	function toHost(hr: DOMRect, vx: number, vy: number): Pt {
		return { x: vx - hr.left, y: vy - hr.top + host.scrollTop };
	}

	// ---- Chim ----
	function ensureBird() {
		if (bird) return bird;
		bird = doc.createElement('div');
		bird.className = 'cmp-bird';
		bird.innerHTML = SPARROW;
		layer.appendChild(bird);
		return bird;
	}
	function armRest() {
		clearTimeout(restTimer);
		restTimer = setTimeout(() => {
			fast = false;
			bird?.classList.add('rest');
			if (cur >= 0) moment(cur);
		}, REST_MS);
	}
	function placeBird(i: number, tween: boolean) {
		const sp = spotOf(i);
		if (!sp) return;
		const vb = viewBox();
		const hr = host.getBoundingClientRect();
		const sl = slot(sp.pLeft, vb);
		const pt = toHost(hr, sl.x, sp.first.top + sp.first.height / 2 - sl.s / 2);
		// --- ghi ---
		const b = ensureBird();
		b.style.setProperty('--cmp-size', `${sl.s}px`);
		const to = `translate3d(${pt.x}px,${pt.y}px,0)`;
		flight?.cancel();
		b.classList.remove('rest');
		if (tween && last) {
			b.classList.add('fly');
			flight = b.animate([{ transform: `translate3d(${last.x}px,${last.y}px,0)` }, { transform: to }], { duration: TWEEN_MS, easing: 'cubic-bezier(.3,.7,.25,1)' });
			const end = () => b.classList.remove('fly');
			flight.onfinish = end;
			flight.oncancel = end;
		} else b.classList.remove('fly');
		b.style.transform = to;
		b.classList.add('on');
		last = pt;
		armRest();
	}

	// ---- Hoa huệ ----
	/** Nở hoa ở cuối các đoạn chim đã đi qua mà còn thấy trên màn hình (tối đa vài bông mỗi lần). */
	function bloom(i: number) {
		const vb = viewBox();
		const hr = host.getBoundingClientRect();
		const todo: { e: number; pt: Pt; s: number }[] = [];
		for (let k = ends.length - 1; k >= 0 && todo.length < 4; k--) {
			const e = ends[k];
			if (e >= i || bloomed.has(e)) continue;
			const sp = spotOf(e);
			if (!sp || sp.last.bottom < vb.top || sp.last.top > vb.bottom) continue;
			const sl = slot(sp.pLeft, vb);
			todo.push({ e, s: sl.s, pt: toHost(hr, sl.x, sp.last.top + sp.last.height / 2 - sl.s / 2) });
		}
		for (const { e, pt, s } of todo) {
			bloomed.add(e);
			const el = doc.createElement('div');
			el.className = 'cmp-lily';
			el.style.cssText = `--cmp-size:${s}px;transform:translate3d(${pt.x}px,${pt.y}px,0)`;
			el.innerHTML = LILY;
			layer.appendChild(el);
			lilies.push({ i: e, el });
		}
	}

	// ---- Khoảnh khắc ----
	/** Tìm chỗ trống đã đo, gần câu và nằm trong màn hình: khoảng giữa đoạn (dưới hoặc trên), rồi tới lề trái. */
	function findStage(i: number): Stage | null {
		const el = verses[i];
		const sp = spotOf(i);
		const p = el?.closest('p');
		if (!sp || !p) return null;
		const vb = viewBox();
		const pr = p.getBoundingClientRect();
		const inView = (y: number, h: number) => y >= vb.top && y + h <= vb.bottom && Math.abs(y + h / 2 - sp.first.top) < 480;
		const below = p.nextElementSibling ?? p.parentElement?.nextElementSibling;
		if (below) {
			const gap = below.getBoundingClientRect().top - pr.bottom;
			const h = Math.min(gap - 8, 90);
			if (gap >= GAP_MIN && inView(pr.bottom + 4, h)) return { x: pr.left, y: pr.bottom + 4, w: pr.width, h, band: true };
		}
		const above = p.previousElementSibling;
		if (above) {
			const gap = pr.top - above.getBoundingClientRect().bottom;
			const h = Math.min(gap - 8, 90);
			if (gap >= GAP_MIN && inView(pr.top - gap + 4, h)) return { x: pr.left, y: pr.top - gap + 4, w: pr.width, h, band: true };
		}
		const g = pr.left - vb.left;
		if (g >= 14) {
			const w = Math.min(g - 6, 120);
			const h = 96;
			const y = Math.max(vb.top + 4, Math.min(sp.first.top - h / 2, vb.bottom - h - 4));
			return { x: pr.left - w - 4, y, w, h, band: false };
		}
		return null;
	}
	/** Hoạt cảnh có vừa chỗ không (nếu không thì bỏ, không tràn ra ngoài). */
	const fits = (m: Moment, st: Stage) => {
		if (st.band) return st.h >= 26;
		return m.kind === 'sparrows' ? st.w >= 14 : m.kind === 'doves' ? st.w >= 24 : m.kind === 'shepherd' ? st.w >= 30 : st.w >= 60;
	};

	function animate(el: Element, frames: Keyframe[], opts: KeyframeAnimationOptions, done?: () => void) {
		const a = el.animate(frames, { fill: 'forwards', ...opts });
		anims.add(a);
		a.onfinish = () => {
			anims.delete(a);
			done?.();
		};
		return a;
	}

	function play(m: Moment, st: Stage) {
		const pt = toHost(host.getBoundingClientRect(), st.x, st.y);
		const box = doc.createElement('div');
		box.className = 'cmp-stage';
		box.style.cssText = `left:${pt.x}px;top:${pt.y}px;width:${st.w}px;height:${st.h}px`;
		layer.appendChild(box);
		const sprite = (html: string, w: number, cls = '') => {
			const d = doc.createElement('div');
			d.className = `cmp-sprite ${cls}`;
			d.style.width = `${w}px`;
			d.innerHTML = html;
			box.appendChild(d);
			return d;
		};
		let left = 1;
		const fin = () => --left <= 0 && box.remove();
		if (m.kind === 'sparrows' || m.kind === 'doves') {
			const dove = m.kind === 'doves';
			const n = dove ? 2 : st.band ? 4 : st.w >= 40 ? 3 : 2;
			left = n;
			const sw = Math.min(dove ? 30 : 24, st.band ? st.h - 6 : st.w);
			for (let k = 0; k < n; k++) {
				const d = sprite(dove ? DOVE : FLYER, sw, dove ? 'dove' : '');
				const x0 = st.band ? 4 + k * 18 : (st.w - sw) / 2 + (k % 2 ? 1 : -1) * Math.min(8, (st.w - sw) / 2);
				const x1 = st.band ? Math.min(st.w - sw, st.w * 0.45 + k * 26) : x0;
				const y0 = st.h - sw;
				const y1 = st.band ? 2 : -sw;
				animate(d, [{ transform: `translate(${x0}px,${y0}px)`, opacity: 0 }, { opacity: 1, offset: 0.2 }, { transform: `translate(${x1}px,${y1}px)`, opacity: st.band ? 0 : 1 }], { duration: 2400 + k * 250, delay: k * 240, easing: 'ease-out' }, fin);
			}
		} else if (m.kind === 'shepherd') {
			const sw = Math.min(34, st.band ? st.h - 4 : st.w);
			const d = sprite(SHEPHERD, sw);
			const x0 = st.band ? 6 : (st.w - sw) / 2;
			const x1 = st.band ? Math.min(st.w - sw, st.w * 0.5) : x0;
			animate(d, [{ transform: `translate(${x0}px,${st.h - sw}px)`, opacity: 0 }, { opacity: 1, offset: 0.15 }, { opacity: 1, offset: 0.8 }, { transform: `translate(${x1}px,${st.band ? st.h - sw : 6}px)`, opacity: 0 }], { duration: 3600, easing: 'ease-in-out' }, fin);
		} else {
			const w = Math.min(st.band ? st.w * 0.7 : st.w, 220);
			const d = sprite(WAVE, w, 'wave');
			d.style.top = `${st.h - w * (26 / 120) - 2}px`;
			animate(d, [{ opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 1, offset: 0.7 }, { opacity: 0 }], { duration: 2600 }, fin);
			const path = d.querySelector('path');
			if (path) animate(path, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 1500, easing: 'ease-out' });
		}
	}

	/** Chạy khoảnh khắc của câu `i` khi có chỗ trống; chỉ ghi "đã chạy" khi thật sự chạy. */
	function moment(i: number) {
		const el = verses[i];
		const m = el && momentAt(book, +el.dataset.c!, +el.dataset.v!);
		if (!m) return;
		const key = `${book}:${m.c}:${m.from}`;
		if (played.has(key)) return;
		const st = findStage(i);
		if (!st || !fits(m, st)) return;
		played.add(key);
		play(m, st);
	}

	function go(i: number) {
		const prev = cur;
		cur = i;
		placeBird(i, !fast && prev >= 0);
		bloom(i);
		if (!fast) moment(i);
	}

	// ---- Câu đang đọc ----
	function observe() {
		io?.disconnect();
		live.clear();
		const H = scroller ? scroller.clientHeight : win.innerHeight;
		const ly = lineY();
		// Phần trăm của rootMargin tính theo chiều rộng, nên dùng px theo chiều cao thật; dải mỏng quanh dòng đọc.
		const top = Math.max(0, Math.round(ly - 14));
		const bottom = Math.max(0, Math.round(H - (ly + 14)));
		io = new IntersectionObserver(
			(entries) => {
				for (const e of entries) {
					const i = index.get(e.target as HTMLElement);
					if (i === undefined) continue;
					if (e.isIntersecting) live.add(i);
					else live.delete(i);
				}
				if (!live.size) return;
				const i = Math.max(...live);
				if (i !== cur) go(i);
			},
			{ root: scroller, rootMargin: `-${top}px 0px -${bottom}px 0px` }
		);
		verses.forEach((el) => io!.observe(el));
	}
	observe();

	/** Bố cục đổi (xoay màn hình, đổi cỡ chữ, chữ dàn lại): dựng lại dải đọc, đặt lại chim và hoa. */
	function relayout() {
		observe();
		if (cur >= 0) placeBird(cur, false);
		const vb = viewBox();
		const hr = host.getBoundingClientRect();
		const moves = lilies.map((l) => {
			const sp = spotOf(l.i);
			return sp ? { l, s: slot(sp.pLeft, vb).s, pt: toHost(hr, slot(sp.pLeft, vb).x, sp.last.top + sp.last.height / 2 - slot(sp.pLeft, vb).s / 2) } : null;
		});
		for (const m of moves) {
			if (!m) continue;
			m.l.el.style.setProperty('--cmp-size', `${m.s}px`);
			m.l.el.style.transform = `translate3d(${m.pt.x}px,${m.pt.y}px,0)`;
		}
	}
	function onLayout() {
		clearTimeout(layoutTimer);
		layoutTimer = setTimeout(relayout, 140);
	}
	const ro = new ResizeObserver(onLayout);
	ro.observe(host);
	new Set(verses.map((el) => el.closest('p')?.parentElement)).forEach((n) => n && n !== host && ro.observe(n));

	function onScroll() {
		const now = performance.now();
		const top = scroller ? scroller.scrollTop : win.scrollY;
		fast = Math.abs(top - lastTop) / Math.max(now - lastAt, 1) > FAST;
		lastTop = top;
		lastAt = now;
		if (bird?.classList.contains('rest')) bird.classList.remove('rest');
		armRest();
	}
	const scrollTarget: HTMLElement | Window = scroller ?? win;
	scrollTarget.addEventListener('scroll', onScroll, { passive: true });
	win.addEventListener('resize', onLayout);

	return () => {
		io?.disconnect();
		ro.disconnect();
		scrollTarget.removeEventListener('scroll', onScroll);
		win.removeEventListener('resize', onLayout);
		clearTimeout(restTimer);
		clearTimeout(layoutTimer);
		flight?.cancel();
		anims.forEach((a) => a.cancel());
		layer.remove();
		host.style.position = oldPos;
	};
}
