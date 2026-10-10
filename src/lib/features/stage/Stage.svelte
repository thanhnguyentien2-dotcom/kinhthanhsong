<script lang="ts" module>
	export type StageView = 'scene' | 'map' | 'detail';
</script>

<script lang="ts">
	import type { ComponentProps } from 'svelte';
	import MapView from './MapView.svelte';
	import RoutePicker from './RoutePicker.svelte';
	import Sketch from '#lib/scene/Sketch.svelte';
	import Particles from '#lib/scene/Particles.svelte';
	import Explain from '#lib/scene/Explain.svelte';
	import { emittersOf } from '#lib/scene/emitters.ts';
	import { restOf } from '#lib/scene/motion.ts';
	import Segmented from '#lib/ui/Segmented.svelte';
	import { t } from '#lib/app/i18n.svelte.ts';
	import { placeOf, refLabel } from '#lib/content/resolve.ts';
	import type { BookBundle } from '#lib/content/schema.ts';
	import type { Journey } from '#lib/engine/journey.svelte.ts';
	import type { Quality } from '#lib/engine/quality.svelte.ts';

	/**
	 * Khung minh họa: tranh vẽ phác, bản đồ hành trình, hoặc bản Chi tiết nhiều bước.
	 * Trên màn hình rộng, chế độ còn lại (tranh/bản đồ) hiện thành ô nhỏ ở góc, bấm để đổi chỗ.
	 * compact = điện thoại: một chế độ chiếm cả khung, thanh tab bên ngoài chọn tranh hay bản đồ.
	 */
	type MapProps = ComponentProps<typeof MapView>;
	let {
		bundle,
		journey,
		quality,
		basemap,
		workerUrl,
		view = $bindable('scene'),
		compact = false
	}: {
		bundle: BookBundle;
		journey: Journey;
		quality: Quality;
		basemap?: MapProps['basemap'];
		workerUrl?: MapProps['workerUrl'];
		view?: StageView;
		compact?: boolean;
	} = $props();

	const event = $derived(bundle.events[journey.index]);
	const place = $derived(placeOf(bundle, event, journey.hypothesis));
	const eventId = $derived(event.id);
	const sceneId = $derived(bundle.events[journey.index].scene);
	const scene = $derived(sceneId ? bundle.scenes[sceneId] : undefined);
	const explain = $derived(bundle.explain[eventId]);
	/** Chế độ thật sự hiển thị: sự kiện không có tranh/bản chi tiết thì lùi về chế độ có được. */
	const shown = $derived<StageView>(
		view === 'detail' && explain ? 'detail' : view === 'map' || !scene ? 'map' : 'scene'
	);
	let step = $state(0);
	$effect(() => {
		void eventId;
		step = 0;
	});

	const pip = $derived(compact || shown === 'detail' ? null : shown === 'scene' ? 'map' : 'scene');
	const mapVisible = $derived(shown === 'map' || pip === 'map');
	const sceneVisible = $derived(!!scene && (shown === 'scene' || pip === 'scene'));
	// Bản đồ (WebGL) chỉ tải khi cần thấy lần đầu.
	let mapRequested = $state(false);
	$effect(() => {
		if (mapVisible) mapRequested = true;
	});

	const preset = $derived(quality.preset);
	const emitters = $derived(scene ? emittersOf(scene, restOf(journey.legT)) : []);
	const particles = $derived(
		compact ? Math.min(preset.particles, 400) : pip === 'scene' ? Math.round(preset.particles / 6) : preset.particles
	);

	const options = $derived([
		...(scene ? [{ value: 'scene' as const, label: t('scene'), icon: 'image' as const }] : []),
		{ value: 'map' as const, label: t('map'), icon: 'map' as const },
		...(explain ? [{ value: 'detail' as const, label: t('detail'), icon: 'layers' as const }] : [])
	]);
	const compactOptions = $derived(
		explain && shown !== 'map'
			? [
					{ value: 'scene' as const, label: t('sketch') },
					{ value: 'detail' as const, label: t('detail') }
				]
			: []
	);
</script>

