<script lang="ts">
	import type { BookBundle } from '#lib/content/schema.ts';
	import { actRanges, placeOf, refLabel } from '#lib/content/resolve.ts';
	import type { Journey } from '#lib/engine/journey.svelte.ts';
	import { t } from '#lib/app/i18n.svelte.ts';
	import Icon from '#lib/ui/Icon.svelte';

	/**
	 * Thẻ của chế độ Câu chuyện: sự kiện đang xem nói bằng lời dễ hiểu (ở đâu, ai có mặt),
	 * một câu Kinh Thánh trích làm điểm nhấn, và lối sang chế độ Đọc.
	 */
	let {
		bundle,
		journey,
		text,
		translation,
		onread,
		compact = false
	}: {
		bundle: BookBundle;
		journey: Journey;
		/** Văn bản theo bản dịch đang chọn (để trích câu). */
		text: string[][];
		/** Tên ngắn của bản dịch, ghi dưới câu trích. */
		translation: string;
		onread: () => void;
		compact?: boolean;
	} = $props();

	const CERTAINTY = {
		high: () => '',
		medium: () => '',
		low: () => t('certLow').toLowerCase(),
		region: () => t('certRegion').toLowerCase()
	};
	const event = $derived(bundle.events[journey.index]);
	const place = $derived(placeOf(bundle, event, journey.hypothesis));
	const acts = $derived(actRanges(bundle));
	const act = $derived(acts.find((a) => journey.index >= a.from && journey.index <= a.to));
	const people = $derived(event.characters.map((id) => bundle.characters[id]?.name).filter(Boolean).join(', '));
	/** Số câu của sự kiện. */
	const verseCount = $derived(
		event.refs.reduce((n, r) => n + (r.v ? r.v[1] - r.v[0] + 1 : (text[r.c - 1]?.length ?? 0)), 0)
	);
	/** Câu trích: câu ở giữa đoạn đầu tiên của sự kiện, thường là lúc câu chuyện lên cao trào. */
	const quote = $derived.by(() => {
		const r = event.refs[0];
		const [a, b] = r.v ?? [1, text[r.c - 1]?.length ?? 1];
		const v = Math.floor((a + b) / 2);
		const s = text[r.c - 1]?.[v - 1];
		// Câu giữa đoạn thường nối tiếp câu trước (bắt đầu bằng chữ thường): viết hoa chữ đầu khi trích riêng.
		return s ? { text: s.charAt(0).toLocaleUpperCase() + s.slice(1), ref: `${bundle.meta.abbr} ${r.c}:${v}` } : null;
	});
</script>

<article class="story-card" class:compact aria-live="polite">
	<div class="eyebrow">
		{#if act && acts.length > 1}<span class="act">{act.act.title}</span>{/if}
		<span class="count">{t('eventOf', { i: journey.index + 1, n: bundle.events.length })}</span>
	</div>
	<h1>{event.title}</h1>
	<p class="summary">{event.summary}</p>

	{#if compact}
		<p class="meta">{[place?.name, people].filter(Boolean).join(' · ')}</p>
	{:else}
		<dl>
			{#if place}
				<dt>{t('where')}</dt>
				<dd>
					{place.name}
					{#if CERTAINTY[place.certainty]()}<span class="soft"> · {CERTAINTY[place.certainty]()}</span>{/if}
				</dd>
			{/if}
			{#if people}
				<dt>{t('who')}</dt>
				<dd>{people}</dd>
			{/if}
			<dt>{t('passage')}</dt>
			<dd>{refLabel(bundle.meta.abbr, event.refs)}</dd>
		</dl>
		{#if quote}
			<figure>
				<blockquote>“{quote.text}”</blockquote>
				<figcaption>{quote.ref} · {translation}</figcaption>
			</figure>
		{/if}
	{/if}

	<button type="button" class="read" onclick={onread}>
		<Icon name="book-open" size={18} />
		{compact ? `${t('readThis')} · ${refLabel(bundle.meta.abbr, event.refs)}` : t('readAll', { n: verseCount })}
	</button>
</article>

<style>
	.story-card {
		display: flex;
		flex-direction: column;
		gap: 18px;
		min-height: 100%;
		box-sizing: border-box;
		padding: 28px;
	}
	.eyebrow {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 8px;
		font-size: 0.875rem;
	}
	.act {
		padding: 6px 12px;
		border-radius: 999px;
		background: var(--accent-soft);
		color: var(--accent-text);
		font-weight: 600;
	}
	.count {
		color: var(--text-2);
		font-variant-numeric: tabular-nums;
	}
	h1 {
		margin: 0;
		font: 700 2.5rem/1.12 var(--font-serif);
		letter-spacing: -0.015em;
		text-wrap: balance;
	}
	.summary {
		margin: 0;
		font-size: 1.125rem;
		line-height: 1.6;
		color: var(--text);
		text-wrap: pretty;
	}
	dl {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		gap: 10px 16px;
		margin: 0;
		font-size: 0.9375rem;
	}
	dt {
		color: var(--text-2);
	}
	dd {
		margin: 0;
		font-weight: 600;
	}
	.soft {
		font-weight: 400;
		color: var(--text-2);
	}
	figure {
		margin: 0;
		padding: 18px 20px;
		border-radius: 18px;
		background: var(--bg);
	}
	blockquote {
		margin: 0;
		font: 400 1.125rem/1.65 var(--font-reading);
	}
	figcaption {
		margin-top: 8px;
		font-size: 0.875rem;
		color: var(--text-2);
	}
	.read {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 10px;
		min-height: 52px;
		margin-top: auto;
		border: 1px solid var(--border-strong);
		border-radius: 16px;
		background: var(--surface);
		color: var(--text);
		font: 600 1rem var(--font-ui);
		cursor: pointer;
		transition: background-color 0.15s;
	}
	.read:hover {
		background: var(--surface-2);
	}
	.meta {
		margin: 0;
		font-size: 0.875rem;
		line-height: 1.5;
		color: var(--text-2);
	}
	.compact {
		gap: 12px;
		padding: 18px 20px 16px;
	}
	.compact h1 {
		font-size: 1.75rem;
	}
	.compact .summary {
		font-size: 1rem;
		line-height: 1.55;
	}
	.compact .read {
		min-height: 48px;
		margin-top: 4px;
		border-radius: 14px;
		font-size: 0.9375rem;
	}
	.compact .act {
		padding: 5px 10px;
	}
	.compact .eyebrow {
		justify-content: space-between;
		font-size: 0.8125rem;
	}
</style>
