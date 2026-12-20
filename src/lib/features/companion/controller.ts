import { LILY, SPARROW, SHEPHERD, WAVE, flyer } from './art.ts';
import { momentAt, type Moment } from './moments.ts';

/**
 * Nhân vật đồng hành (không phụ thuộc Svelte): một chú sẻ ở lề trái bay theo câu đang đọc, hoa huệ nở ở
 * cuối mỗi đoạn đã đọc qua, và vài khoảnh khắc đặc biệt. Mọi thứ nằm trong một lớp tuyệt đối đặt trong
 * `host`, không đổi bố cục của trang. Không có requestAnimationFrame và không có hoạt họa vô hạn:
 * chuyển động chỉ là CSS transition và Web Animations ngắn, chạy một lần.
 */
export type CompanionOptions = {
	/** Phần tử chứa chữ; lớp nhân vật nằm trong đó (cuộn cùng chữ). */
	host: HTMLElement;
	/** Khung cuộn riêng, hoặc null nếu trang cuộn cả cửa sổ. */
	scroller: HTMLElement | null;
	book: string;
};

const TWEEN_MS = 360;
const REST_MS = 1500;
/** Cuộn nhanh hơn mức này (px/ms) thì chim nhảy thẳng, không bay. */
const FAST = 2.2;
/** Mỗi khoảnh khắc chỉ chạy một lần mỗi lần mở trang. */
const played = new Set<string>();