<section class="stage" class:compact aria-label={t('stageLabel')}>
	{#if scene && sceneId}
		<div class="pane paper" class:pip={pip === 'scene'} class:hidden={!sceneVisible}>
			{#if sceneVisible}
				{#key sceneId}<Sketch {scene} id={sceneId} t={journey.legT} boilFps={compact ? 0 : preset.boilFps} />{/key}
				{#if particles && emitters.length}
					{#key `${quality.level}-${pip}`}
						<Particles {emitters} max={particles} dpr={compact ? 1 : preset.dpr} />
					{/key}
				{/if}
			{/if}
			{#if pip === 'scene'}
				<button class="swap" onclick={() => (view = 'scene')} aria-label={t('bigScene')}></button>
			{/if}
		</div>
	{/if}

	<div class="pane map" class:pip={pip === 'map'} class:hidden={!mapVisible}>
		{#if mapRequested}
			<MapView
				{bundle}
				{journey}
				{basemap}
				{workerUrl}
				active={mapVisible}
				compact={pip === 'map'}
				terrain={!compact && preset.terrain}
				pitch={compact ? 0 : preset.pitch}
			/>
		{/if}
		{#if pip === 'map'}
			<button class="swap" onclick={() => (view = 'map')} aria-label={t('bigMap')}></button>
		{/if}
	</div>

	{#if shown === 'detail' && explain}
		<div class="pane detail">
			{#key eventId}<Explain {explain} images={bundle.images} base={scene} id={eventId} bind:step boilFps={preset.boilFps} dpr={preset.dpr} shadows={quality.level !== 'low'} />{/key}
		</div>
	{/if}

	{#if compact && shown === 'scene'}
		<div class="caption" aria-hidden="true">
			<strong>{event.title}</strong>
			<span>{refLabel(bundle.meta.abbr, event.refs)}{#if place} · {place.name}{/if}</span>
		</div>
	{/if}

	<div class="toolbar">
		{#if !compact && options.length > 1}
			<div class="glass"><Segmented label={t('stageModes')} options={options} value={shown} onchange={(v) => (view = v)} size="sm" /></div>
		{:else if compactOptions.length}
			<div class="glass"><Segmented label={t('sketchModes')} options={compactOptions} value={shown === 'detail' ? 'detail' : 'scene'} onchange={(v) => (view = v)} size="sm" /></div>
		{/if}
		<span class="spacer"></span>
		{#if shown !== 'detail' && (!compact || shown === 'map')}
			<RoutePicker hypotheses={bundle.meta.hypotheses} {journey} />
		{/if}
	</div>
</section>

<style>
	.stage {
		position: relative;
		overflow: hidden;
		container-type: size;
		background: var(--paper);
	}
	.pane {
		position: absolute;
		inset: 0;
		z-index: 1;
		overflow: hidden;
		transition:
			inset 0.4s var(--ease),
			border-radius 0.4s var(--ease),
			box-shadow 0.4s var(--ease);
	}
	.hidden,
	.hidden :global(*) {
		visibility: hidden !important;
		pointer-events: none;
	}
	.paper {
		background-color: var(--paper);
		background-image: radial-gradient(circle, var(--paper-dot) 1px, transparent 1.3px);
		background-size: 20px 20px;
	}
	/* Ô xem nhỏ ở góc dưới bên phải. */
	.pip {
		z-index: 3;
		inset: auto 16px 16px auto;
		width: min(34cqw, 300px);
		height: min(25cqw, 210px);
		border: 3px solid var(--surface);
		border-radius: var(--radius-lg);
		box-shadow: var(--shadow-lg);
	}
	.pip:hover {
		transform: translateY(-2px);
	}
	.detail {
		z-index: 2;
		background: #12100d;
	}
	/* Chừa chỗ cho thanh công cụ nổi phía trên. */
	.detail :global(.explain) {
		padding-top: 3.75rem;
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
		outline: 3px solid var(--accent);
		outline-offset: -3px;
		border-radius: inherit;
	}
	.toolbar {
		position: absolute;
		top: 12px;
		left: 12px;
		right: 12px;
		z-index: 6;
		display: flex;
		align-items: flex-start;
		gap: 0.5rem;
		pointer-events: none;
	}
	.toolbar > :global(*) {
		pointer-events: auto;
	}
	.spacer {
		flex: 1;
	}
	/* Điện thoại: tên sự kiện ở đầu khung, lấp phần trời trống phía trên tranh. */
	.caption {
		position: absolute;
		left: 16px;
		right: 16px;
		bottom: 16px;
		z-index: 4;
		display: flex;
		flex-direction: column;
		gap: 0.125rem;
		max-width: 26rem;
		padding: 0.75rem 1rem;
		border: 1px solid var(--border);
		border-radius: var(--radius-lg);
		background: color-mix(in srgb, var(--surface) 90%, transparent);
		backdrop-filter: blur(10px);
		box-shadow: var(--shadow);
		pointer-events: none;
	}
	.caption strong {
		font: 650 1.125rem/1.25 var(--font-serif);
	}
	.caption span {
		font: 400 0.8125rem/1.35 var(--font-ui);
		color: var(--text-3);
	}
	.compact .pane.paper :global(.sketch) {
		top: 0;
		height: 78%;
	}
	.glass {
		border-radius: 999px;
		box-shadow: var(--shadow);
	}
	.glass :global(.seg) {
		background: color-mix(in srgb, var(--surface-2) 88%, transparent);
		backdrop-filter: blur(8px);
	}
	@container (max-width: 520px) {
		.pip {
			width: 40cqw;
			height: 30cqw;
			inset: auto 10px 10px auto;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.pane {
			transition: none;
		}
	}
</style>
