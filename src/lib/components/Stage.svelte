<script lang="ts">
	import type { ComponentProps } from 'svelte';
	import MapView from './MapView.svelte';
	import HypothesisSwitch from './HypothesisSwitch.svelte';
	import Sketch from '#lib/scene/Sketch.svelte';
	import Particles from '#lib/scene/Particles.svelte';
	import Explain from '#lib/scene/Explain.svelte';
	import { emittersOf } from '#lib/scene/emitters.ts';
	import { restOf } from '#lib/scene/motion.ts';
	import type { BookBundle } from '#lib/content/schema.ts';
	import type { Journey } from '#lib/engine/journey.svelte.ts';
	import type { Quality } from '#lib/engine/quality.svelte.ts';

	type MapProps = ComponentProps<typeof MapView>;
	let {
		bundle,
		journey,
		quality,
		basemap,
		workerUrl,
		mini = false,
		height = $bindable(0),
		reading = false
	}: {
		bundle: BookBundle;
		journey: Journey;
		quality: Quality;
		basemap?: MapProps['basemap'];
		workerUrl?: MapProps['workerUrl'];
		/** Điện thoại: khung ảnh viền sóng phía trên phần đọc. */
		mini?: boolean;
		height?: number;
		reading?: boolean;
	} = $props();

	/** Người dùng bấm vào ô bản đồ để xem bản đồ to, tranh thu vào góc. */
	let mapBig = $state(false);
	// Trên điện thoại chỉ tải WebGL/bản đồ khi người đọc mở bản đồ lần đầu.
	let mapRequested = $state(false);
	$effect(() => {
		if (!mini || view === 'map') mapRequested = true;
	});
	const eventId = $derived(bundle.events[journey.index].id);
	const sceneId = $derived(bundle.events[journey.index].scene);
	const scene = $derived(sceneId ? bundle.scenes[sceneId] : undefined);
	const explain = $derived(bundle.explain[eventId]);

	/** Chế độ hiển thị tranh: phác thảo (nhanh) hoặc chi tiết nhiều bước (chỉ khi sự kiện có bản chi tiết). */
	let mode = $state<'sketch' | 'explain'>('sketch');
	let step = $state(0);
	$effect(() => {
		// Đổi sự kiện: bỏ về bước đầu; nếu sự kiện mới không có bản chi tiết, quay về phác thảo.
		void eventId;
		step = 0;
		if (!explain) mode = 'sketch';
	});
	const mapFull = $derived(!scene || mapBig);

	/** Đang xem bản Chi tiết: ẩn ô bản đồ và nút giả thuyết để khỏi che tranh. */
	const detailOn = $derived(!!explain && mode === 'explain' && !mapBig);
	const preset = $derived(quality.preset);
	const emitters = $derived(scene ? emittersOf(scene, restOf(journey.legT)) : []);

	const framePath = 'M 16 8 C 42 0 64 15 90 8 S 140 1 165 8 S 216 15 240 8 S 282 0 290 16 C 299 40 282 58 290 82 S 299 122 290 146 S 298 184 280 192 C 255 200 233 185 208 192 S 160 199 135 192 S 86 185 62 192 S 18 199 10 182 C 1 158 18 140 10 116 S 1 76 10 52 S 1 17 16 8 Z';
	let mapSettings = $state<HTMLDialogElement>();
	let frameHeight = $state(0);
	let frameWidth = $state(0);
	let pref = $state<'scene' | 'map'>('scene');
	const view = $derived(scene && pref === 'scene' ? 'scene' : 'map');
	const miniParticles = $derived(Math.min(preset.particles, 400));
</script>

