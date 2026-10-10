<script lang="ts">
	import { onMount } from 'svelte';
	import { VIEW } from './motion.ts';
	import type { Emitter } from './emitters.ts';

	/**
	 * Lớp hạt WebGL2 phủ trên tranh phác: tàn lửa, bọt nước, bụi cát, lấp lánh.
	 * Toàn bộ chuyển động tính trong vertex shader từ gl_VertexID và thời gian, CPU chỉ gửi vài
	 * uniform mỗi khung, nên số hạt chỉ bị giới hạn bởi GPU. Khung hình chậm thì tự giảm số hạt.
	 */
	let { emitters, max, dpr = 2 }: { emitters: Emitter[]; max: number; dpr?: number } = $props();

	let canvas: HTMLCanvasElement;

	const VS = `#version 300 es
precision highp float;
uniform float u_time;
uniform vec2 u_res;
uniform vec3 u_view;
uniform float u_px;
uniform int u_n;
uniform vec4 u_em[16];
out vec4 v_col;
out float v_glow;
float h(float n) { return fract(sin(n) * 43758.5453123); }
void main() {
	int id = gl_VertexID;
	vec4 e = u_em[id % max(u_n, 1)];
	float fi = float(id);
	float r1 = h(fi * 1.13 + 0.1), r2 = h(fi * 2.71 + 0.3), r3 = h(fi * 0.37 + 0.7), r4 = h(fi * 5.1 + 0.9);
	int type = int(e.w + 0.5);
	vec2 p; float size; vec3 col; float alpha; v_glow = 0.0;
	if (type == 0) {
		float life = 2.0 + r3 * 2.0;
		float a = fract(u_time / life + r1);
		float sway = sin(u_time * 1.7 + r4 * 20.0) * 7.0 * a + sin(u_time * 0.6 + r1 * 9.0) * 4.0 * a;
		p = vec2(e.x + (r2 - 0.5) * e.z * (1.0 - a * 0.5) + sway, e.y - a * (60.0 + r4 * 110.0));
		size = (1.0 + r4 * 2.6) * (1.0 - a * 0.8);
		col = mix(vec3(1.0, 0.93, 0.6), vec3(0.95, 0.32, 0.06), a);
		alpha = (1.0 - a) * smoothstep(0.0, 0.08, a) * (0.6 + 0.4 * sin(u_time * 18.0 + r3 * 40.0));
		v_glow = 1.0;
	} else if (type == 1) {
		float life = 1.2 + r3 * 1.2;
		float a = fract(u_time / life + r1);
		vec2 v = vec2((0.2 + r2) * 45.0 * sign(e.z), -25.0 - r4 * 45.0);
		p = vec2(e.x + (r3 - 0.5) * abs(e.z), e.y) + v * a + vec2(0.0, 75.0 * a * a);
		size = 0.6 + r4 * 1.8;
		col = vec3(0.88, 0.96, 1.0);
		alpha = 0.85 * (1.0 - a);
	} else if (type == 2) {
		float life = 7.0 + r3 * 7.0;
		float a = fract(u_time / life + r1);
		p = vec2(e.x + (r2 - 0.5) * e.z + a * 70.0 - 35.0, e.y - r4 * r4 * 50.0 + sin(u_time * 0.9 + r3 * 10.0) * 4.0);
		size = 0.6 + r4 * 1.4;
		col = vec3(0.72, 0.56, 0.34);
		// Mờ dần ở mép vùng để không lộ khung chữ nhật.
		alpha = 0.4 * sin(a * 3.14159) * (1.0 - pow(abs(r2 - 0.5) * 2.0, 3.0)) * (1.0 - r4);
	} else if (type == 4) {
		float life = 1.6 + r3 * 2.4;
		float a = fract(u_time / life + r1);
		p = vec2(e.x + (r2 - 0.5) * e.z, e.y + (r4 - 0.5) * 24.0);
		size = r1 < 0.25 ? 0.5 + r3 * 1.2 : 0.0;
		col = vec3(1.0, 0.97, 0.8);
		alpha = pow(sin(a * 3.14159), 8.0);
		v_glow = 1.0;
	} else {
		float life = 2.5 + r3 * 3.5;
		float a = fract(u_time / life + r1);
		// Chỉ một phần nhỏ hạt làm sao lấp lánh; phủ rộng lên cả phần trời trên khung.
		p = vec2(e.x + (r2 - 0.5) * abs(e.z) * 1.6, e.y + 40.0 - r4 * abs(e.z) * 0.7);
		size = r1 < 0.12 ? 0.6 + r3 * 1.6 : 0.0;
		col = vec3(1.0, 0.95, 0.75);
		alpha = pow(sin(a * 3.14159), 6.0) * (1.0 - pow(abs(r2 - 0.5) * 2.0, 4.0));
		v_glow = 1.0;
	}
	vec2 px = p * u_view.x + u_view.yz;
	gl_Position = vec4(px / u_res * 2.0 - 1.0, 0.0, 1.0);
	gl_Position.y = -gl_Position.y;
	gl_PointSize = size * u_view.x * u_px * (1.0 + v_glow * 1.6);
	v_col = vec4(col * alpha, alpha);
}`;

	const FS = `#version 300 es
precision mediump float;
in vec4 v_col;
in float v_glow;
out vec4 o;
void main() {
	float d = length(gl_PointCoord - 0.5) * 2.0;
	float core = smoothstep(1.0, 0.0, d);
	float k = mix(core, core * core * 0.9 + smoothstep(0.35, 0.0, d), v_glow);
	o = v_col * k;
}`;

	onMount(() => {
		const gl = canvas.getContext('webgl2', { premultipliedAlpha: true, antialias: false, powerPreference: 'high-performance' });
		if (!gl) return;
		const sh = (type: number, src: string) => {
			const s = gl.createShader(type)!;
			gl.shaderSource(s, src);
			gl.compileShader(s);
			if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s));
			return s;
		};
		const prog = gl.createProgram()!;
		gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS));
		gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
		gl.linkProgram(prog);
		gl.useProgram(prog);
		gl.bindVertexArray(gl.createVertexArray());
		gl.enable(gl.BLEND);
		gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
		const U = (n: string) => gl.getUniformLocation(prog, n);
		const uTime = U('u_time'), uRes = U('u_res'), uView = U('u_view'), uPx = U('u_px'), uN = U('u_n'), uEm = U('u_em');

		let count = max;
		let raf = 0;
		let last = performance.now();
		let slow = 0;
		let fast = 0;
		let lastDraw = 0;
		const em = new Float32Array(64);
		const t0 = performance.now();
		let cw = 0, ch = 0, ratio = 1;
		const resize = () => {
			ratio = Math.min(devicePixelRatio || 1, dpr);
			cw = canvas.clientWidth;
			ch = canvas.clientHeight;
			canvas.width = Math.max(1, Math.round(cw * ratio));
			canvas.height = Math.max(1, Math.round(ch * ratio));
			gl.viewport(0, 0, canvas.width, canvas.height);
		};
		const ro = new ResizeObserver(resize);
		ro.observe(canvas);
		window.addEventListener('resize', resize);
		resize();

		const frame = (now: number) => {
			raf = requestAnimationFrame(frame);
			if (document.hidden || !cw || !ch) { last = now; return; }
			// Tự cân tải dựa trên nhịp RAF, độc lập với giới hạn tốc độ vẽ.
			const dt = now - last;
			last = now;
			// Tự cân tải: chậm hơn ~50 khung/giây kéo dài thì giảm hạt, dư sức thì tăng lại.
			if (dt > 21) slow += dt;
			else slow = Math.max(slow - dt, 0);
			if (dt < 13) fast += dt;
			else fast = 0;
			if (slow > 1200) (count = Math.max(Math.floor(count * 0.6), 200)), (slow = 0);
			if (fast > 3000 && count < max) (count = Math.min(Math.ceil(count * 1.25), max)), (fast = 0);

			if (now - lastDraw < 1000 / 30) return;
			lastDraw = now;

			gl.clearColor(0, 0, 0, 0);
			gl.clear(gl.COLOR_BUFFER_BIT);
			if (!emitters.length || !count) return;

			// Khớp với preserveAspectRatio="xMidYMax meet" của tranh SVG.
			const scale = Math.min(cw / VIEW.w, ch / VIEW.h);
			em.fill(0);
			const n = Math.min(emitters.length, 16);
			for (let i = 0; i < n; i++) {
				const e = emitters[i];
				em[i * 4] = e.x;
				em[i * 4 + 1] = e.y;
				em[i * 4 + 2] = e.w;
				em[i * 4 + 3] = e.type;
			}
			gl.uniform1f(uTime, (now - t0) / 1000);
			gl.uniform2f(uRes, cw, ch);
			gl.uniform3f(uView, scale, (cw - VIEW.w * scale) / 2, ch - VIEW.h * scale);
			gl.uniform1f(uPx, ratio);
			gl.uniform1i(uN, n);
			gl.uniform4fv(uEm, em);
			gl.drawArrays(gl.POINTS, 0, count);
		};
		raf = requestAnimationFrame(frame);
		return () => {
			cancelAnimationFrame(raf);
			ro.disconnect();
			window.removeEventListener('resize', resize);
			gl.getExtension('WEBGL_lose_context')?.loseContext();
		};
	});
</script>

<canvas bind:this={canvas} aria-hidden="true"></canvas>

<style>
	canvas {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		pointer-events: none;
	}
</style>
