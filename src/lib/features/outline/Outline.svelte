<script lang="ts">
	import { tick } from 'svelte';
	import type { BookBundle } from '#lib/content/schema.ts';
	import { actRanges, refLabel } from '#lib/content/resolve.ts';
	import type { Journey } from '#lib/engine/journey.svelte.ts';
	import Icon from '#lib/ui/Icon.svelte';
	import { t } from '#lib/app/i18n.svelte.ts';

	/** Mục lục sự kiện theo hồi. Bấm một sự kiện để đi tới đó; onpick báo cho nơi chứa (vd đóng ngăn kéo). */
	let { bundle, journey, onpick }: { bundle: BookBundle; journey: Journey; onpick?: () => void } = $props();

	const acts = $derived(actRanges(bundle));
	const groups = $derived(
		acts.length
			? acts.map((a) => ({ id: a.act.id, title: a.act.title, from: a.from, to: a.to }))
			: [{ id: 'all', title: '', from: 0, to: bundle.events.length - 1 }]
	);
	const done = $derived(Math.round((journey.index / Math.max(journey.max, 1)) * 100));

	let list: HTMLOListElement;
	// Sự kiện đang đọc luôn nằm trong tầm nhìn của mục lục.
	$effect(() => {
		const i = journey.index;
		tick().then(() => list?.querySelector(`[data-i="${i}"]`)?.scrollIntoView({ block: 'nearest' }));
	});

	function pick(i: number) {
		journey.goto(i, i === journey.index + 1);
		onpick?.();
	}
</script>

<nav class="outline" aria-label={t('outlineLabel')}>
	<div class="head">
		<p class="eyebrow">{t('outline')}</p>
		<h2>{bundle.meta.title}</h2>
		<div class="progress" role="progressbar" aria-label={t('passed')} aria-valuenow={done} aria-valuemin={0} aria-valuemax={100}>
			<span style:width="{done}%"></span>
		</div>
		<p class="count">{t('eventOf', { i: journey.index + 1, n: bundle.events.length })}</p>
	</div>

	<ol class="groups" bind:this={list}>
		{#each groups as g, gi (g.id)}
			<li class="group">
				{#if g.title}
					<p class="act"><span>{gi + 1}</span>{g.title}</p>
				{/if}
				<ol>
					{#each bundle.events.slice(g.from, g.to + 1) as e, k (e.id)}
						{@const i = g.from + k}
						<li>
							<button
								type="button"
								class="item"
								class:current={i === journey.index}
								class:past={i < journey.index}
								data-i={i}
								aria-current={i === journey.index ? 'step' : undefined}
								onclick={() => pick(i)}
							>
								<span class="num">
									{#if i < journey.index}<Icon name="check" size={13} stroke={2.4} />{:else}{i + 1}{/if}
								</span>
								<span class="text">
									<span class="title">{e.title}</span>
									<span class="ref">{i === journey.index ? t('youAreHere') : refLabel(bundle.meta.abbr, e.refs)}</span>
								</span>
							</button>
						</li>
					{/each}
				</ol>
			</li>
		{/each}
	</ol>
</nav>

<style>
	.outline {
		display: flex;
		flex-direction: column;
		height: 100%;
		min-height: 0;
	}
	.head {
		padding: 1.25rem 1.25rem 1rem;
		border-bottom: 1px solid var(--border);
	}
	.eyebrow {
		margin: 0 0 0.25rem;
		font: 600 0.6875rem/1.3 var(--font-ui);
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--text-3);
	}
	h2 {
		margin: 0 0 0.875rem;
		font: 650 1.125rem/1.3 var(--font-serif);
	}
	.progress {
		height: 6px;
		overflow: hidden;
		border-radius: 999px;
		background: var(--surface-3);
	}
	.progress span {
		display: block;
		height: 100%;
		border-radius: inherit;
		background: linear-gradient(90deg, var(--accent), color-mix(in srgb, var(--accent) 60%, var(--fire)));
		transition: width 0.4s var(--ease);
	}
	.count {
		margin: 0.5rem 0 0;
		font: 500 0.75rem/1.3 var(--font-ui);
		color: var(--text-3);
		font-variant-numeric: tabular-nums;
	}
	ol {
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.groups {
		flex: 1;
		overflow-y: auto;
		padding: 0.5rem 0.625rem 1.5rem;
		scrollbar-width: thin;
	}
	.act {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		margin: 1rem 0.625rem 0.375rem;
		font: 600 0.75rem/1.3 var(--font-ui);
		color: var(--text-2);
	}
	.act span {
		display: grid;
		place-items: center;
		width: 20px;
		height: 20px;
		border-radius: 6px;
		background: var(--surface-2);
		color: var(--text-3);
		font-size: 0.6875rem;
	}
	.item {
		display: flex;
		align-items: flex-start;
		gap: 0.625rem;
		width: 100%;
		padding: 0.5rem 0.625rem;
		border: 0;
		border-radius: var(--radius);
		background: transparent;
		text-align: left;
		cursor: pointer;
		transition: background-color 0.15s;
	}
	.item:hover {
		background: var(--surface-2);
	}
	.num {
		display: grid;
		place-items: center;
		flex: none;
		width: 24px;
		height: 24px;
		margin-top: 1px;
		border-radius: 50%;
		background: var(--surface-2);
		color: var(--text-3);
		font: 600 0.6875rem/1 var(--font-ui);
		font-variant-numeric: tabular-nums;
	}
	.past .num {
		background: var(--accent-soft);
		color: var(--accent-text);
	}
	.current {
		background: var(--accent-soft);
	}
	.current:hover {
		background: var(--accent-soft);
	}
	.current .num {
		background: var(--accent);
		color: var(--on-accent);
		box-shadow: 0 0 0 3px color-mix(in srgb, var(--fire) 45%, transparent);
	}
	.text {
		display: flex;
		flex-direction: column;
		min-width: 0;
	}
	.title {
		font: 500 0.875rem/1.35 var(--font-ui);
		color: var(--text);
	}
	.current .title {
		font-weight: 600;
		color: var(--accent-text);
	}
	.ref {
		font: 400 0.75rem/1.4 var(--font-ui);
		color: var(--text-3);
	}
</style>
