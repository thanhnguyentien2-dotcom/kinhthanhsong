import { prefersReducedMotion } from './journey.svelte.ts';

/** App tự chọn cấu hình nhẹ theo thiết bị; lớp hạt tự giảm tải khi khung hình chậm. */
export type Level = 'high' | 'low';

export const PRESET: Record<Level, { particles: number; boilFps: number; terrain: boolean; pitch: number; dpr: number }> = {
	high: { particles: 1500, boilFps: 8, terrain: false, pitch: 0, dpr: 1.5 },
	low: { particles: 0, boilFps: 0, terrain: false, pitch: 0, dpr: 1 }
};

function detect(): Level {
	if (typeof window === 'undefined') return 'high';
	if (prefersReducedMotion()) return 'low';
	const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
	if (nav.connection?.saveData) return 'low';
	const gl = document.createElement('canvas').getContext('webgl2');
	if (!gl) return 'low';
	const info = gl.getExtension('WEBGL_debug_renderer_info');
	const gpu = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : '';
	gl.getExtension('WEBGL_lose_context')?.loseContext();
	if (/swiftshader|llvmpipe|software|basic render/i.test(gpu)) return 'low';
	if ((nav.hardwareConcurrency ?? 4) < 4 || (nav.deviceMemory ?? 8) < 4) return 'low';
	return 'high';
}

export class Quality {
	level = $state<Level>('high');

	/** Gọi sau khi mount; không áp dụng lựa chọn đồ họa đã lưu từ phiên bản cũ. */
	init() {
		this.level = detect();
	}
	get preset() {
		return PRESET[this.level];
	}
}
