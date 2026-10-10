<script lang="ts">
	
	import type { Scene } from '#lib/content/schema.ts';
	import { Pen, PRIMS } from './prims.ts';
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
		/** Số lần đổi nét rung mỗi giây; 0 = tắt. */
		boilFps?: number;
	} = $props();

	const uid = $props.id();
	const shapes = $derived(scene.items.map((it, i) => PRIMS[it.k](new Pen(hash(id) + i * 977), it.p)));
	const rest = $derived(restOf(t));
	const night = $derived(scene.time === 'night');

	// Rung nhẹ bằng transform, tránh raster hóa lại bộ lọc nhiễu trên toàn cảnh.
	let boil = $state(0);
	$effect(() => {
		if (!boilFps || typeof document === 'undefined') return;
		const h = setInterval(() => {
			if (!document.hidden) boil = (boil + 1) % 3;
		}, 1000 / boilFps);
		return () => clearInterval(h);
	});
</script>

<svg class="sketch" class:night viewBox="0 0 {VIEW.w} {VIEW.h}" preserveAspectRatio="xMidYMax meet" role="img" aria-label={scene.alt}>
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
	<g transform={boilFps ? `translate(${[0, 0.35, -0.35][boil]} ${[0, -0.25, 0.25][boil]})` : undefined}>
		{#each scene.items as it, i (i)}
			{@const at = place(it, rest)}
			{@const sh = shapes[i]}
			<g transform="translate({at.x} {at.y}) rotate({at.r}) scale({it.flip ? -at.s : at.s} {at.s})" opacity={at.o}>
				<g
					class="item {it.loop ? `loop-${it.loop}` : ''}"
					style:--d="{it.d ?? i * 0.18}s"
					style:--sw={1.5 / it.s}
					style:--ink={sh.ink}
				>
					{#each sh.wash as w, k (k)}
						<path class="wash" d={w.d} fill={w.c} fill-opacity={w.o ?? 0.6} />
					{/each}
					{#each sh.lines as d, k (k)}
						<path class="ghost" {d} />
						<path class="ln" {d} pathLength="1" style:--k={k} />
					{/each}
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
	.ln,
	.ghost {
		fill: none;
		stroke: var(--ink, var(--sketch-ink));
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.ln {
		stroke-width: var(--sw);
		stroke-dasharray: 1;
		stroke-dashoffset: 0;
		animation: draw 0.9s cubic-bezier(0.5, 0, 0.3, 1) forwards;
		animation-delay: calc(var(--d) + var(--k) * 0.06s);
	}
	/* Nét thứ hai lệch nhẹ, mảnh hơn: cảm giác phác lại hai lần. */
	.ghost {
		stroke-width: calc(var(--sw) * 0.6);
		transform: translate(0.7px, 0.5px);
		opacity: 0.35;
		animation: fade 0.6s forwards;
		animation-delay: calc(var(--d) + 0.5s);
		--to: 0.35;
	}
	.wash {
		opacity: 1;
		animation: fade 0.8s forwards;
		animation-delay: calc(var(--d) + 0.35s);
		--to: 1;
	}
	@keyframes draw {
		from { stroke-dashoffset: 1; }
		to {
			stroke-dashoffset: 0;
		}
	}
	@keyframes fade {
		from { opacity: 0; }
		to {
			opacity: var(--to);
		}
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

	@media (prefers-reduced-motion: reduce) {
		.ln,
		.ghost,
		.wash,
		.item {
			animation: none !important;
		}
		.ln {
			stroke-dashoffset: 0;
		}
		.ghost {
			opacity: 0.35;
		}
		.wash {
			opacity: 1;
		}
	}
</style>
