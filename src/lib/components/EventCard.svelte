<script lang="ts">
	import { onMount } from 'svelte';
	import type { BookBundle } from '#lib/content/schema.ts';
	import { placeOf, refLabel } from '#lib/content/resolve.ts';
	import type { Journey } from '#lib/engine/journey.svelte.ts';

	let { bundle, journey, abbr }: { bundle: BookBundle; journey: Journey; abbr: string } = $props();

	const event = $derived(bundle.events[journey.index]);
	const place = $derived(placeOf(bundle, event, journey.hypothesis));
	const CERTAINTY: Record<string, string> = {
		high: 'vị trí khá chắc chắn',
		medium: 'có ứng viên chính',
		low: 'vị trí phỏng đoán',
		region: 'cả một vùng'
	};

	// Nhớ trạng thái thu gọn cho lần mở sau; storage có thể bị chặn nên bọc try/catch.
	const KEY = 'event-card-collapsed';
	let collapsed = $state(false);
	// Đọc sau khi hydrate để khớp với HTML prerender.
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

<article class="card" class:collapsed aria-live="polite">
	<div class="head">
		<p class="step">{journey.index + 1}/{bundle.events.length}<span>{refLabel(abbr, event.refs)}</span></p>
		<button class="fold" onclick={toggle} aria-expanded={!collapsed} aria-controls="event-detail" aria-label={collapsed ? 'Mở rộng thẻ sự kiện' : 'Thu gọn thẻ sự kiện'} title={collapsed ? 'Mở rộng' : 'Thu gọn'}>
			<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 15l6-6 6 6" /></svg>
		</button>
	</div>
	<h2>{event.title}</h2>
	<div class="detail" id="event-detail" hidden={collapsed}>
	<p class="summary">{event.summary}</p>
	{#if place}
		<p class="place">
			<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></svg>
			<span><strong>{place.name}</strong>, {CERTAINTY[place.certainty]}{place.note ? `. ${place.note}` : ''}</span>
		</p>
	{/if}
	{#if event.characters.length}
		<ul class="people" aria-label="Nhân vật">
			{#each event.characters as id (id)}
				{@const c = bundle.characters[id]}
				<li title={c.summary}>{c.name}</li>
			{/each}
		</ul>
	{/if}
	</div>
</article>

<style>
	.card {
		padding: 1rem 1.25rem 1.125rem;
		border-bottom: 1px solid var(--line);
		/* Nền bán trong suốt: văn bản Kinh Thánh cuộn bên dưới vẫn thấy được. */
		background: color-mix(in srgb, var(--panel) 82%, transparent);
		backdrop-filter: blur(1.5px);
		-webkit-backdrop-filter: blur(1.5px);
		box-shadow: 0 6px 16px -10px rgb(0 0 0 / 0.35);
	}
	.card.collapsed {
		padding-block: 0.5rem 0.625rem;
		background: color-mix(in srgb, var(--panel) 72%, transparent);
	}
	.card.collapsed h2 {
		margin: 0;
		font-size: 1.0625rem;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}
	.head {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		margin: 0 0 0.25rem;
	}
	.fold {
		display: grid;
		place-items: center;
		flex: none;
		width: 32px;
		height: 32px;
		margin: -6px -8px -6px 0;
		border: 0;
		border-radius: 999px;
		background: transparent;
		color: var(--muted);
		cursor: pointer;
	}
	.fold:hover {
		background: var(--hover);
		color: var(--ink);
	}
	.fold:focus-visible {
		outline: 2px solid var(--tekhelet);
	}
	.fold svg {
		width: 20px;
		height: 20px;
		fill: none;
		stroke: currentColor;
		stroke-width: 2;
		stroke-linecap: round;
		stroke-linejoin: round;
		transition: transform 0.2s;
	}
	.collapsed .fold svg {
		transform: rotate(180deg);
	}
	.step {
		flex: 1;
		display: flex;
		justify-content: space-between;
		gap: 0.75rem;
		margin: 0;
		font: 500 0.8125rem/1.4 var(--ui);
		color: var(--muted);
		font-variant-numeric: tabular-nums;
	}
	h2 {
		margin: 0 0 0.375rem;
		font: 600 1.5rem/1.2 var(--serif);
		color: var(--ink);
	}
	.summary {
		margin: 0 0 0.625rem;
		font: 400 0.9375rem/1.5 var(--ui);
		color: var(--ink-soft);
	}
	.place {
		display: flex;
		gap: 0.375rem;
		margin: 0 0 0.625rem;
		font: 400 0.8125rem/1.45 var(--ui);
		color: var(--muted);
	}
	.place svg {
		flex: none;
		width: 16px;
		height: 16px;
		margin-top: 1px;
		fill: none;
		stroke: var(--fire);
		stroke-width: 2;
	}
	.place strong {
		color: var(--ink);
		font-weight: 600;
	}
	.people {
		display: flex;
		flex-wrap: wrap;
		gap: 0.375rem;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.people li {
		padding: 0.1875rem 0.625rem;
		border-radius: 999px;
		background: var(--chip);
		font: 500 0.8125rem/1.4 var(--ui);
		color: var(--ink);
	}
	@media (prefers-reduced-motion: reduce) {
		.fold svg {
			transition: none;
		}
	}
</style>
