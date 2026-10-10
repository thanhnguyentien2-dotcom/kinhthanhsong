<script lang="ts">
	import type { Hypothesis } from '#lib/content/schema.ts';
	import type { Journey } from '#lib/engine/journey.svelte.ts';

	let { hypotheses, journey }: { hypotheses: Hypothesis[]; journey: Journey } = $props();
	const active = $derived(hypotheses.find((h) => h.id === journey.hypothesis));
</script>

{#if hypotheses.length > 1}
	<div class="switch">
		<div class="seg" role="radiogroup" aria-label="Giả thuyết tuyến đường">
			{#each hypotheses as h (h.id)}
				<button
					role="radio"
					aria-checked={journey.hypothesis === h.id}
					class:on={journey.hypothesis === h.id}
					onclick={() => (journey.hypothesis = h.id)}>{h.label}</button
				>
			{/each}
		</div>
		{#if active}<p>{active.description}</p>{/if}
	</div>
{/if}

<style>
	.switch {
		position: absolute;
		top: 10px;
		left: 10px;
		z-index: 6;
		max-width: min(320px, calc(100% - 70px));
		padding: 6px;
		border: 1px solid var(--gold-soft);
		border-radius: 10px;
		background: color-mix(in srgb, var(--panel) 94%, transparent);
		box-shadow: 0 6px 18px -6px rgb(30 16 6 / 0.4);
		backdrop-filter: blur(6px);
	}
	.seg {
		display: flex;
		gap: 2px;
		padding: 2px;
		border-radius: 8px;
		background: var(--chip);
	}
	button {
		flex: 1;
		padding: 0.375rem 0.625rem;
		border: 0;
		border-radius: 6px;
		background: transparent;
		font: 500 0.875rem/1.2 var(--serif);
		color: var(--ink-soft);
		cursor: pointer;
		white-space: nowrap;
	}
	button.on {
		background: var(--panel);
		color: var(--rubric);
		font-weight: 600;
		box-shadow: 0 1px 2px rgb(30 16 6 / 0.2);
	}
	p {
		margin: 0.375rem 0.25rem 0.125rem;
		font: italic 0.8125rem/1.45 var(--serif);
		color: var(--muted);
	}
	@media (max-width: 860px) {
		p {
			display: none;
		}
		.switch {
			padding: 4px;
		}
	}
</style>