export function startCompanion({ host, scroller, book }: CompanionOptions): () => void {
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
	// Cuối mỗi đoạn: câu cuối cùng của một thẻ <p>.
	const ends: number[] = [];
	verses.forEach((el, i) => {
		const p = el.closest('p');
		if (!verses[i + 1] || verses[i + 1].closest('p') !== p) ends.push(i);
	});
	const bloomed = new Set<number>();
	const live = new Set<number>();
	let cur = -1;
	let bird: HTMLElement | null = null;
	let restTimer: ReturnType<typeof setTimeout> | undefined;
	let flyTimer: ReturnType<typeof setTimeout> | undefined;
	let resizeTimer: ReturnType<typeof setTimeout> | undefined;
	let fast = false;
	let lastTop = scroller ? scroller.scrollTop : win.scrollY;
	let lastAt = performance.now();
	const anims = new Set<Animation>();

	const size = () => (win.innerWidth < 600 ? 16 : 22);

	/** Toạ độ trong `host` (đúng cả khi host là khung cuộn). */
	function toHost(vx: number, vy: number) {
		const hr = host.getBoundingClientRect();
		return { x: vx - hr.left, y: vy - hr.top + host.scrollTop };
	}
	/** Lề trái của cột chữ chứa câu, và chỗ đặt chim: ngay trong lề, không bao giờ đè lên chữ. */
	function gutter(el: HTMLElement) {
		const p = el.closest('p') ?? el;
		const left = p.getBoundingClientRect().left;
		const s = size();
		return { left, x: Math.max(1, left - s - 2), s };
	}

	/** Sau 1,5 giây đứng yên: chim vào tư thế nghỉ; không còn gì chạy nữa. */
	function armRest() {
		clearTimeout(restTimer);
		restTimer = setTimeout(() => {
			fast = false;
			bird?.classList.add('rest');
			if (cur >= 0) moment(cur);
		}, REST_MS);
	}

	function ensureBird() {
		if (bird) return bird;
		bird = doc.createElement('div');
		bird.className = 'cmp-bird';
		bird.innerHTML = SPARROW;
		layer.appendChild(bird);
		return bird;
	}

	function place(i: number, tween: boolean) {
		const el = verses[i];
		const first = el?.getClientRects()[0];
		if (!first) return;
		const { x, s } = gutter(el);
		const pt = toHost(x, first.top + first.height / 2 - s / 2);
		const b = ensureBird();
		b.style.setProperty('--cmp-size', `${s}px`);
		clearTimeout(flyTimer);
		if (tween && b.dataset.placed) {
			b.classList.add('fly');
			b.classList.remove('rest');
			flyTimer = setTimeout(() => b.classList.remove('fly'), TWEEN_MS + 40);
		} else {
			b.style.transition = 'none';
			b.classList.remove('fly');
		}
		b.style.transform = `translate3d(${pt.x}px,${pt.y}px,0)`;
		if (!tween || !b.dataset.placed) {
			void b.offsetWidth; // Áp vị trí ngay rồi mới trả lại transition.
			b.style.transition = '';
		}
		b.dataset.placed = '1';
		b.classList.add('on');
		clearTimeout(restTimer);
		armRest();
	}

	function visible(el: HTMLElement) {
		const r = el.getBoundingClientRect();
		const box = scroller ? scroller.getBoundingClientRect() : { top: 0, bottom: win.innerHeight };
		return r.bottom > box.top && r.top < box.bottom;
	}

	/** Hoa huệ nở một lần ở cuối các đoạn chim vừa đi qua và còn thấy trên màn hình. */
	function bloom(from: number, to: number) {
		let n = 0;
		for (const e of ends) {
			if (e < from || e >= to || bloomed.has(e)) continue;
			const el = verses[e];
			if (!visible(el)) continue;
			const rects = el.getClientRects();
			const last = rects[rects.length - 1];
			if (!last) continue;
			bloomed.add(e);
			const { x, s } = gutter(el);
			const pt = toHost(x, last.top + last.height / 2 - s / 2);
			const lily = doc.createElement('div');
			lily.className = 'cmp-lily';
			lily.style.cssText = `--cmp-size:${s}px;transform:translate3d(${pt.x}px,${pt.y}px,0)`;
			lily.innerHTML = LILY;
			layer.appendChild(lily);
			if (++n >= 3) break;
		}
	}

	function animate(el: Element, frames: Keyframe[], opts: KeyframeAnimationOptions, done?: () => void) {
		const a = el.animate(frames, { fill: 'forwards', ...opts });
		anims.add(a);
		a.onfinish = () => {
			anims.delete(a);
			done?.();
		};
		return a;
	}

	/** Khoảng trống giữa đoạn chứa câu và đoạn kế tiếp; nếu không đủ chỗ thì dùng lề trái. */
	function stageFor(el: HTMLElement) {
		const p = el.closest('p');
		const pr = p?.getBoundingClientRect();
		const next = p?.nextElementSibling?.getBoundingClientRect();
		if (pr && next && next.top - pr.bottom >= 36) {
			const h = Math.min(next.top - pr.bottom - 6, 84);
			return { band: true, w: pr.width, h, ...toHost(pr.left, pr.bottom + 3) };
		}
		const first = el.getClientRects()[0];
		const g = gutter(el);
		const w = Math.max(g.left - 4, 18);
		return { band: false, w: Math.min(w, 120), h: 96, ...toHost(Math.max(1, g.left - Math.min(w, 120) - 2), (first?.top ?? 0) - 40) };
	}

	function play(m: Moment, el: HTMLElement) {
		const st = stageFor(el);
		const box = doc.createElement('div');
		box.className = 'cmp-stage';
		box.style.cssText = `left:${st.x}px;top:${st.y}px;width:${st.w}px;height:${st.h}px`;
		layer.appendChild(box);
		const sprite = (html: string, w: number, cls = '') => {
			const d = doc.createElement('div');
			d.className = `cmp-sprite ${cls}`;
			d.style.width = `${w}px`;
			d.innerHTML = html;
			box.appendChild(d);
			return d;
		};
		const end = () => box.remove();
		const sw = Math.min(st.band ? 30 : st.w, 30);
		let count = 0;
		const fin = () => ++count >= (m.kind === 'sparrows' ? 4 : m.kind === 'doves' ? 2 : 1) && end();
		if (m.kind === 'sparrows' || m.kind === 'doves') {
			const n = m.kind === 'sparrows' ? 4 : 2;
			for (let k = 0; k < n; k++) {
				const d = sprite(flyer(m.kind === 'doves'), sw * (m.kind === 'doves' ? 1.05 : 0.8), m.kind === 'doves' ? 'dove' : '');
				const dx = st.band ? st.w * (0.5 + 0.12 * k) : 16 * k;
				const dy = st.band ? -st.h * (0.5 + 0.1 * k) : -st.h * (0.7 + 0.08 * k);
				animate(
					d,
					[
						{ transform: `translate(${st.band ? 8 + k * 14 : 0}px,${st.h - 24}px)`, opacity: 0 },
						{ opacity: 1, offset: 0.2 },
						{ transform: `translate(${(st.band ? 8 + k * 14 : 0) + dx}px,${st.h - 24 + dy}px)`, opacity: 0 }
					],
					{ duration: 2400 + k * 250, delay: k * 220, easing: 'ease-out' },
					fin
				);
			}
		} else if (m.kind === 'shepherd') {
			const d = sprite(SHEPHERD, Math.min(st.band ? 34 : st.w, 34));
			const run = st.band ? st.w * 0.55 : 0;
			animate(
				d,
				[
					{ transform: `translate(8px,${st.h - 36}px)`, opacity: 0 },
					{ opacity: 1, offset: 0.15 },
					{ opacity: 1, offset: 0.8 },
					{ transform: `translate(${8 + run}px,${st.band ? st.h - 36 : 6}px)`, opacity: 0 }
				],
				{ duration: 3600, easing: 'ease-in-out' },
				end
			);
		} else {
			const d = sprite(WAVE, Math.min(st.band ? st.w * 0.7 : st.w, 220), 'wave');
			d.style.top = `${st.h - 26}px`;
			animate(d, [{ opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 1, offset: 0.7 }, { opacity: 0 }], { duration: 2600 }, end);
			const path = d.querySelector('path');
			if (path) animate(path, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 1500, easing: 'ease-out' });
		}
	}

	function go(i: number) {
		const prev = cur;
		cur = i;
		place(i, !fast && prev >= 0);
		if (prev >= 0 && i > prev) bloom(prev, i);
		if (!fast) moment(i);
	}

	/** Chạy khoảnh khắc của câu `i` (một lần mỗi lần mở trang); khi cuộn nhanh thì đợi lúc dừng. */
	function moment(i: number) {
		const el = verses[i];
		if (!el) return;
		const m = momentAt(book, +el.dataset.c!, +el.dataset.v!);
		if (!m) return;
		const key = `${book}:${m.c}:${m.from}`;
		if (played.has(key)) return;
		played.add(key);
		play(m, el);
	}

	const io = new IntersectionObserver(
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
		// Dải mỏng ở dòng đọc (khoảng một phần ba từ trên xuống).
		{ root: scroller, rootMargin: '-32% 0px -64% 0px' }
	);
	verses.forEach((el) => io.observe(el));

	function onScroll() {
		const now = performance.now();
		const top = scroller ? scroller.scrollTop : win.scrollY;
		const dt = Math.max(now - lastAt, 1);
		fast = Math.abs(top - lastTop) / dt > FAST;
		lastTop = top;
		lastAt = now;
		if (bird?.classList.contains('rest')) bird.classList.remove('rest');
		armRest();
	}
	const scrollTarget: HTMLElement | Window = scroller ?? win;
	scrollTarget.addEventListener('scroll', onScroll, { passive: true });
	function onResize() {
		clearTimeout(resizeTimer);
		resizeTimer = setTimeout(() => cur >= 0 && place(cur, false), 150);
	}
	win.addEventListener('resize', onResize);

	return () => {
		io.disconnect();
		scrollTarget.removeEventListener('scroll', onScroll);
		win.removeEventListener('resize', onResize);
		clearTimeout(restTimer);
		clearTimeout(flyTimer);
		clearTimeout(resizeTimer);
		anims.forEach((a) => a.cancel());
		layer.remove();
		host.style.position = oldPos;
	};
}
