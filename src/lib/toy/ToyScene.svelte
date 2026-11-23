<script lang="ts">
	import { onMount } from 'svelte';
	import type { Scene } from '#lib/content/schema.ts';
	import Sketch from '#lib/scene/Sketch.svelte';

	let { scene, id, t = 1, motion = true, dpr = 1.5, shadows = true }: {
		scene: Scene; id: string; t?: number; motion?: boolean; dpr?: number; shadows?: boolean;
	} = $props();
	let host: HTMLDivElement;
	let canvas: HTMLCanvasElement;
	let ready = $state(false);
	let failed = $state(false);
	let draw: (() => void) | undefined;
	$effect(() => { void t; void motion; draw?.(); });

	onMount(() => {
		let disposed = false;
		let cleanup = () => {};
		(async () => {
			try {
				const [T, { RoomEnvironment }, { SVGLoader }, { buildToyScene }] = await Promise.all([
					import('three'), import('three/addons/environments/RoomEnvironment.js'),
					import('three/addons/loaders/SVGLoader.js'), import('./build3d.ts')
				]);
				if (disposed) return;
				const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
				let raf = 0;
				let environment: import('three').WebGLRenderTarget | undefined;
				let room: InstanceType<typeof RoomEnvironment> | undefined;
				let pmrem: InstanceType<typeof T.PMREMGenerator> | undefined;
				let built: ReturnType<typeof buildToyScene> | undefined;
				let resize: ResizeObserver | undefined;
				let observer: IntersectionObserver | undefined;
				cleanup = () => {
					cancelAnimationFrame(raf); resize?.disconnect(); observer?.disconnect();
					document.removeEventListener('visibilitychange', wake);
					canvas.removeEventListener('webglcontextlost', lost);
					built?.dispose(); environment?.dispose(); room?.dispose(); pmrem?.dispose(); renderer.dispose(); draw = undefined;
				};
				renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, dpr));
				renderer.shadowMap.enabled = shadows;
				renderer.shadowMap.type = T.PCFShadowMap;
				renderer.toneMapping = T.ACESFilmicToneMapping;
				renderer.toneMappingExposure = 1.15;
				const world = new T.Scene();
				const night = scene.time === 'night';
				pmrem = new T.PMREMGenerator(renderer); room = new RoomEnvironment();
				environment = pmrem.fromScene(room, .05); world.environment = environment.texture;
				world.environmentIntensity = .65;
				world.add(new T.HemisphereLight(night ? '#bfcaff' : '#fff5df', '#ad8bc4', 2));
				const light = new T.DirectionalLight(night ? '#d3deff' : '#fff0d1', 3.5);
				light.position.set(-8, 16, 12); light.castShadow = shadows;
				light.shadow.mapSize.set(1024, 1024); light.shadow.camera.left = -17; light.shadow.camera.right = 17;
				light.shadow.camera.top = 17; light.shadow.camera.bottom = -17; light.shadow.camera.far = 60;
				light.shadow.normalBias = .035; light.shadow.bias = -.0001; light.shadow.radius = 3;
				world.add(light);
				const fill = new T.DirectionalLight('#cceaff', 1.3); fill.position.set(10,8,-5); world.add(fill);
				const camera = new T.OrthographicCamera(-10,10,8,-8,.1,100);
				camera.position.set(0,10,25); camera.lookAt(0,4,0);
				built = buildToyScene(T, SVGLoader, scene, id); world.add(built.root);
				let visible = true;
				let last = 0;
				const start = performance.now();
				const reduce = matchMedia('(prefers-reduced-motion: reduce)');
				const render = () => {
					if (disposed || failed || !visible || document.hidden) return;
					built?.update((performance.now() - start) / 1000, t, motion && !reduce.matches);
					renderer.render(world,camera);
				};
				const loop = (now: number) => {
					raf = 0;
					if (disposed || failed || !visible || document.hidden) return;
					if (now - last > 1000/30) { render(); last = now; }
					if (motion && !reduce.matches) raf = requestAnimationFrame(loop);
				};
				function wake() { render(); if (!raf && motion && !reduce.matches && visible && !document.hidden && !failed) raf = requestAnimationFrame(loop); }
				function lost(event: Event) { event.preventDefault(); failed = true; ready = false; cancelAnimationFrame(raf); }
				draw = wake;
				resize = new ResizeObserver(() => {
					const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return;
					renderer.setSize(w,h,false);
					const aspect = w/h; const halfH = Math.max(7.5,10/aspect);
					camera.left = -halfH*aspect; camera.right = halfH*aspect; camera.top = halfH; camera.bottom = -halfH; camera.updateProjectionMatrix(); wake();
				}); resize.observe(host);
				observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible) wake(); }); observer.observe(host);
				document.addEventListener('visibilitychange',wake); canvas.addEventListener('webglcontextlost',lost);
				ready = true; wake();
			} catch { cleanup(); failed = true; ready = false; }
		})();
		return () => { disposed = true; cleanup(); };
	});
</script>

<div class="toy-scene" class:night={scene.time === 'night'} bind:this={host}>
	{#if !ready || failed}<Sketch {scene} {id} {t} boilFps={motion ? 8 : 0} />{/if}
	<canvas bind:this={canvas} class:ready aria-label={scene.alt}></canvas>
</div>

<style>
	.toy-scene { position:absolute; inset:0; overflow:hidden; background:linear-gradient(#8fd7ff 0%,#c9eeff 55%,#f6dfa8 100%); }
	.toy-scene.night { background:linear-gradient(#17113e 0%,#3c3981 58%,#a298c4 100%); }
	canvas { position:absolute; inset:0; width:100%; height:100%; opacity:0; transition:opacity .35s; }
	canvas.ready { opacity:1; }
	@media(prefers-reduced-motion:reduce) { canvas { transition:none; } }
</style>
