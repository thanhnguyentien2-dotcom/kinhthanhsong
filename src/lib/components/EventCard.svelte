<script lang="ts">
	import { onMount } from 'svelte';
	import type { BookBundle } from '#lib/content/schema.ts';
	import { placeOf, refLabel } from '#lib/content/resolve.ts';
	import type { Journey } from '#lib/engine/journey.svelte.ts';

	let { bundle, journey, abbr, hasExplain = false }: { bundle: BookBundle; journey: Journey; abbr: string; hasExplain?: boolean } = $props();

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
	let hydrated = $state(false);
	// Đọc sau khi hydrate để khớp với HTML prerender.
	onMount(() => {
		try {
			collapsed = localStorage.getItem(KEY) === '1';
		} catch {}
		hydrated = true;
	});
	function toggle() {
		collapsed = !collapsed;
		try {
			localStorage.setItem(KEY, collapsed ? '1' : '0');
		} catch {}
	}
</script>

<article class="card" class:collapsed class:pending={!hydrated} aria-live="polite">
	<div class="head">
		<p class="step"><span class="num">Sự kiện {journey.index + 1}<small> / {bundle.events.length}</small></span><span class="ref">{refLabel(abbr, event.refs)}</span></p>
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
		position: relative;
		padding: 1.125rem 1.75rem 1.25rem;
	}
	/* Hoa văn ngăn cách giữa phần mở đầu và văn bản. */
	.card::after {
		content: '';
		position: absolute;
		left: 1.75rem;
		right: 1.75rem;
		bottom: 0;
		height: 12px;
		transform: translateY(50%);
		background:
			radial-gradient(circle, var(--gold) 0 2px, transparent 2.5px) center / 12px 12px no-repeat,
			linear-gradient(var(--gold-soft), var(--gold-soft)) left center / calc(50% - 14px) 1px no-repeat,
			linear-gradient(var(--gold-soft), var(--gold-soft)) right center / calc(50% - 14px) 1px no-repeat;
		pointer-events: none;
	}
	.card.collapsed {
		padding-block: 0.5rem 0.75rem;
	}
	.card.collapsed h2 {
		margin: 0;
		font-size: 1.125rem;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}
	.head {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		margin: 0 0 0.375rem;
	}
	.fold {
		display: grid;
		place-items: center;
		flex: none;
		width: 32px;
		height: 32px;
		margin: -6px -10px -6px 0;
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
	.fold svg {
		width: 18px;
		height: 18px;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.75;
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
		align-items: baseline;
		gap: 0.75rem;
		margin: 0;
		font-variant-numeric: oldstyle-nums;
	}
	.num {
		font: 600 0.75rem/1.4 var(--ui);
		letter-spacing: 0.12em;
		text-transform: uppercase;
		color: var(--rubric);
	}
	.num small {
		font-size: inherit;
		font-weight: 400;
		color: var(--muted);
	}
	.ref {
		font: italic 400 0.875rem/1.4 var(--serif);
		color: var(--muted);
	}
	h2 {
		margin: 0 0 0.5rem;
		font: 600 1.875rem/1.12 var(--serif);
		font-variation-settings: 'opsz' 60;
		letter-spacing: -0.01em;
		color: var(--ink);
		text-wrap: balance;
	}
	.summary {
		margin: 0 0 0.75rem;
		font: italic 400 1rem/1.5 var(--serif);
		color: var(--ink-soft);
		text-wrap: pretty;
	}
	.place {
		display: flex;
		gap: 0.375rem;
		margin: 0 0 0.5rem;
		font: 400 0.8125rem/1.45 var(--ui);
		color: var(--muted);
	}
	.place svg {
		flex: none;
		width: 15px;
		height: 15px;
		margin-top: 2px;
		fill: none;
		stroke: var(--rubric);
		stroke-width: 1.75;
	}
	.place strong {
		color: var(--ink);
		font-weight: 600;
	}
	/* Nhân vật: chữ hoa nhỏ ngăn bằng dấu chấm giữa, thay cho chip. */
	.people {
		display: flex;
		flex-wrap: wrap;
		gap: 0 0.25rem;
		margin: 0;
		padding: 0;
		list-style: none;
		font: 500 0.9375rem/1.5 var(--serif);
		font-variant-caps: small-caps;
		letter-spacing: 0.04em;
		color: var(--ink-soft);
	}
	.people li {
		cursor: help;
	}
	.people li + li::before {
		content: '·';
		margin-right: 0.25rem;
		color: var(--gold);
	}
	@media (prefers-reduced-motion: reduce) {
		.fold svg {
			transition: none;
		}
	}
	@media (max-width: 860px), (max-width: 1100px) and (max-height: 500px) and (orientation: landscape) {
		.card { padding: 0.625rem 1rem 0.875rem; }
		.card::after { left: 1rem; right: 1rem; }
		h2 { font-size: 1.375rem; margin-bottom: 0.25rem; }
		.summary { font-size: 0.9375rem; margin-bottom: 0.5rem; display: -webkit-box; -webkit-line-clamp: 2; line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
		.people { font-size: 0.875rem; }
		.card.pending { padding-block: 0.5rem 0.75rem; }
		.pending .detail { display: none; }
		.pending h2 { margin: 0; font-size: 1.125rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
	}
</style>
