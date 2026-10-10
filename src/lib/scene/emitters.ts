import type { Scene } from '#lib/content/schema.ts';
import { place } from './motion.ts';

/** Kiểu hạt: 0 tàn lửa bay lên, 1 bọt nước bắn, 2 bụi cát trôi, 3 sao lấp lánh, 4 lấp lánh sát đất. */
export type Emitter = { x: number; y: number; w: number; type: 0 | 1 | 2 | 3 | 4 };

const num = (v: unknown, d: number) => (typeof v === 'number' ? v : d);

/** Suy ra nguồn hạt từ các hình trong cảnh, theo vị trí hiện tại (đã tính chuyển động). */
export function emittersOf(scene: Scene, rest: number): Emitter[] {
	const out: Emitter[] = [];
	for (const it of scene.items) {
		const a = place(it, rest);
		if (a.o < 0.05) continue;
		const dir = it.flip ? -1 : 1;
		switch (it.k) {
			case 'pillarFire': {
				if (it.p.cloud) break;
				const h = num(it.p.h, 170) * a.s;
				out.push({ x: a.x, y: a.y - h * 0.55, w: 26 * a.s, type: 0 }, { x: a.x, y: a.y - h, w: 20 * a.s, type: 0 });
				break;
			}
			case 'star':
				out.push({ x: a.x, y: a.y, w: 18 * a.s, type: 3 });
				break;
			case 'flame':
				out.push({ x: a.x, y: a.y - num(it.p.h, 30) * a.s * 0.6, w: 12 * a.s, type: 0 });
				break;
			case 'waveWall': {
				const h = num(it.p.h, 150) * a.s;
				out.push({ x: a.x + 4 * a.s * dir, y: a.y - h * 0.95, w: 30 * a.s * dir, type: 1 });
				out.push({ x: a.x + 2 * a.s * dir, y: a.y - h * 0.5, w: 10 * a.s * dir, type: 1 });
				break;
			}
			case 'ground':
				out.push({ x: a.x, y: a.y + 4, w: 420, type: 2 });
				break;
			case 'altar':
				out.push({ x: a.x, y: a.y - 22 * a.s, w: 22 * a.s, type: 0 });
				break;
			case 'rock':
				if (it.p.water) out.push({ x: a.x + num(it.p.w, 60) * 0.3 * a.s * dir, y: a.y - num(it.p.h, 45) * 0.38 * a.s, w: 12 * a.s * dir, type: 1 });
				break;
			case 'manna':
				out.push({ x: a.x, y: a.y, w: num(it.p.w, 300) * a.s, type: 4 });
				break;
			case 'calf':
				out.push({ x: a.x, y: a.y - 22 * a.s, w: 30 * a.s, type: 4 });
				break;
			case 'stars':
				out.push({ x: a.x, y: a.y - 40, w: num(it.p.w, 360) * a.s, type: 3 });
				break;
		}
	}
	return out.slice(0, 16);
}
