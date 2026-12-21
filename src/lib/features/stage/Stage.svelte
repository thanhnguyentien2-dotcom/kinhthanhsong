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
	import { placeOf } from '#lib/content/resolve.ts';
	import type { BookBundle } from '#lib/content/schema.ts';
	import type { Journey } from '#lib/engine/journey.svelte.ts';
	import type { Quality } from '#lib/engine/quality.svelte.ts';

	/**
	 * Khung minh họa: tranh vẽ phác, bản đồ hành trình, hoặc bản Chi tiết nhiều bước.
	 * Bố cục như một trang hình trong sách: dòng chọn chế độ ở trên, tấm hình ở giữa không bị gì đè lên,
	 * dòng chú thích (lời tả tranh hoặc chú giải bản đồ) ở dưới.
	 * Trên màn hình rộng, chế độ còn lại (tranh/bản đồ) là một tấm hình nhỏ dán ở góc, bấm để đổi chỗ.
	 * compact = điện thoại: một chế độ chiếm cả khung.
	 */
	type MapProps = ComponentProps<typeof MapView>;
	let {
		bundle,
		journey,
		quality,
		basemap,
		workerUrl,
		view = $bindable('scene'),
		compact = false,
		chrome = true,
		pip: pipEnabled = true,
		maps = true
	}: {
		bundle: BookBundle;
		journey: Journey;
		quality: Quality;
		basemap?: MapProps['basemap'];
		workerUrl?: MapProps['workerUrl'];
		view?: StageView;
		compact?: boolean;
		/** false = chỉ tranh (và ô bản đồ nhỏ), không có thanh chọn chế độ; dùng cho khung nhỏ. */
		chrome?: boolean;
		/** false = không hiện ô xem nhỏ của chế độ còn lại (vd khi bản đồ đã có khung riêng). */
		pip?: boolean;
		/** false = không có chế độ bản đồ (bản đồ lớn là Tờ hải đồ); chỉ khi sự kiện không có tranh mới lùi về bản đồ. */
		maps?: boolean;
	} = $props();

	const event = $derived(bundle.events[journey.index]);
	const eventId = $derived(event.id);
	const sceneId = $derived(bundle.events[journey.index].scene);
	const scene = $derived(sceneId ? bundle.scenes[sceneId] : undefined);
	const explain = $derived(bundle.explain[eventId]);
	/** Chế độ thật sự hiển thị: sự kiện không có tranh/bản chi tiết thì lùi về chế độ có được. */
	const shown = $derived<StageView>(
		view === 'detail' && explain ? 'detail' : view === 'map' && maps || !scene ? 'map' : 'scene'
	);
	let step = $state(0);
	$effect(() => {
		void eventId;
		step = 0;
	});

	const pip = $derived(!pipEnabled || !maps || compact || shown === 'detail' ? null : shown === 'scene' ? 'map' : 'scene');
	const mapVisible = $derived(shown === 'map' || pip === 'map');
	const sceneVisible = $derived(!!scene && (shown === 'scene' || pip === 'scene'));
	// Bản đồ (WebGL) chỉ tải khi cần thấy lần đầu.
	let mapRequested = $state(false);
	$effect(() => {
		if (mapVisible) mapRequested = true;
	});

	// Cỡ ô hình nhỏ ở góc, tính từ bề rộng khung: CSS lấy để vẽ, bản đồ lấy để đóng khung né ra.
	let vw = $state(0);
	const pipSize = $derived(vw < 520 ? { w: vw * 0.4, h: vw * 0.3 + 24, gap: 12 } : { w: Math.min(vw * 0.32, 280), h: Math.min(vw * 0.24, 210) + 24, gap: 18 });

	const preset = $derived(quality.preset);
	const emitters = $derived(scene ? emittersOf(scene, restOf(journey.legT)) : []);
	const particles = $derived(
		compact ? Math.min(preset.particles, 400) : pip === 'scene' ? Math.round(preset.particles / 6) : preset.particles
	);

	// Chú giải bản đồ chỉ nêu những ký hiệu thật sự có trên bản đồ của sách này.
	const hasAlt = $derived(bundle.meta.hypotheses.length > 1);
	const hasGuess = $derived(bundle.events.some((e) => placeOf(bundle, e, journey.hypothesis)?.certainty === 'low'));

	const options = $derived([
		...(scene ? [{ value: 'scene' as const, label: t('scene'), icon: 'image' as const }] : []),
		...(maps || !scene ? [{ value: 'map' as const, label: t('map'), icon: 'map' as const }] : []),
		...(explain ? [{ value: 'detail' as const, label: t('detail'), icon: 'layers' as const }] : [])
	]);

