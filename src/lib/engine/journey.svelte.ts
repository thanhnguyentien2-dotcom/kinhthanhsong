/**
 * Nguồn sự thật duy nhất cho bản đồ, thanh thời gian và văn bản.
 *
 * progress chạy liên tục từ 0 đến (số sự kiện − 1):
 *   - progress = i (số nguyên)  → đã đến sự kiện i
 *   - i − 1 < progress < i      → đang đi trên đoạn đường của sự kiện i, legT = phần đã đi
 */
export class Journey {
	progress = $state(0);
	playing = $state(false);
	hypothesis = $state('*');
	/** Số sự kiện đi qua mỗi giây khi phát. */
	speed = $state(0.35);
	/** Bội số tốc độ người dùng chọn (nhân với tốc độ cơ bản). */
	rate = $state(1);

	readonly count: number;
	#raf = 0;
	#last = 0;
	#target: number | null = null;
	#dwellUntil = 0;

	constructor(count: number, hypothesis: string) {
		this.count = count;
		this.hypothesis = hypothesis;
	}

	static readonly RATES = [0.5, 1, 1.5, 2];
	static readonly BASE_SPEED = 0.35;

	/** Chuyển vòng quanh các mức tốc độ 0.5× → 1× → 1.5× → 2×. */
	cycleRate() {
		const r = Journey.RATES;
		this.setRate(r[(r.indexOf(this.rate) + 1) % r.length]);
	}
	setRate(rate: number) {
		this.rate = rate;
		this.speed = Journey.BASE_SPEED * rate;
	}

	get max() {
		return Math.max(this.count - 1, 0);
	}
	/** Sự kiện đang diễn ra (đang đi tới hoặc đã đến). */
	get index() {
		return Math.min(Math.ceil(this.progress - 1e-9), this.max);
	}
	/** 0..1: tiến độ trên đoạn đường của sự kiện hiện tại. */
	get legT() {
		return this.index === 0 ? 1 : Math.min(Math.max(this.progress - (this.index - 1), 0), 1);
	}

	/** Đặt thẳng tới sự kiện i, không chạm vào bộ đếm khung hình: dùng được cả lúc dựng trang trên máy chủ (prerender). */
	set(i: number) {
		this.progress = Math.min(Math.max(Math.round(i), 0), this.max);
	}

	/** Nhảy tới sự kiện i. animate = phát lại đoạn đường dẫn đến sự kiện đó. */
	goto(i: number, animate = false) {
		i = Math.min(Math.max(Math.round(i), 0), this.max);
		if (!animate || i === 0) {
			this.stop();
			this.progress = i;
			return;
		}
		this.progress = i - 1;
		this.#target = i;
		this.#start();
	}
	next() {
		if (this.progress < this.index) this.goto(this.index);
		else this.goto(this.index + 1, true);
	}
	prev() {
		this.goto(this.index - 1);
	}
	seek(p: number) {
		this.stop();
		this.progress = Math.min(Math.max(p, 0), this.max);
	}
	toggle() {
		if (this.playing) return this.stop();
		if (this.progress >= this.max) this.progress = 0;
		this.#target = null;
		this.#dwellUntil = 0;
		this.#start();
	}
	stop() {
		this.playing = false;
		this.#dwellUntil = 0;
		this.#target = null;
		if (typeof cancelAnimationFrame !== 'undefined') cancelAnimationFrame(this.#raf);
	}

	#start() {
		this.playing = true;
		this.#last = performance.now();
		if (typeof cancelAnimationFrame !== 'undefined') cancelAnimationFrame(this.#raf);
		this.#raf = requestAnimationFrame(this.#tick);
	}

	#tick = (now: number) => {
		if (!this.playing) return;
		// Tối đa 30 lần cập nhật/giây cho văn bản, bản đồ và timeline.
		if (now - this.#last < 1000 / 30) {
			this.#raf = requestAnimationFrame(this.#tick);
			return;
		}
		const dt = Math.min((now - this.#last) / 1000, 0.1);
		this.#last = now;

		if (now >= this.#dwellUntil) {
			const before = this.progress;
			let p = before + dt * this.speed;
			const end = this.#target ?? this.max;
			// Dừng lại một chút ở mỗi sự kiện để người xem kịp đọc.
			if (Math.floor(p) > Math.floor(before) && p < end) {
				p = Math.floor(p);
				this.#dwellUntil = now + 1400 / this.rate;
			}
			if (p >= end) {
				this.progress = end;
				this.stop();
				return;
			}
			this.progress = p;
		}
		this.#raf = requestAnimationFrame(this.#tick);
	};
}

export const prefersReducedMotion = () =>
	typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
