<script lang="ts">
	import type { BookBundle } from '#lib/content/schema.ts';
	import { actRanges } from '#lib/content/resolve.ts';
	import type { Journey } from '#lib/engine/journey.svelte.ts';
	import { t } from '#lib/app/i18n.svelte.ts';
	import Icon from '#lib/ui/Icon.svelte';
	import IconButton from '#lib/ui/IconButton.svelte';

	/**
	 * Chuyển sự kiện ở chế độ Câu chuyện: nút Trước/Tiếp theo ghi tên sự kiện, thanh tiến độ chia theo hồi.
	 * compact = điện thoại: một hàng nút lớn trong tầm ngón cái, thêm nút mở Hành trình.
	 */
	let {
		bundle,
		journey,
		onjourney,
		compact = false
	}: { bundle: BookBundle; journey: Journey; onjourney?: () => void; compact?: boolean } = $props();

	const prev = $derived(journey.index > 0 ? bundle.events[journey.index - 1] : null);
	const next = $derived(journey.index < journey.max ? bundle.events[journey.index + 1] : null);
	const acts = $derived(actRanges(bundle));
	const act = $derived(acts.find((a) => journey.index >= a.from && journey.index <= a.to));
	const total = $derived(bundle.events.length);
	/** Từng hồi: độ rộng theo số sự kiện, phần đã đi (0..1). */
	const segments = $derived(
		(acts.length ? acts : [{ act: { id: 'all', title: '' }, from: 0, to: total - 1 }]).map((a) => ({
			id: a.act.id,
			title: a.act.title,
			size: a.to - a.from + 1,
			done: Math.min(Math.max((journey.progress - a.from + 1) / (a.to - a.from + 1), 0), 1)
		}))
	);
	const goNext = () => (next ? journey.next() : journey.goto(0));
</script>

<nav class="story-nav" class:compact aria-label={t('timeline')}>
	{#if compact}
		<div class="bar" aria-hidden="true"><span style:width="{((journey.index + 1) / total) * 100}%"></span></div>
		<div class="row">
			<button type="button" class="square" onclick={() => journey.prev()} disabled={!prev} aria-label={prev ? t('prevEvent', { t: prev.title }) : t('prevShort')}>
				<Icon name="chevron-left" size={22} />
			</button>
			<button type="button" class="square" onclick={onjourney} aria-label={t('openJourney')}>
				<Icon name="list" size={22} />
			</button>
			<button type="button" class="next" onclick={goNext}>
				<span class="label">
					<small>{next ? t('nextShort') : t('lastEvent')}</small>
					<strong>{next ? next.title : t('backToStart')}</strong>
				</span>
				<Icon name="chevron-right" size={22} />
			</button>
		</div>
	{:else}
		<button type="button" class="prev" onclick={() => journey.prev()} disabled={!prev}>
			<Icon name="chevron-left" size={20} />
			<span class="label">
				<small>{t('prevShort')}</small>
				<strong>{prev?.title ?? '—'}</strong>
			</span>
		</button>
		<div class="progress">
			<div class="caption">
				<span>{act?.act.title ?? ''}</span>
				<span>{next ? t('remaining', { n: journey.max - journey.index }) : t('lastEvent')}</span>
			</div>
			<div class="segments" style:grid-template-columns={segments.map((s) => `${s.size}fr`).join(' ')}>
				{#each segments as s (s.id)}
					<span class="seg" title={s.title}><span style:width="{s.done * 100}%"></span></span>
				{/each}
			</div>
		</div>
		<IconButton
			icon={journey.playing ? 'pause' : 'play'}
			iconFill={!journey.playing}
			label={journey.playing ? t('autoplayStop') : t('autoplay')}
			variant="soft"
			onclick={() => journey.toggle()}
		/>
		<button type="button" class="next" onclick={goNext}>
			<span class="label end">
				<small>{next ? t('nextShort') : t('lastEvent')}</small>
				<strong>{next ? next.title : t('backToStart')}</strong>
			</span>
			<Icon name="chevron-right" size={20} />
		</button>
	{/if}
</nav>

<style>
	.story-nav {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 16px;
		padding: 14px clamp(16px, 3vw, 32px) 18px;
		border-top: 1px solid var(--border);
		background: var(--surface);
	}
	button {
		font: inherit;
		cursor: pointer;
	}
	.prev,
	.next {
		display: flex;
		align-items: center;
		gap: 12px;
		min-height: 56px;
		padding: 0 16px;
		border-radius: 16px;
		text-align: left;
	}
	.prev {
		flex: 1 1 200px;
		min-width: 0;
		border: 1px solid var(--border);
		background: var(--surface);
		color: var(--text);
	}
	.prev:hover:not(:disabled) {
		background: var(--surface-2);
	}
	.prev:disabled {
		opacity: 0.45;
		cursor: default;
	}
	.next {
		flex: 1 1 240px;
		min-width: 0;
		justify-content: flex-end;
		border: 0;
		background: var(--accent);
		color: var(--on-accent);
		box-shadow: 0 8px 18px -10px color-mix(in srgb, var(--accent) 80%, transparent);
	}
	.next:hover {
		background: var(--accent-hover);
	}
	.label {
		display: flex;
		flex-direction: column;
		min-width: 0;
	}
	.label.end {
		align-items: flex-end;
		text-align: right;
	}
	.label small {
		font-size: 0.8125rem;
		opacity: 0.85;
	}
	.label strong {
		overflow: hidden;
		font-weight: 600;
		text-overflow: ellipsis;
		white-space: nowrap;
		max-width: 100%;
	}
	.progress {
		flex: 2 1 280px;
		display: flex;
		flex-direction: column;
		gap: 8px;
	}
	.caption {
		display: flex;
		justify-content: space-between;
		gap: 12px;
		font-size: 0.8125rem;
		color: var(--text-2);
	}
	.segments {
		display: grid;
		gap: 4px;
	}
	.seg {
		height: 8px;
		overflow: hidden;
		border-radius: 999px;
		background: var(--surface-3);
	}
	.seg span {
		display: block;
		height: 100%;
		border-radius: inherit;
		background: var(--accent);
		transition: width 0.4s var(--ease);
	}

	/* Điện thoại */
	.compact {
		flex-direction: column;
		align-items: stretch;
		gap: 10px;
		padding: 10px 16px calc(14px + env(safe-area-inset-bottom, 0px));
	}
	.bar {
		height: 4px;
		overflow: hidden;
		border-radius: 999px;
		background: var(--surface-3);
	}
	.bar span {
		display: block;
		height: 100%;
		background: var(--accent);
		transition: width 0.4s var(--ease);
	}
	.row {
		display: flex;
		gap: 10px;
	}
	.square {
		display: grid;
		place-items: center;
		flex: none;
		width: 56px;
		height: 56px;
		border: 1px solid var(--border);
		border-radius: 16px;
		background: var(--surface);
		color: var(--text);
	}
	.square:disabled {
		opacity: 0.4;
		cursor: default;
	}
	.compact .next {
		flex: 1;
		justify-content: space-between;
		padding: 0 14px 0 16px;
	}
	.compact .label small {
		font-size: 0.75rem;
	}
	.compact .label strong {
		font-size: 0.9375rem;
	}
</style>
