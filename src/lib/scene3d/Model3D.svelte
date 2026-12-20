<script lang="ts">
	import { t } from '#lib/app/i18n.svelte.ts';
	import { isDark, watchDark } from '#lib/app/theme.ts';
	import { onMount } from 'svelte';
	import type * as THREE from 'three';
	import type { Built } from './build.ts';
	import type { ModelId } from './anchors.ts';

	type Tag = { anchor: string; text: string; dx: number; dy: number };
	type View = { az: number; el: number; dist: number; target: [number, number, number] };

	/**
	 * Khung nhìn 3D (three.js, tải khi cần). Camera bay mượt giữa các bước; người đọc kéo để xoay,
	 * cuộn hoặc chụm hai ngón để phóng to. Nhãn bám theo điểm neo của mô hình. Chỉ vẽ khi có thay đổi
	 * hoặc có lửa cháy; tạm dừng khi tab bị ẩn hoặc khung ra khỏi màn hình.
	 * Nền là màu giấy của trang (sáng hoặc tối theo giao diện): mô hình như đặt trên một tờ giấy.
	 */
	// Nền và sương theo giao diện. Sương đi qua tone mapping nên phải sáng hơn nền một chút
	// để mặt đất ở xa tan vào đúng màu giấy.
	const BACKDROP = {
		light: { bg: 0xf7f0df, fog: 0xfbf3e0, near: 150, far: 320, sand: ['#b59c6e', '#bba577', '#ebe1ca'] },
		dark: { bg: 0x262018, fog: 0x2a231a, near: 130, far: 300, sand: ['#a98f62', '#917850', '#262018'] }
	} as const;
	let {
		model,
		view,
		hide = [],
		explode = 0,
		tags = [],
		dpr = 2,
		shadows = true,
		label = '',
		onfail
	}: {
		model: ModelId;
		view: View;
		hide?: string[];
		explode?: number;
		tags?: Tag[];
		dpr?: number;
		shadows?: boolean;
		label?: string;
		onfail?: () => void;
	} = $props();

	let host: HTMLDivElement;
	let canvas: HTMLCanvasElement;
	let ready = $state(false);
	let failed = $state(false);
	let moved = $state(false);
	let touched = $state(false);
	let tagEls = $state<HTMLElement[]>([]);
	let lineEls = $state<SVGLineElement[]>([]);
	let dotEls = $state<SVGCircleElement[]>([]);
	let caseEls = $state<SVGLineElement[]>([]);

	// Cầu nối giữa props (phản ứng) và engine (cập nhật mỗi khung hình, nằm ngoài $state).
	let api: {
		setView(v: View, instant?: boolean): void;
		setHide(h: string[]): void;
		setExplode(k: number): void;
		setModel(id: ModelId): void;
		reset(): void;
		touch(): void;
		nudge(dAz: number, dEl: number, zoom: number): void;
	} | null = null;

	$effect(() => {
		const v = view;
		api?.setView(v);
	});
	$effect(() => {
		const h = hide;
		api?.setHide(h);
	});
	$effect(() => {
		const k = explode;
		api?.setExplode(k);
	});
	$effect(() => {
		const id = model;
		void ready;
		api?.setModel(id);
	});
	$effect(() => {
		void tags;
		api?.touch();
	});

	onMount(() => {
		let disposed = false;
		let raf = 0;
		let cleanup = () => {};
		let setBackdrop = (_dark: boolean) => {};
		const unwatch = watchDark((d) => setBackdrop(d));

		(async () => {
			try {
				const [T, { RoomEnvironment }, { buildModel }] = await Promise.all([
					import('three'),
					import('three/addons/environments/RoomEnvironment.js'),
					import('./build.ts')
				]);
				if (disposed) return;

				const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
				const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
				renderer.setPixelRatio(Math.min(devicePixelRatio || 1, dpr));
				renderer.shadowMap.enabled = shadows;
				renderer.shadowMap.type = T.PCFShadowMap;
				renderer.toneMapping = T.ACESFilmicToneMapping;
				renderer.toneMappingExposure = 0.82;

				const scene = new T.Scene();
				const back = new T.Color();
				const fog = new T.Fog(0, 130, 300);
				scene.background = back;
				scene.fog = fog;
				// Nền cát của Đền Tạm (dựng trong build.ts) tan dần ra mép theo một màu cố định; thay bằng
				// ảnh nền tan vào đúng màu giấy đang dùng. Không tìm thấy nền cát thì giữ nguyên mô hình.
				let mode: 'light' | 'dark' = 'light';
				let sand: THREE.MeshStandardMaterial | null = null;
				const sandMaps: { light?: THREE.Texture; dark?: THREE.Texture } = {};
				const sandTexture = (m: 'light' | 'dark') => {
					const c = document.createElement('canvas');
					c.width = c.height = 512;
					const g = c.getContext('2d')!;
					const [a, b, edge] = BACKDROP[m].sand;
					const gr = g.createRadialGradient(256, 256, 20, 256, 256, 256);
					gr.addColorStop(0, a);
					gr.addColorStop(0.5, b);
					gr.addColorStop(0.94, edge);
					g.fillStyle = gr;
					g.fillRect(0, 0, 512, 512);
					// Hạt cát li ti, thưa dần ra mép để mép tan hẳn vào giấy.
					for (let i = 0; i < 5000; i++) {
						const r = Math.sqrt(Math.random()) * 200;
						const th = Math.random() * Math.PI * 2;
						g.fillStyle = `rgba(${Math.random() < 0.5 ? '255,240,210' : '90,70,40'},${Math.random() * 0.07})`;
						g.fillRect(256 + r * Math.cos(th), 256 + r * Math.sin(th), 2, 2);
					}
					const tex = new T.CanvasTexture(c);
					tex.colorSpace = T.SRGBColorSpace;
					return tex;
				};
				const applySand = () => {
					if (!sand) return;
					const tex = (sandMaps[mode] ??= sandTexture(mode));
					if (sand.map === tex) return;
					if (sand.map && sand.map !== sandMaps.light && sand.map !== sandMaps.dark) sand.map.dispose();
					sand.map = tex;
					sand.needsUpdate = true;
				};
				const findSand = (root: THREE.Object3D) => {
					sand = null;
					root.traverse((o) => {
						const m = o as THREE.Mesh;
						if (!m.isMesh || m.geometry.type !== 'CircleGeometry' || Array.isArray(m.material)) return;
						const mat = m.material as THREE.MeshStandardMaterial;
						if ((mat.map as THREE.CanvasTexture | null)?.isCanvasTexture) sand = mat;
					});
					applySand();
				};
				setBackdrop = (d) => {
					mode = d ? 'dark' : 'light';
					const b = BACKDROP[mode];
					back.setHex(b.bg);
					fog.color.setHex(b.fog);
					fog.near = b.near;
					fog.far = b.far;
					applySand();
					dirty = true;
				};
				const pmrem = new T.PMREMGenerator(renderer);
				scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
				scene.environmentIntensity = 0.85;
				pmrem.dispose();
				scene.add(new T.HemisphereLight(0xfff1d6, 0x6b5a3a, 0.4));
				const sun = new T.DirectionalLight(0xfff0d0, 2.1);
				sun.position.set(45, 80, 35);
				sun.castShadow = shadows;
				sun.shadow.mapSize.set(shadows ? 2048 : 512, shadows ? 2048 : 512);
				const sc = sun.shadow.camera;
				sc.left = -75;
				sc.right = 75;
				sc.top = 75;
				sc.bottom = -75;
				sc.near = 10;
				sc.far = 220;
				sun.shadow.bias = -0.0004;
				sun.shadow.normalBias = 0.05;
				scene.add(sun);
				const camera = new T.PerspectiveCamera(34, 1, 0.1, 700);

				let built: Built | null = null;
				let modelId: ModelId | null = null;
				const fadeCur: Record<string, number> = {};
				const fadeGoal: Record<string, number> = {};
				const baseOpacity = new WeakMap<THREE.Material, { o: number; t: boolean }>();
				let exCur = 0;
				let exGoal = explode;

				// Camera: cầu quanh điểm nhìn; bay mượt giữa các bước.
				const cam = { az: view.az, el: view.el, dist: view.dist, tx: view.target[0], ty: view.target[1], tz: view.target[2] };
				let from = { ...cam };
				let goal = { ...cam };
				let goalView = view;
				let tweenT = 1;
				const TWEEN = reduce ? 0.001 : 1.25;
				let settle = 0; // thời gian "thở" nhẹ của camera sau mỗi lần bay
				let dirty = true;
				setBackdrop(isDark());
				let flameAcc = 0;
				let visible = true;
				let last = performance.now();
				let time = 0;

				const rad = (d: number) => (d * Math.PI) / 180;
				const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
				const wrap = (a: number) => ((((a + 180) % 360) + 360) % 360) - 180;

				function setView(v: View, instant = false) {
					goalView = v;
					from = { ...cam };
					goal = { az: from.az + wrap(v.az - from.az), el: v.el, dist: v.dist, tx: v.target[0], ty: v.target[1], tz: v.target[2] };
					tweenT = instant ? 1 : 0;
					if (instant) Object.assign(cam, goal);
					settle = 0;
					moved = false;
					dirty = true;
				}

				function placeCamera() {
					const breath = reduce ? 0 : Math.max(0, 1 - settle / 5) * 1.8 * Math.sin(settle * 1.3);
					const az = rad(cam.az + breath);
					const el = rad(cam.el);
					camera.position.set(
						cam.tx + cam.dist * Math.cos(el) * Math.sin(az),
						cam.ty + cam.dist * Math.sin(el),
						cam.tz + cam.dist * Math.cos(el) * Math.cos(az)
					);
					camera.lookAt(cam.tx, cam.ty, cam.tz);
				}

				function applyFade(name: string, v: number) {
					for (const g of built?.groups[name] ?? [])
						g.traverse((o) => {
							const m = o as THREE.Mesh;
							if (!m.isMesh) return;
							for (const mat of Array.isArray(m.material) ? m.material : [m.material]) {
								let b = baseOpacity.get(mat);
								if (!b) baseOpacity.set(mat, (b = { o: mat.opacity, t: mat.transparent }));
								mat.opacity = b.o * v;
								mat.transparent = b.t || v < 1;
								mat.depthWrite = v >= 0.98;
							}
							m.visible = v > 0.01;
							m.castShadow = v > 0.6;
						});
				}
				/** Nhóm có thể mờ dần cần vật liệu riêng, để không làm mờ lây sang các phần dùng chung vật liệu. */
				function cloneMaterials(obj: THREE.Object3D) {
					obj.traverse((o) => {
						const m = o as THREE.Mesh;
						if (!m.isMesh) return;
						m.material = Array.isArray(m.material) ? m.material.map((x) => x.clone()) : m.material.clone();
					});
				}
				function disposeObject(root: THREE.Object3D) {
					root.traverse((o) => {
						const m = o as THREE.Mesh;
						if (!m.isMesh) return;
						m.geometry.dispose();
						for (const mat of Array.isArray(m.material) ? m.material : [m.material]) {
							(mat as THREE.MeshStandardMaterial).map?.dispose();
							mat.dispose();
						}
					});
				}

				function setHide(h: string[]) {
					if (!built) return;
					for (const name of Object.keys(built.groups)) fadeGoal[name] = h.includes(name) ? 0 : 1;
					dirty = true;
				}
				function setModel(id: ModelId) {
					if (id === modelId) return;
					if (built) {
						scene.remove(built.root);
						disposeObject(built.root);
					}
					built = buildModel(T, id);
					modelId = id;
					findSand(built.root);
					scene.add(built.root);
					for (const name of Object.keys(built.groups)) {
						for (const g of built.groups[name]) cloneMaterials(g);
						fadeGoal[name] = fadeCur[name] = 1;
					}
					setHide(hide);
					for (const name of Object.keys(built.groups)) {
						fadeCur[name] = fadeGoal[name];
						applyFade(name, fadeCur[name]);
					}
					exCur = exGoal = explode;
					built.explode?.(exCur);
					dirty = true;
				}

				// Kích thước khung.
				let W = 1;
				let H = 1;
				const resize = () => {
					const r = host.getBoundingClientRect();
					W = Math.max(1, r.width);
					H = Math.max(1, r.height);
					renderer.setSize(W, H, false);
					camera.aspect = W / H;
					camera.updateProjectionMatrix();
					dirty = true;
				};
				const ro = new ResizeObserver(resize);
				ro.observe(host);
				resize();
				const io = new IntersectionObserver(
					([e]) => {
						visible = e.isIntersecting;
						if (visible) dirty = true;
					},
					{ threshold: 0.01 }
				);
				io.observe(host);

				// Nhãn bám điểm neo.
				const v3 = new T.Vector3();
				function updateTags() {
					if (!built) return;
					tags.forEach((t, i) => {
						const el = tagEls[i];
						const line = lineEls[i];
						const dot = dotEls[i];
						if (!el || !line || !dot) return;
						const obj = built!.anchors[t.anchor];
						if (!obj) {
							el.style.opacity = line.style.opacity = dot.style.opacity = '0';
							if (caseEls[i]) caseEls[i].style.opacity = '0';
							return;
						}
						obj.getWorldPosition(v3);
						v3.project(camera);
						const hidden = v3.z > 1 || v3.z < -1 ? '0' : '';
						const x = (v3.x * 0.5 + 0.5) * W;
						const y = (-v3.y * 0.5 + 0.5) * H;
						const pw = el.offsetWidth || 90;
						const ph = el.offsetHeight || 22;
						const px = Math.min(Math.max(x + t.dx, pw / 2 + 6), W - pw / 2 - 6);
						const py = Math.min(Math.max(y + t.dy, ph / 2 + 6), H - ph / 2 - 6);
						el.style.transform = `translate(${px}px, ${py}px) translate(-50%, -50%)`;
						for (const l of [line, caseEls[i]]) {
							if (!l) continue;
							l.setAttribute('x1', String(x));
							l.setAttribute('y1', String(y));
							l.setAttribute('x2', String(px));
							l.setAttribute('y2', String(py));
						}
						dot.setAttribute('cx', String(x));
						dot.setAttribute('cy', String(y));
						el.style.opacity = line.style.opacity = dot.style.opacity = hidden;
						if (caseEls[i]) caseEls[i].style.opacity = hidden;
					});
				}

				// Điều khiển: kéo xoay, cuộn hoặc chụm để phóng, phím mũi tên.
				const pts = new Map<number, { x: number; y: number }>();
				let pinch = 0;
				const clampEl = (e: number) => Math.min(86, Math.max(4, e));
				const clampDist = (d: number) => Math.min(goal.dist * 2.4, Math.max(goal.dist * 0.3, d));
				function interact() {
					tweenT = 1;
					settle = 99;
					moved = true;
					touched = true;
					dirty = true;
				}
				const onDown = (e: PointerEvent) => {
					canvas.setPointerCapture(e.pointerId);
					pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
					pinch = 0;
				};
				const onMove = (e: PointerEvent) => {
					const p = pts.get(e.pointerId);
					if (!p) return;
					const dx = e.clientX - p.x;
					const dy = e.clientY - p.y;
					p.x = e.clientX;
					p.y = e.clientY;
					if (pts.size === 1) {
						cam.az -= dx * 0.4;
						cam.el = clampEl(cam.el + dy * 0.3);
					} else if (pts.size === 2) {
						const [a, b] = [...pts.values()];
						const d = Math.hypot(a.x - b.x, a.y - b.y);
						if (pinch) cam.dist = clampDist((cam.dist * pinch) / d);
						pinch = d;
					}
					interact();
				};
				const onUp = (e: PointerEvent) => {
					pts.delete(e.pointerId);
					pinch = 0;
				};
				const onWheel = (e: WheelEvent) => {
					e.preventDefault();
					cam.dist = clampDist(cam.dist * Math.exp(e.deltaY * 0.0012));
					interact();
				};
				/** Nút điều khiển hiện trên khung (cho bàn phím, trình đọc màn hình và người không quen kéo thả). */
				function nudge(dAz: number, dEl: number, zoom: number) {
					cam.az += dAz;
					cam.el = clampEl(cam.el + dEl);
					cam.dist = clampDist(cam.dist * zoom);
					interact();
				}
				canvas.addEventListener('pointerdown', onDown);
				canvas.addEventListener('pointermove', onMove);
				canvas.addEventListener('pointerup', onUp);
				canvas.addEventListener('pointercancel', onUp);
				canvas.addEventListener('wheel', onWheel, { passive: false });
				const onLost = (e: Event) => {
					e.preventDefault();
					failed = true;
					onfail?.();
				};
				canvas.addEventListener('webglcontextlost', onLost);

				// Toàn bộ cập nhật 3D và nhãn giới hạn ở 30 khung/giây.
				const frame = (now: number) => {
					raf = requestAnimationFrame(frame);
					if (document.hidden || !visible) {
						last = now;
						return;
					}
					if (now - last < 1000 / 30) return;
					const dt = Math.min((now - last) / 1000, 0.1);
					last = now;
					time += dt;
					let active = dirty;

					if (tweenT < 1) {
						tweenT = Math.min(1, tweenT + dt / TWEEN);
						const k = ease(tweenT);
						cam.az = from.az + (goal.az - from.az) * k;
						cam.el = from.el + (goal.el - from.el) * k;
						cam.dist = from.dist + (goal.dist - from.dist) * k;
						cam.tx = from.tx + (goal.tx - from.tx) * k;
						cam.ty = from.ty + (goal.ty - from.ty) * k;
						cam.tz = from.tz + (goal.tz - from.tz) * k;
						active = true;
					}
					if (settle < 5) {
						settle += dt;
						if (!reduce) active = true;
					}
					if (built) {
						for (const name of Object.keys(fadeGoal)) {
							const d = fadeGoal[name] - fadeCur[name];
							if (Math.abs(d) > 0.002) {
								fadeCur[name] += Math.sign(d) * Math.min(Math.abs(d), dt * 2.4);
								applyFade(name, fadeCur[name]);
								active = true;
							}
						}
						const de = exGoal - exCur;
						if (Math.abs(de) > 0.002) {
							exCur += Math.sign(de) * Math.min(Math.abs(de), dt * 1.6);
							built.explode?.(exCur);
							active = true;
						}
						if (built.animated && !reduce) {
							flameAcc += dt;
							if (flameAcc > 1 / 30) {
								flameAcc = 0;
								built.tick?.(time);
								active = true;
							}
						}
					}
					if (!active) return;
					dirty = false;
					placeCamera();
					renderer.render(scene, camera);
					updateTags();
				};

				api = {
					setView,
					setHide,
					setExplode: (k) => {
						exGoal = k;
						dirty = true;
					},
					setModel,
					reset: () => setView(goalView),
					touch: () => (dirty = true),
					nudge
				};
				setModel(model);
				setView(view, true);
				ready = true;
				raf = requestAnimationFrame(frame);

				cleanup = () => {
					cancelAnimationFrame(raf);
					ro.disconnect();
					io.disconnect();
					canvas.removeEventListener('pointerdown', onDown);
					canvas.removeEventListener('pointermove', onMove);
					canvas.removeEventListener('pointerup', onUp);
					canvas.removeEventListener('pointercancel', onUp);
					canvas.removeEventListener('wheel', onWheel);
					canvas.removeEventListener('webglcontextlost', onLost);
					if (built) disposeObject(built.root);
					sandMaps.light?.dispose();
					sandMaps.dark?.dispose();
					scene.environment?.dispose();
					renderer.dispose();
					renderer.forceContextLoss();
				};
			} catch (e) {
				console.error('Không dựng được khung 3D:', e);
				failed = true;
				onfail?.();
			}
		})();

		return () => {
			disposed = true;
			unwatch();
			api = null;
			cleanup();
		};
	});
