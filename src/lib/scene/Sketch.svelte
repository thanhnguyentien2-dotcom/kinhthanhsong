<script lang="ts">
	
	import type { Scene } from '#lib/content/schema.ts';
	import { Paint } from '#lib/toy/paint.ts';
	import { toyShape } from '#lib/toy/prims.ts';
	import { VIEW, place, restOf, hash } from './motion.ts';

	let {
		scene,
		id,
		t = 1,
		boilFps = 8
	}: {
		scene: Scene;
		id: string;
		/** Tiến độ đoạn đường của sự kiện (journey.legT). */
		t?: number;
		/** Giữ tương thích với cấu hình đồ họa: 0 = tắt chuyển động cảnh. */
		boilFps?: number;
	} = $props();

	const uid = $props.id();
	// Build geometry and definitions together; journey updates only change placement.
	const drawing = $derived.by(() => {
		const paint = new Paint(uid);
		const shapes = scene.items.map((it, i) => toyShape(it.k, paint, it.p, hash(id) + i * 977));
		return { shapes, defs: paint.defs() };
	});
	const rest = $derived(restOf(t));
	const night = $derived(scene.time === 'night');

</script>

<svg class="sketch" class:night class:still={boilFps === 0} viewBox="0 0 {VIEW.w} {VIEW.h}" preserveAspectRatio="xMidYMax meet" role="img" aria-label={scene.alt}>
	{@html drawing.defs}
	<defs>
		<linearGradient id="{uid}-sky" x1="0" y1="0" x2="0" y2="1">
			{#if night}
				<stop offset="0" stop-color="#16213a" stop-opacity="0.92" />
				<stop offset="0.8" stop-color="#2f3f60" stop-opacity="0.45" />
			{:else}
				<stop offset="0" stop-color="#a9cde6" stop-opacity="0.55" />
				<stop offset="0.75" stop-color="#a9cde6" stop-opacity="0" />
			{/if}
		</linearGradient>
	</defs>
	<rect x="-800" y="-600" width="2000" height="1000" fill="url(#{uid}-sky)" />
	<g>
		{#each scene.items as it, i (i)}
			{@const at = place(it, rest)}
			{@const shape = drawing.shapes[i]}
			<g transform="translate({at.x} {at.y}) rotate({at.r}) scale({it.flip ? -at.s : at.s} {at.s})" opacity={at.o}>
				<g
					class="item {it.loop ? `loop-${it.loop}` : ''}"
					style:--d="{it.d ?? i * 0.18}s"
				>
					{@html shape}
				</g>
			</g>
		{/each}
	</g>
</svg>

<style>
	.sketch {
		position: absolute;
		inset: 0;
		width: var(--scene-width, 100%);
		height: var(--scene-height, 100%);
		display: block;
	}
	.item {
		transform-box: fill-box;
		transform-origin: 50% 100%;
	}
	.loop-flicker {
		animation: flicker 0.9s ease-in-out infinite;
	}
	.loop-sway {
		animation: sway 4s ease-in-out infinite alternate;
	}
	.loop-drift {
		transform-origin: 50% 50%;
		animation: drift 9s ease-in-out infinite alternate;
	}
	.loop-bob {
		animation: bob 1.3s ease-in-out infinite alternate;
	}
	.loop-pulse {
		transform-origin: 50% 50%;
		animation: pulse 3s ease-in-out infinite alternate;
	}
	.loop-flash {
		animation: flash 3.4s linear infinite;
		animation-delay: var(--d);
	}
	.loop-fall {
		animation: fall 1.1s linear infinite;
		animation-delay: var(--d);
	}
	.loop-hop {
		animation: hop 1.6s ease-out infinite;
		animation-delay: var(--d);
	}
	.loop-buzz {
		transform-origin: 50% 50%;
		animation: buzz 0.5s steps(2) infinite;
		animation-delay: var(--d);
	}
	@keyframes buzz {
		0% {
			transform: translate(0, 0);
		}
		25% {
			transform: translate(1.5px, -1px);
		}
		50% {
			transform: translate(-1px, 1.5px);
		}
		75% {
			transform: translate(-1.5px, -0.5px);
		}
	}
	@keyframes fall {
		from {
			transform: translateY(-14px);
			opacity: 0;
		}
		25%,
		75% {
			opacity: 1;
		}
		to {
			transform: translateY(14px);
			opacity: 0;
		}
	}
	@keyframes hop {
		0%,
		60%,
		100% {
			transform: translateY(0);
		}
		75% {
			transform: translateY(-7px);
		}
	}
	@keyframes flicker {
		0%,
		100% {
			transform: scale(1, 1);
		}
		30% {
			transform: scale(1.05, 0.95);
		}
		65% {
			transform: scale(0.96, 1.06);
		}
	}
	@keyframes sway {
		from {
			transform: rotate(-2deg);
		}
		to {
			transform: rotate(2deg);
		}
	}
	@keyframes drift {
		from {
			transform: translateX(-7px);
		}
		to {
			transform: translateX(7px);
		}
	}
	@keyframes bob {
		to {
			transform: translateY(-1.6px);
		}
	}
	@keyframes pulse {
		to {
			transform: scale(1.06);
		}
	}
	@keyframes flash {
		0%,
		22%,
		100% {
			opacity: 0;
		}
		3%,
		10% {
			opacity: 1;
		}
		6% {
			opacity: 0.2;
		}
	}

	/* Raw SVG children need global selectors scoped to this component's root. */
	.sketch :global(.tb), .sketch :global(.bob) {
		transform-box: fill-box;
		transform-origin: center bottom;
		animation: bob 2.4s ease-in-out infinite alternate;
	}
	.sketch :global(.te) {
		transform-box: fill-box;
		transform-origin: center;
		animation: blink 4.8s infinite;
	}
	.sketch :global(.tfl) {
		transform-box: fill-box;
		transform-origin: center bottom;
		animation: flicker .9s ease-in-out infinite;
	}
	.sketch :global(.tfl.b) { animation-delay: -.45s; }
	.sketch :global(.tsw), .sketch :global(.tgz) {
		transform-box: fill-box;
		transform-origin: center bottom;
		animation: sway 3.6s ease-in-out infinite alternate;
	}
	.sketch :global(.tsl) { animation: drift 5s ease-in-out infinite alternate; }
	.sketch :global(.tpu) {
		transform-box: fill-box;
		transform-origin: center;
		animation: pulse 3s ease-in-out infinite alternate;
	}
	.sketch :global(.ttw) { animation: twinkle 2.6s ease-in-out infinite alternate; }
	.sketch :global(.tspin) {
		transform-box: fill-box;
		transform-origin: center;
		animation: spin 40s linear infinite;
	}
	@keyframes blink {
		0%, 92%, 96%, 100% { transform: scaleY(1); }
		94% { transform: scaleY(.08); }
	}
	@keyframes twinkle { to { opacity: .35; } }
	@keyframes spin { to { transform: rotate(360deg); } }
	.sketch.still :global(*) { animation: none !important; }
	@media (prefers-reduced-motion: reduce) {
		.sketch :global(*) { animation: none !important; }
	}
</style>