{#if mini}
<section class="stage mini" class:reading bind:clientHeight={height} aria-label="Minh họa và bản đồ">
	<div class="wave-frame" bind:clientHeight={frameHeight} bind:clientWidth={frameWidth}>
		<div class="view paper" style:--scene-width={frameWidth ? `${frameWidth}px` : undefined} style:--scene-height={frameHeight ? `${frameHeight}px` : undefined} style:height={frameHeight ? `${frameHeight}px` : undefined} class:off={view !== 'scene'}>
			{#if scene && sceneId && view === 'scene'}
				{#key sceneId}<Sketch {scene} id={sceneId} t={journey.legT} boilFps={0} />{/key}
				{#if miniParticles && emitters.length}
					<Particles {emitters} max={miniParticles} dpr={1} />
				{/if}
			{/if}
		</div>
		<div class="view" style:height={frameHeight ? `${frameHeight}px` : undefined} class:off={view !== 'map'}>
			{#if mapRequested}
				<MapView {bundle} {journey} {basemap} {workerUrl} active={view === 'map'} compact={true} />
			{/if}
		</div>
		{#if scene}
			<button class="switch-view" onclick={() => (pref = view === 'scene' ? 'map' : 'scene')} aria-label={view === 'scene' ? 'Chạm để xem bản đồ' : 'Chạm để xem tranh minh họa'}></button>
		{/if}
		<svg class="wave-outline" viewBox="0 0 300 200" preserveAspectRatio="none" aria-hidden="true"><path d={framePath} /></svg>
	</div>
	{#if view === 'map' && bundle.meta.hypotheses.length > 1}
		<button class="map-settings" aria-label="Cài đặt bản đồ" onclick={() => mapSettings?.showModal()}>
			<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/><circle cx="9" cy="6" r="2"/><circle cx="15" cy="12" r="2"/><circle cx="8" cy="18" r="2"/></svg>
		</button>
	{/if}
	<dialog class="settings-dialog" bind:this={mapSettings} onclick={(e) => { if (e.target === mapSettings) mapSettings?.close(); }} onkeydown={(e) => { if (e.key === 'Escape') mapSettings?.close(); }}>
		<div class="settings-content">
			<form method="dialog" class="settings-header"><h2>Cài đặt bản đồ</h2><button aria-label="Đóng cài đặt">×</button></form>
			<fieldset><legend>Giả thuyết tuyến đường</legend>
				{#each bundle.meta.hypotheses as hypothesis (hypothesis.id)}
					<label class="route-option"><input type="radio" name="mobile-hypothesis" value={hypothesis.id} checked={journey.hypothesis === hypothesis.id} onchange={() => (journey.hypothesis = hypothesis.id)} /><span><strong>{hypothesis.label}</strong><small>{hypothesis.description}</small></span></label>
				{/each}
			</fieldset>
			<form method="dialog"><button class="settings-done">Xong</button></form>
		</div>
	</dialog>
</section>
{:else}

<section class="stage" bind:clientHeight={height} aria-label="Minh họa và bản đồ">
	{#if explain && mode === 'explain' && !mapBig}
		<div class="pane detail" style:height={height ? `${height}px` : undefined}>
			{#key eventId}<Explain {explain} images={bundle.images} base={scene} id={eventId} bind:step boilFps={preset.boilFps} dpr={preset.dpr} shadows={quality.level !== 'low'} />{/key}
		</div>
	{:else if scene && sceneId}
		<div class="pane paper" class:inset={mapFull} style:height={!mapFull && height ? `${height}px` : undefined}>
			{#key sceneId}
				<Sketch {scene} id={sceneId} t={journey.legT} boilFps={preset.boilFps} />
			{/key}
			{#if preset.particles && emitters.length}
				{#key `${quality.level}-${mapFull}`}
					<Particles {emitters} max={mapFull ? Math.round(preset.particles / 6) : preset.particles} dpr={preset.dpr} />
				{/key}
			{/if}
			{#if mapFull}
				<button class="swap" onclick={() => (mapBig = false)} aria-label="Xem tranh minh họa lớn"></button>
			{/if}
		</div>
	{/if}

	{#if explain && !mini}
		<div class="mode-switch" role="radiogroup" aria-label="Chế độ tranh">
			<button role="radio" aria-checked={mode === 'sketch'} class:on={mode === 'sketch'} onclick={() => (mode = 'sketch')}>Phác thảo</button>
			<button role="radio" aria-checked={mode === 'explain'} class:on={mode === 'explain'} onclick={() => (mode = 'explain')}>Chi tiết</button>
		</div>
	{/if}

	<div class="pane map" class:inset={!mapFull} class:away={detailOn}>
		<MapView {bundle} {journey} {basemap} {workerUrl} active={!detailOn} compact={!mapFull} terrain={preset.terrain} pitch={preset.pitch} />
		{#if !mapFull}
			<button class="swap" onclick={() => (mapBig = true)} aria-label="Xem bản đồ lớn"></button>
		{/if}
	</div>
	<!-- Luôn hiện, kể cả khi bản đồ thu nhỏ trong góc: giả thuyết đổi cả địa điểm lẫn đường đi. -->
	{#if !detailOn}<HypothesisSwitch hypotheses={bundle.meta.hypotheses} {journey} />{/if}
</section>
{/if}

<style>
	.stage {
		position: relative;
		overflow: hidden;
		container-type: inline-size;
		background: var(--paper);
	}
	.pane {
		position: absolute;
		inset: 0;
		z-index: 1;
		transition:
			top 0.45s cubic-bezier(0.3, 0.7, 0.2, 1),
			right 0.45s cubic-bezier(0.3, 0.7, 0.2, 1),
			width 0.45s cubic-bezier(0.3, 0.7, 0.2, 1),
			height 0.45s cubic-bezier(0.3, 0.7, 0.2, 1),
			transform 0.45s;
	}
	/* Trang giấy da: vân giấy và mép hơi ngả màu. */
	.paper {
		background-color: var(--paper);
		background-image:
			radial-gradient(140% 110% at 50% 45%, transparent 60%, color-mix(in srgb, var(--gold) 22%, transparent)),
			var(--grain);
	}
	/* Ô nhỏ ở góc: bản khắc dán vào trang, viền giấy và một đường nhũ mảnh. */
	.inset {
		bottom: auto;
		left: auto;
		top: 16px;
		right: 16px;
		width: min(36cqw, 320px);
		height: min(27cqw, 240px);
		z-index: 3;
		border: 6px solid var(--paper-edge);
		border-radius: 2px;
		outline: 1px solid var(--gold);
		outline-offset: -3px;
		box-shadow:
			0 0 0 1px color-mix(in srgb, var(--gold) 45%, transparent),
			0 12px 26px -10px rgb(30 16 6 / 0.55),
			0 2px 4px rgb(30 16 6 / 0.2);
	}
	.inset:hover {
		transform: scale(1.02);
	}
	.mode-switch {
		position: absolute;
		bottom: 10px;
		left: 50%;
		transform: translateX(-50%);
		z-index: 4;
		display: flex;
		padding: 3px;
		border: 1px solid var(--gold-soft);
		border-radius: 999px;
		background: color-mix(in srgb, var(--panel) 94%, transparent);
		box-shadow: 0 4px 14px -4px rgb(30 16 6 / 0.35);
		backdrop-filter: blur(6px);
	}
	.mode-switch button {
		min-height: 30px;
		padding: 0 0.875rem;
		border: 0;
		border-radius: 999px;
		background: transparent;
		color: var(--muted);
		font: 500 0.8125rem/1 var(--serif);
		cursor: pointer;
	}
	.mode-switch button.on {
		background: var(--rubric);
		color: var(--on-rubric);
	}
	/* Chi tiết: nền tối, tách hẳn với tranh phác trên giấy. Chừa chỗ cho nút chuyển chế độ. */
	.pane.detail {
		background: #12100d;
	}
	.pane.away {
		opacity: 0;
		visibility: hidden;
		pointer-events: none;
	}
	.pane.detail :global(.explain) {
		padding-bottom: 3.5rem;
	}
	.swap {
		position: absolute;
		inset: 0;
		z-index: 5;
		border: 0;
		background: transparent;
		cursor: zoom-in;
	}
	.swap:focus-visible {
		outline: 3px solid var(--rubric);
		outline-offset: -3px;
	}
	/* Khung mềm trên mobile nằm trong bố cục, không che phần đọc. */
	.stage.mini {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 6px;
		padding: 8px 10px 6px;
		/* Nền giấy đặc phía sau khung, chỉ mờ dần ở mép dưới để chữ không lẫn bên cạnh tranh. */
		background: linear-gradient(to bottom,
			var(--panel) 0%,
			var(--panel) 86%,
			color-mix(in srgb, var(--panel) 60%, transparent) 94%,
			transparent 100%);
		container-type: normal;
	}
	.stage.mini.reading .wave-frame { transform: scale(0.666667); }
	.wave-frame {
		transform-origin: top center;
		transition: transform 220ms ease;
		opacity: 1;
		position: relative;
		width: min(100%, 480px);
		flex: 1;
		min-height: 0;
		overflow: hidden;
		/* Khung bản khắc: viền giấy, đường nhũ mảnh và bóng nhẹ. */
		border: 5px solid var(--paper-edge);
		border-radius: 3px;
		outline: 1px solid var(--gold);
		outline-offset: -2px;
		background: var(--paper);
		box-shadow:
			0 0 0 1px color-mix(in srgb, var(--gold) 45%, transparent),
			0 8px 18px -8px rgb(30 16 6 / 0.45);
	}
	.wave-outline {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		pointer-events: none;
		z-index: 2;
	}
	.wave-outline path {
		fill: none;
		stroke: var(--paper-edge);
		stroke-width: 3;
		vector-effect: non-scaling-stroke;
	}
	.view {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
	}
	.wave-frame .paper { background-color: var(--paper); }
	.wave-outline { display: none; }

	.view.off { visibility: hidden; pointer-events: none; }
	.view.off :global(*) { visibility: hidden !important; }
	.switch-view {
		position: absolute; inset: 0; z-index: 3;
		border: 0; background: transparent; cursor: pointer;
	}
	.map-settings {
		position: absolute; right: 24px; bottom: 20px; z-index: 4;
		display: grid; place-items: center; width: 44px; height: 44px;
		border: 1px solid var(--line); border-radius: 50%;
		background: var(--panel); color: var(--ink); cursor: pointer;
	}
	.map-settings svg { width: 22px; height: 22px; fill: var(--panel); stroke: currentColor; stroke-width: 1.8; }
	.settings-dialog {
		width: min(90vw, 400px); max-height: 80svh; padding: 0;
		border: 1px solid var(--line); border-radius: 20px;
		background: var(--panel); color: var(--ink);
		box-shadow: 0 16px 48px rgb(0 0 0 / 0.25);
	}
	.settings-dialog::backdrop { background: rgb(0 0 0 / 0.45); }
	.settings-content { padding: 20px; }
	.settings-header { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
	.settings-header h2 { margin: 0; font: 600 1.25rem/1.3 var(--serif); }
	.settings-header button { width: 44px; height: 44px; border: 0; border-radius: 50%; background: var(--chip); color: var(--ink); font-size: 24px; cursor: pointer; }
	fieldset { margin: 16px 0; padding: 0; border: 0; }
	legend { margin-bottom: 12px; font: 500 0.875rem/1.4 var(--ui); color: var(--muted); }
	.route-option { display: flex; align-items: flex-start; gap: 10px; padding: 12px 0; cursor: pointer; }
	.route-option input { margin-top: 4px; accent-color: var(--rubric); }
	.route-option strong { display: block; font: 600 0.9375rem/1.4 var(--ui); }
	.route-option small { display: block; margin-top: 4px; font: 400 0.8125rem/1.5 var(--ui); color: var(--muted); }
	.settings-done { width: 100%; min-height: 44px; border: 0; border-radius: 12px; background: var(--rubric); color: var(--on-rubric); font: 600 0.9375rem var(--ui); cursor: pointer; }

	@container (max-width: 520px) {
		.inset {
			width: 42cqw;
			height: 31cqw;
			top: 10px;
			right: 10px;
			border-width: 3px;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.pane, .wave-frame {
			transition: none;
		}
	}
</style>