</script>

<div class="host" bind:this={host} role="group" aria-label={label || t('model3d')}>
	<canvas bind:this={canvas} class:ready aria-hidden="true"></canvas>

	<svg class="lines" aria-hidden="true">
		{#each tags as _, i (i)}
			<line class="case" bind:this={caseEls[i]} />
			<line bind:this={lineEls[i]} />
			<circle bind:this={dotEls[i]} r="3.2" />
		{/each}
	</svg>
	{#each tags as t, i (i)}
		<div class="tag" bind:this={tagEls[i]} style:--d="{0.6 + i * 0.12}s">{t.text}</div>
	{/each}

	{#if !ready && !failed}<p class="msg">{t('modelLoading')}</p>{/if}
	{#if failed}<p class="msg">{t('modelFailed')}</p>{/if}
	{#if ready && !touched}<p class="hint" aria-hidden="true">{t('modelHint')}</p>{/if}
	<div class="pad" role="group" aria-label={t('viewControls')}>
		<button onclick={() => api?.nudge(-12, 0, 1)} aria-label={t('rotateLeft')}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 6.5l-5.5 5.5 5.5 5.5" /></svg></button>
		<button onclick={() => api?.nudge(12, 0, 1)} aria-label={t('rotateRight')}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 6.5l5.5 5.5-5.5 5.5" /></svg></button>
		<button onclick={() => api?.nudge(0, 8, 1)} aria-label={t('lookHigher')}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 14.5l5.5-5.5 5.5 5.5" /></svg></button>
		<button onclick={() => api?.nudge(0, -8, 1)} aria-label={t('lookLower')}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 9.5l5.5 5.5 5.5-5.5" /></svg></button>
		<button class="zoom gap" onclick={() => api?.nudge(0, 0, 0.85)} aria-label={t('zoomIn')}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.5 12h13M12 5.5v13" /></svg></button>
		<button class="zoom" onclick={() => api?.nudge(0, 0, 1.18)} aria-label={t('zoomOut')}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.5 12h13" /></svg></button>
	</div>
	{#if moved}
		<button class="reset" onclick={() => api?.reset()}>{t('resetView')}</button>
	{/if}
</div>

<style>
	.host {
		position: absolute;
		inset: 0;
		container-type: size;
		overflow: hidden;
		background: var(--paper);
	}
	canvas {
		display: block;
		width: 100%;
		height: 100%;
		touch-action: none;
		cursor: grab;
		opacity: 0;
		transition: opacity 0.5s var(--ease, ease-out);
	}
	canvas.ready {
		opacity: 1;
	}
	canvas:active {
		cursor: grabbing;
	}

	/* ---- Nhãn bám mô hình: mảnh giấy nhỏ, đường dẫn mảnh có viền giấy, chấm son ---- */
	.lines {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		pointer-events: none;
	}
	.lines line {
		stroke: var(--text);
		stroke-width: 1;
	}
	.lines line.case {
		stroke: var(--surface);
		stroke-width: 3;
		stroke-opacity: 0.7;
		stroke-linecap: round;
	}
	.lines circle {
		fill: var(--rubric);
		stroke: var(--surface);
		stroke-width: 1.5;
	}
	.tag {
		position: absolute;
		left: 0;
		top: 0;
		max-width: 46cqw;
		padding: 0.22em 0.6em 0.28em;
		border: 1px solid var(--text);
		border-radius: 2px;
		background: var(--surface);
		color: var(--text);
		font: 600 clamp(11px, 2.4cqw, 15px) / 1.3 var(--font-serif);
		text-align: center;
		pointer-events: none;
		white-space: pre-line;
		animation: pop 0.4s var(--ease, ease-out) backwards;
		animation-delay: var(--d);
	}
	@keyframes pop {
		from {
			opacity: 0;
		}
	}

	.msg,
	.hint {
		position: absolute;
		left: 50%;
		margin: 0;
		transform: translateX(-50%);
		font: italic 400 0.8125rem/1.3 var(--font-serif);
		color: var(--text-2);
		pointer-events: none;
	}
	.msg {
		top: 50%;
		transform: translate(-50%, -50%);
		font-size: 0.9375rem;
	}
	/* Lời nhắc cách xoay: một dòng chữ nghiêng trên giấy, tự mờ đi. */
	.hint {
		top: 0.625rem;
		padding: 0.25em 0.7em;
		border-radius: 2px;
		background: color-mix(in srgb, var(--surface) 88%, transparent);
		white-space: nowrap;
		animation: fade 6s ease-out forwards;
	}
	@keyframes fade {
		0%,
		70% {
			opacity: 1;
		}
		100% {
			opacity: 0;
		}
	}

	/* ---- Nút điều khiển góc nhìn: một dải nút kẻ mảnh, cùng kiểu với nút phóng to của bản đồ ---- */
	.pad {
		position: absolute;
		right: 0.625rem;
		bottom: 0.625rem;
		display: flex;
		border: 1px solid var(--border-strong);
		border-radius: 3px;
		background: var(--surface);
		overflow: hidden;
	}
	.pad button {
		display: grid;
		place-items: center;
		width: 36px;
		height: 36px;
		padding: 0;
		border: 0;
		border-left: 1px solid var(--border);
		background: transparent;
		color: var(--text);
		cursor: pointer;
		transition:
			background-color 0.15s var(--ease),
			color 0.15s var(--ease);
	}
	.pad button:first-child {
		border-left: 0;
	}
	/* Hai nút phóng tách khỏi bốn nút xoay bằng một nét đậm hơn. */
	.pad button.gap {
		border-left-color: var(--border-strong);
	}
	.pad svg {
		width: 18px;
		height: 18px;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.6;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.pad button:hover {
		background: var(--text);
		color: var(--surface);
	}
	.pad button:focus-visible,
	.reset:focus-visible {
		outline: 2px solid var(--text);
		outline-offset: -3px;
	}
	.reset {
		position: absolute;
		top: 0.625rem;
		right: 0.625rem;
		min-height: 36px;
		padding: 0 0.75rem;
		border: 1px solid var(--border-strong);
		border-radius: 3px;
		background: var(--surface);
		color: var(--text);
		font: 600 0.75rem/1 var(--font-ui);
		letter-spacing: 0.02em;
		cursor: pointer;
		transition: border-color 0.15s var(--ease);
	}
	.reset::after {
		content: '';
		position: absolute;
		inset: -4px 0;
	}
	.reset:hover {
		border-color: var(--text);
	}
	@media (pointer: coarse) {
		.pad button {
			width: 44px;
			height: 44px;
		}
	}
	/*
	 * Khung hẹp (điện thoại): chỉ để hai nút phóng to/thu nhỏ cho khỏi che mô hình, vì kéo ngón tay đã xoay được.
	 * Bốn nút xoay vẫn nằm trong thứ tự Tab; khi bàn phím hoặc trình đọc màn hình đi vào thì cả dải hiện ra.
	 */
	@container (max-width: 420px) {
		.pad:not(:focus-within) button:not(.zoom) {
			position: absolute;
			width: 1px;
			height: 1px;
			border: 0;
			overflow: hidden;
			clip-path: inset(50%);
		}
		.pad:not(:focus-within) button.gap {
			border-left: 0;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.tag,
		.hint,
		canvas {
			animation: none;
			transition: none;
		}
	}
</style>
