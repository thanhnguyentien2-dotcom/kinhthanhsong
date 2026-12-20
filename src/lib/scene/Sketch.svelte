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
	// Quầng nắng nằm đúng tâm mặt trời của cảnh (nếu cảnh không có mặt trời thì không vẽ).
	const sunAt = $derived.by(() => {
		const it = scene.items.find((i) => i.k === 'sun');
		if (!it) return null;
		const a = place(it, rest);
		const r = Number((it.p as Record<string, unknown> | undefined)?.r ?? 16) * a.s;
		return { x: a.x, y: a.y, r };
	});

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
		<!-- Lớp màu trời: tính theo khung cảnh (không theo cả tấm nền) để đỉnh tranh luôn đậm nhất; màu lấy từ CSS theo giao diện. -->
		<linearGradient id="{uid}-sky" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2={VIEW.h}>
			<stop offset="0" class="sky-a" />
			<stop offset={night ? 0.9 : 0.62} class="sky-b" />
		</linearGradient>
		<linearGradient id="{uid}-haze" x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stop-color={night ? '#9ba8bd' : '#fff8e7'} stop-opacity="0" />
			<stop offset="1" stop-color={night ? '#c9c3ac' : '#fff8e7'} stop-opacity={night ? 0.12 : 0.34} />
		</linearGradient>
		<radialGradient id="{uid}-vignette" cx="50%" cy="42%" r="72%">
			<stop offset="0.66" stop-color="#17130f" stop-opacity="0" />
			<stop offset="1" stop-color="#17130f" stop-opacity={night ? 0.3 : 0.08} />
		</radialGradient>
		<filter id="{uid}-paint" x="-4%" y="-4%" width="108%" height="108%" color-interpolation-filters="sRGB">
			<feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="17" result="noise" />
			<feDisplacementMap in="SourceGraphic" in2="noise" scale="0.72" xChannelSelector="R" yChannelSelector="G" />
		</filter>
		<filter id="{uid}-grain" x="0" y="0" width="100%" height="100%">
			<feTurbulence type="fractalNoise" baseFrequency="0.72" numOctaves="3" seed="31" />
			<feColorMatrix type="saturate" values="0" />
		</filter>
	</defs>
	<rect x="-800" y="-600" width="2000" height="1000" fill="url(#{uid}-sky)" />
	{#if !night && sunAt}<circle class="sun-halo" cx={sunAt.x} cy={sunAt.y} r={sunAt.r * 3.2} />{/if}
	<rect class="atmosphere" x="-40" y="130" width="480" height="210" fill="url(#{uid}-haze)" />
	<g transform={boilFps ? `translate(${[0, 0.35, -0.35][boil]} ${[0, -0.25, 0.25][boil]})` : undefined}>
		{#each scene.items as it, i (i)}
			{@const at = place(it, rest)}
			{@const sh = shapes[i]}
			{@const groundShape = !['sun', 'moon', 'stars', 'cloud', 'birds', 'lightning', 'ground', 'veil'].includes(it.k)}
			<g transform="translate({at.x} {at.y}) rotate({at.r}) scale({it.flip ? -at.s : at.s} {at.s})" opacity={at.o}>
				{#if groundShape}
					<ellipse class="contact-shadow" cx="0" cy="3" rx={it.k === 'mountain' ? 52 : it.k === 'house' ? 27 : it.k === 'crowd' || it.k === 'field' ? 48 : 9} ry={it.k === 'mountain' ? 6 : 2.8} />
				{/if}
				<g
					class="item {it.loop ? `loop-${it.loop}` : ''}"
					style:--d="{it.d ?? i * 0.18}s"
					style:--sw={1.5 / it.s}
					style:--ink={sh.ink}
				>
					<g class="wash-layer" filter="url(#{uid}-paint)">
						{#each sh.wash as w, k (k)}
							<path class="wash" d={w.d} fill={w.c} fill-opacity={w.o ?? 0.6} />
						{/each}
					</g>
					{#each sh.lines as d, k (k)}
						<path class="ghost" {d} />
						<path class="ln" {d} pathLength="1" style:--k={k} />
					{/each}
				</g>
			</g>
		{/each}
	</g>
	<rect class="paper-grain" x="0" y="0" width={VIEW.w} height={VIEW.h} filter="url(#{uid}-grain)" />
	<rect class="vignette" x="0" y="0" width={VIEW.w} height={VIEW.h} fill="url(#{uid}-vignette)" />
</svg>

<style>
	.sketch {
		position: absolute;
		inset: 0;
		width: var(--scene-width, 100%);
		height: var(--scene-height, 100%);
		display: block;
	}
	/*
	 * Màu trời loãng trên giấy. Ban ngày: một lớp xanh nhạt ở đỉnh tranh, tan hết trước đường chân trời.
	 * Ban đêm: phủ cả tranh; trên giấy sáng phải đủ nhạt để nét mực nâu còn đọc được, trên giấy tối thì
	 * đậm hẳn vì nét mực đã chuyển sang màu kem.
	 */
	.sketch {
		--sky-a: #8fb6ea;
		--sky-a-o: 0.3;
		--sky-b: #8fb6ea;
		--sky-b-o: 0;
	}
	.sketch.night {
		--sky-a: #1b2746;
		--sky-a-o: 0.64;
		--sky-b: #34456c;
		--sky-b-o: 0.42;
	}
	:global(:root[data-theme='dark']) .sketch {
		--sky-a: #4a6b88;
		--sky-a-o: 0.3;
		--sky-b: #4a6b88;
	}
	:global(:root[data-theme='dark']) .sketch.night {
		--sky-a: #121c36;
		--sky-a-o: 0.94;
		--sky-b: #2b3b5e;
		--sky-b-o: 0.5;
	}
	@media (prefers-color-scheme: dark) {
		:global(:root:not([data-theme='light'])) .sketch {
			--sky-a: #4a6b88;
			--sky-a-o: 0.3;
			--sky-b: #4a6b88;
		}
		:global(:root:not([data-theme='light'])) .sketch.night {
			--sky-a: #121c36;
			--sky-a-o: 0.94;
			--sky-b: #2b3b5e;
			--sky-b-o: 0.5;
		}
	}
	.sky-a {
		stop-color: var(--sky-a);
		stop-opacity: var(--sky-a-o);
	}
	.sky-b {
		stop-color: var(--sky-b);
		stop-opacity: var(--sky-b-o);
	}
	.sun-halo {
		fill: #f8d98a;
		opacity: 0.18;
		filter: blur(12px);
	}
	.atmosphere {
		pointer-events: none;
	}
	.contact-shadow {
		fill: #55452f;
		opacity: 0.13;
		filter: blur(2.4px);
		pointer-events: none;
	}
	.paper-grain,
	.vignette {
		pointer-events: none;
	}
	.paper-grain {
		opacity: 0.055;
		mix-blend-mode: multiply;
	}
	.vignette {
		opacity: 0.8;
	}
	.ln,
	.ghost {
		fill: none;
		stroke: var(--ink, var(--sketch-ink));
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.ln {
		stroke-width: calc(var(--sw) * 1.05);
		stroke-dasharray: 1;
		stroke-dashoffset: 0;
		animation: draw 0.9s cubic-bezier(0.5, 0, 0.3, 1) forwards;
		animation-delay: calc(var(--d) + var(--k) * 0.06s);
	}
	/* Nét thứ hai lệch nhẹ, mảnh hơn: cảm giác phác lại hai lần. */
	.ghost {
		stroke-width: calc(var(--sw) * 0.52);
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
