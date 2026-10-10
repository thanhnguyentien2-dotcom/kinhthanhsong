<script lang="ts">
	import type { Hypothesis } from '#lib/content/schema.ts';
	import type { Journey } from '#lib/engine/journey.svelte.ts';
	import Icon from '#lib/ui/Icon.svelte';
	import Popover from '#lib/ui/Popover.svelte';
	import { t } from '#lib/app/i18n.svelte.ts';

	/** Chọn giả thuyết tuyến đường. Giả thuyết đổi cả địa điểm lẫn đường đi trên bản đồ. */
	let { hypotheses, journey }: { hypotheses: Hypothesis[]; journey: Journey } = $props();
	const active = $derived(hypotheses.find((h) => h.id === journey.hypothesis) ?? hypotheses[0]);
</script>

{#if hypotheses.length > 1}
	<Popover align="end" width={300}>
		{#snippet trigger({ open, toggle, id })}
			<button type="button" class="chip" aria-expanded={open} aria-controls={id} aria-haspopup="true" onclick={toggle}>
				<Icon name="route" size={16} />
				<span>{active.label}</span>
				<Icon name="chevron-down" size={14} />
			</button>
		{/snippet}
		{#snippet children({ close })}
			<p class="title">{t('routes')}</p>
			<div role="radiogroup" aria-label={t('routes')}>
				{#each hypotheses as h (h.id)}
					<button
						type="button"
						role="radio"
						aria-checked={journey.hypothesis === h.id}
						class="option"
						onclick={() => {
							journey.hypothesis = h.id;
							close();
						}}
					>
						<span class="dot" aria-hidden="true"></span>
						<span class="text">
							<strong>{h.label}</strong>
							<small>{h.description}</small>
						</span>
					</button>
				{/each}
			</div>
		{/snippet}
	</Popover>
{/if}

<style>
	.chip {
		display: inline-flex;
		align-items: center;
		gap: 0.375rem;
		height: 36px;
		padding: 0 0.75rem;
		border: 1px solid var(--border);
		border-radius: 999px;
		background: color-mix(in srgb, var(--surface) 92%, transparent);
		box-shadow: var(--shadow);
		backdrop-filter: blur(8px);
		color: var(--text);
		font: 500 0.8125rem/1 var(--font-ui);
		cursor: pointer;
	}
	.chip :global(.icon:first-child) {
		color: var(--accent);
	}
	.chip:hover {
		background: var(--surface);
	}
	.title {
		margin: 0.375rem 0.625rem 0.5rem;
		font: 600 0.75rem/1.3 var(--font-ui);
		color: var(--text-3);
	}
	.option {
		display: flex;
		gap: 0.75rem;
		width: 100%;
		padding: 0.625rem;
		border: 0;
		border-radius: var(--radius);
		background: transparent;
		text-align: left;
		cursor: pointer;
	}
	.option:hover {
		background: var(--surface-2);
	}
	.dot {
		flex: none;
		width: 18px;
		height: 18px;
		margin-top: 1px;
		border: 2px solid var(--border-strong);
		border-radius: 50%;
	}
	.option[aria-checked='true'] .dot {
		border: 5px solid var(--accent);
	}
	.text {
		display: flex;
		flex-direction: column;
		gap: 0.125rem;
	}
	strong {
		font: 600 0.875rem/1.3 var(--font-ui);
	}
	small {
		font: 400 0.8125rem/1.45 var(--font-ui);
		color: var(--text-2);
	}
</style>
