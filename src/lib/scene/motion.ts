import type { SceneItem } from '#lib/content/schema.ts';

/** Khung tọa độ của cảnh. */
export const VIEW = { w: 400, h: 300 };

const clamp01 = (x: number) => Math.min(Math.max(x, 0), 1);
const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2);

/** Phần `from` còn áp dụng: 1 = đầu đoạn đường, 0 = đã đến nơi. */
export const restOf = (t: number) => 1 - ease(clamp01(t));

/** Vị trí thực của một hình khi còn `rest` phần chuyển động. */
export function place(it: SceneItem, rest: number) {
	const f = it.from ?? {};
	return {
		x: it.x + (f.x ?? 0) * rest,
		y: it.y + (f.y ?? 0) * rest,
		r: (f.r ?? 0) * rest,
		s: it.s * (1 + (f.s ?? 0) * rest),
		o: clamp01(1 + (f.o ?? 0) * rest)
	};
}

export function hash(str: string) {
	let h = 2166136261;
	for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619);
	return h;
}