</script>

<section class="stage" class:compact aria-label={t('stageLabel')}>
	{#if chrome && (options.length > 1 || (shown !== 'detail' && bundle.meta.hypotheses.length > 1))}
		<div class="toolbar">
			{#if options.length > 1}
				<Segmented label={t('stageModes')} options={options} value={shown} onchange={(v) => (view = v)} size="sm" />
			{/if}
			{#if shown !== 'detail' && (!compact || shown === 'map')}
				<span class="pick"><RoutePicker hypotheses={bundle.meta.hypotheses} {journey} /></span>
			{/if}
		</div>
	{/if}

	<div class="viewport" bind:clientWidth={vw} style:--pip-w={vw ? `${pipSize.w}px` : null} style:--pip-h={vw ? `${pipSize.h}px` : null}>
		{#if scene && sceneId}
			<div class="pane" class:main={shown === 'scene'} class:pip={pip === 'scene'} class:hidden={!sceneVisible}>
				<div class="view paper">
					{#if sceneVisible}
						{#key sceneId}<Sketch {scene} id={sceneId} t={journey.legT} boilFps={compact ? 0 : preset.boilFps} />{/key}
						{#if particles && emitters.length}
							{#key `${quality.level}-${pip}`}
								<Particles {emitters} max={particles} dpr={compact ? 1 : preset.dpr} />
							{/key}
						{/if}
					{/if}
				</div>
				{#if pip === 'scene'}
					<span class="pip-cap" aria-hidden="true">{t('scene')}</span>
					<button class="swap" onclick={() => (view = 'scene')} aria-label={t('bigScene')}></button>
				{/if}
			</div>
		{/if}

		<div class="pane" class:main={shown === 'map'} class:pip={pip === 'map'} class:hidden={!mapVisible}>
			<div class="view">
				{#if mapRequested}
					<MapView
						{bundle}
						{journey}
						{basemap}
						{workerUrl}
						active={mapVisible}
						compact={pip === 'map'}
						keepClear={pip === 'scene' && vw ? { w: pipSize.w + pipSize.gap + 14, h: pipSize.h + pipSize.gap + 14 } : undefined}
						terrain={!compact && preset.terrain}
						pitch={compact ? 0 : preset.pitch}
					/>
				{/if}
			</div>
			{#if pip === 'map'}
				<span class="pip-cap" aria-hidden="true">{t('map')}</span>
				<button class="swap" onclick={() => (view = 'map')} aria-label={t('bigMap')}></button>
			{/if}
		</div>

		{#if shown === 'detail' && explain}
			<div class="pane main detail">
				{#key eventId}<Explain {explain} images={bundle.images} base={scene} id={eventId} bind:step boilFps={preset.boilFps} dpr={preset.dpr} shadows={quality.level !== 'low'} />{/key}
			</div>
		{/if}
	</div>

	<!-- Dòng chú thích dưới tấm hình: lời tả tranh, hoặc chú giải các ký hiệu trên bản đồ. -->
	{#if chrome && shown === 'scene' && scene}
		<p class="caption"><b>{t('plateN', { n: journey.index + 1 })}</b><span>{scene.alt}</span></p>
	{:else if chrome && shown === 'map'}
		<ul class="caption legend" aria-label={t('mapLegend')}>
			<li><svg viewBox="0 0 22 12" aria-hidden="true"><circle cx="11" cy="6" r="4" class="k-here" /></svg>{t('legendHere')}</li>
			<li><svg viewBox="0 0 22 12" aria-hidden="true"><circle cx="11" cy="6" r="3" class="k-past" /></svg>{t('legendPast')}</li>
			<li><svg viewBox="0 0 22 12" aria-hidden="true"><circle cx="11" cy="6" r="3" class="k-next" /></svg>{t('legendNext')}</li>
			<li><svg viewBox="0 0 22 12" aria-hidden="true"><path d="M1 6h20" class="k-route" /></svg>{t('legendRoute')}</li>
			{#if hasAlt}
				<li><svg viewBox="0 0 22 12" aria-hidden="true"><path d="M1 6h20" class="k-route k-alt" /></svg>{t('legendAlt')}</li>
			{/if}
			{#if hasGuess}
				<li><i class="k-guess" aria-hidden="true">?</i>{t('legendGuess')}</li>
			{/if}
		</ul>
	{/if}
</section>

<style>
	.stage {
		display: flex;
		flex-direction: column;
		overflow: hidden;
		background: var(--surface);
		border-radius: 0 0 12px 12px;
	}

	/* ---- Dòng chọn chế độ: nằm trên giấy, phía trên tấm hình, không nổi đè lên tranh ---- */
	.toolbar {
		display: flex;
		flex: none;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 8px 12px;
		padding: 11px 16px;
		border-bottom: 1px solid var(--border);
	}
	.pick {
		display: flex;
		min-width: 0;
		margin-left: auto;
	}

	/* ---- Tấm hình ---- */
	.viewport {
		position: relative;
		flex: 1;
		min-height: 0;
		overflow: hidden;
		container-type: size;
		background: var(--paper);
	}
	.pane {
		position: absolute;
		inset: 0;
		z-index: 1;
		overflow: hidden;
	}
	.view {
		position: absolute;
		inset: 0;
		overflow: hidden;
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
	/* Đổi chế độ: mờ dần như lật sang một tấm hình khác; không co kéo khung (bản đồ khỏi phải vẽ lại từng khung hình). */
	.main {
		animation: plate-in 0.3s var(--ease);
	}
	@keyframes plate-in {
		from {
			opacity: 0;
		}
	}
	@keyframes inset-in {
		from {
			opacity: 0;
			transform: translateY(6px);
		}
	}

	/* ---- Tấm hình nhỏ dán ở góc: lề giấy, khung kẻ mảnh, chú thích bên dưới ---- */
	.pip {
		--mat: 5px;
		--cap: 24px;
		z-index: 4;
		inset: auto 18px 18px auto;
		width: var(--pip-w, min(32cqw, 280px));
		height: var(--pip-h, calc(min(24cqw, 210px) + var(--cap)));
		border: 1px solid var(--border-strong);
		border-radius: 10px;
		background: var(--surface);
		box-shadow: var(--shadow);
		animation: inset-in 0.3s var(--ease);
		transition: border-color 0.15s var(--ease);
	}
	.pip .view {
		inset: var(--mat) var(--mat) var(--cap) var(--mat);
		outline: 1px solid var(--border-strong);
		outline-offset: -1px;
	}
	.pip:hover,
	.pip:focus-within {
		border-color: var(--text);
	}
	.pip-cap {
		position: absolute;
		left: 0;
		right: 0;
		bottom: 0;
		height: var(--cap);
		padding: 0 8px;
		overflow: hidden;
		font: italic 400 0.75rem / var(--cap) var(--font-serif);
		color: var(--text-2);
		text-align: center;
		text-overflow: ellipsis;
		white-space: nowrap;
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
		outline: 2px solid var(--text);
		outline-offset: -4px;
	}
	.detail {
		z-index: 2;
		background: var(--surface);
	}

	/* ---- Dòng chú thích dưới tấm hình ---- */
	.caption {
		display: flex;
		flex: none;
		align-items: baseline;
		gap: 0.75rem;
		min-height: 48px;
		margin: 0;
		padding: 11px 18px 12px;
		border-top: 1px solid var(--border);
		font: italic 400 0.875rem/1.45 var(--font-serif);
		color: var(--text-2);
	}
	.caption b {
		flex: none;
		font: 600 0.6875rem/1.6 var(--font-ui);
		font-style: normal;
		letter-spacing: 0.14em;
		text-transform: uppercase;
		color: var(--rubric);
	}
	.legend {
		flex-wrap: wrap;
		align-items: center;
		gap: 4px 20px;
		list-style: none;
	}
	.legend li {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		white-space: nowrap;
	}
	.legend svg {
		flex: none;
		width: 22px;
		height: 12px;
		overflow: visible;
	}
	.k-here {
		fill: var(--fire);
		stroke: var(--surface);
		stroke-width: 1.5;
		paint-order: stroke;
	}
	.k-past {
		fill: var(--text);
	}
	.k-next {
		fill: var(--surface);
		stroke: var(--text);
		stroke-width: 1.3;
	}
	.k-route {
		fill: none;
		stroke: var(--accent);
		stroke-width: 2;
		stroke-linecap: round;
	}
	.k-alt {
		stroke-width: 1.3;
		stroke-dasharray: 4 3;
		stroke-linecap: butt;
		opacity: 0.75;
	}
	.k-guess {
		width: 22px;
		font: 600 0.875rem/1 var(--font-serif);
		font-style: normal;
		color: var(--text-2);
		text-align: center;
	}

	@container (max-width: 520px) {
		.pip {
			inset: auto 12px 12px auto;
		}
	}
	.compact .toolbar {
		padding: 8px 12px;
	}
	.compact .caption {
		padding: 8px 14px;
		font-size: 0.8125rem;
	}
	.compact .legend {
		gap: 2px 14px;
	}
	@media (prefers-reduced-motion: reduce) {
		.main,
		.pip {
			animation: none;
		}
	}
</style>
