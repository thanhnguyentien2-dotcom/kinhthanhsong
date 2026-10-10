<script lang="ts">
	import { onMount, type Snippet } from 'svelte';
	import { t } from '#lib/app/i18n.svelte.ts';
	import type { BookBundle } from '#lib/content/schema.ts';
	import { actRanges, placeOf, refLabel } from '#lib/content/resolve.ts';
	import type { Journey } from '#lib/engine/journey.svelte.ts';
	import Icon from '#lib/ui/Icon.svelte';
	import IconButton from '#lib/ui/IconButton.svelte';

	/** Đầu khung đọc: sự kiện đang đọc, nơi xảy ra, ai có mặt. Thu gọn được (nhớ cục bộ). */
	let { bundle, journey, extra }: { bundle: BookBundle; journey: Journey; extra?: Snippet } = $props();

	const event = $derived(bundle.events[journey.index]);
	const place = $derived(placeOf(bundle, event, journey.hypothesis));
	const acts = $derived(actRanges(bundle));
	const actNo = $derived(acts.findIndex((a) => journey.index >= a.from && journey.index <= a.to));
	const CERTAINTY = {
		high: () => t('certHigh'),
		medium: () => t('certMedium'),
		low: () => t('certLow'),
		region: () => t('certRegion')
	};
	const initials = (name: string) =>
		name
			.replace(/^(Dân|Vua|Thầy|The|King)\s+/i, '')
			.split(/[\s-]+/)
			.filter(Boolean)
			.slice(0, 2)
			.map((w) => w[0])
			.join('')
			.toUpperCase();
	/** Màu ảnh đại diện ổn định theo id, chọn từ vài sắc độ dịu. */
	const hue = (id: string) => [...id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 7);

	const KEY = 'event-card-collapsed';
	let collapsed = $state(false);
	onMount(() => {
		try {
			collapsed = localStorage.getItem(KEY) === '1';
		} catch {}
	});
	function toggle() {
		collapsed = !collapsed;
		try {
			localStorage.setItem(KEY, collapsed ? '1' : '0');
		} catch {}
	}
</script>

<header class="event" class:collapsed aria-live="polite">
	<div class="top">
		{#if actNo >= 0 && acts.length > 1}
			<span class="act">{t('act', { n: actNo + 1 })} · {acts[actNo].act.title}</span>
		{:else}
			<span class="act">{t('event', { n: journey.index + 1 })}</span>
		{/if}
		<span class="ref">{refLabel(bundle.meta.abbr, event.refs)}</span>
		{@render extra?.()}
		<IconButton
			icon="chevron-up"
			size="sm"
			label={collapsed ? t('expand') : t('collapse')}
			aria-expanded={!collapsed}
			onclick={toggle}
			class="fold"
		/>
	</div>
	<h2>{event.title}</h2>
	{#if !collapsed}
		<p class="summary">{event.summary}</p>
		<div class="meta">
			{#if place}
				<span class="chip place" title="{CERTAINTY[place.certainty]()}{place.note ? `. ${place.note}` : ''}">
					<Icon name="pin" size={15} />
					{place.name}
					{#if place.certainty === 'low' || place.certainty === 'region'}<em>· {CERTAINTY[place.certainty]().toLowerCase()}</em>{/if}
				</span>
			{/if}
			{#each event.characters as id (id)}
				{@const c = bundle.characters[id]}
				<span class="chip person" title={c.summary}>
					<span class="avatar" style:--h={hue(id)}>{initials(c.name)}</span>
					{c.name}
				</span>
			{/each}
		</div>
	{/if}
</header>

<style>
	.event {
		padding: 1.25rem 1.5rem 1rem;
	}
	.top {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		margin-bottom: 0.5rem;
	}
	.act {
		overflow: hidden;
		padding: 0.25rem 0.625rem;
		border-radius: 999px;
		background: var(--accent-soft);
		color: var(--accent-text);
		font: 600 0.75rem/1.3 var(--font-ui);
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.ref {
		margin-left: auto;
		font: 500 0.8125rem/1.3 var(--font-ui);
		color: var(--text-3);
		white-space: nowrap;
		font-variant-numeric: tabular-nums;
	}
	.top :global(.fold) {
		margin: -4px -8px -4px -4px;
		transition: transform 0.2s var(--ease);
	}
	.collapsed .top :global(.fold) {
		transform: rotate(180deg);
	}
	h2 {
		margin: 0;
		font: 650 1.75rem/1.2 var(--font-serif);
		letter-spacing: -0.015em;
		color: var(--text);
		text-wrap: balance;
	}
	.collapsed h2 {
		overflow: hidden;
		font-size: 1.25rem;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.summary {
		margin: 0.5rem 0 0.875rem;
		font: 400 0.9375rem/1.55 var(--font-ui);
		color: var(--text-2);
		text-wrap: pretty;
	}
	.meta {
		display: flex;
		flex-wrap: wrap;
		gap: 0.375rem;
	}
	.chip {
		display: inline-flex;
		align-items: center;
		gap: 0.375rem;
		min-height: 30px;
		padding: 0.25rem 0.75rem 0.25rem 0.5rem;
		border: 1px solid var(--border);
		border-radius: 999px;
		background: var(--surface);
		font: 500 0.8125rem/1.2 var(--font-ui);
		color: var(--text);
		cursor: default;
	}
	.place :global(.icon) {
		color: var(--fire);
	}
	.place em {
		font-style: normal;
		color: var(--text-3);
	}
	.person {
		padding-left: 0.25rem;
	}
	.avatar {
		display: grid;
		place-items: center;
		width: 22px;
		height: 22px;
		border-radius: 50%;
		background: hsl(var(--h) 55% 88%);
		color: hsl(var(--h) 45% 30%);
		font: 700 0.625rem/1 var(--font-ui);
		letter-spacing: 0.02em;
	}
	:global([data-theme='dark']) .avatar {
		background: hsl(var(--h) 30% 26%);
		color: hsl(var(--h) 60% 82%);
	}
	@media (prefers-color-scheme: dark) {
		:global(:root:not([data-theme='light'])) .avatar {
			background: hsl(var(--h) 30% 26%);
			color: hsl(var(--h) 60% 82%);
		}
	}
	@media (max-width: 767px) {
		.event {
			padding: 1rem 1.125rem 0.75rem;
		}
		h2 {
			font-size: 1.5rem;
		}
	}
</style>
