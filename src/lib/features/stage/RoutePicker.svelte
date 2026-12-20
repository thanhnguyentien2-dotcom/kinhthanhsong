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
	<Popover align="end" width={300} menu>
		{#snippet trigger({ open, toggle, id })}
			<button type="button" class="chip" aria-expanded={open} aria-controls={id} aria-haspopup="true" title={t('routes')} onclick={toggle}>
				<span class="key" aria-hidden="true"></span>
				<span class="name">{active.label}</span>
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
	/* Nút: một dòng chú giải bản đồ viết bên lề (nét màu đường đi + tên tuyến). Nền giấy đặc để nổi trên bản đồ vẫn đọc rõ. */
	.chip {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		min-width: 0;
		max-width: 100%;
		min-height: 36px;
		padding: 0 0.625rem 0 0.75rem;
		border: 1px solid var(--border-strong);
		border-radius: 3px;
		background: var(--surface);
		color: var(--text);
		cursor: pointer;
		position: relative;
		transition: border-color 0.15s;
	}
	/* Vùng chạm 44px. */
	.chip::after {
		content: '';
		position: absolute;
		inset: -5px 0;
	}
	/* Chú giải: đúng nét xanh của đường đi trên bản đồ. */
	.key {
		flex: none;
		width: 18px;
		border-top: 3px solid var(--accent);
		border-radius: 2px;
	}
	.name {
		overflow: hidden;
		font: italic 500 0.9375rem/1.3 var(--font-serif);
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.chip :global(.icon) {
		color: var(--text-2);
	}
	.chip:hover,
	.chip[aria-expanded='true'] {
		border-color: var(--text);
	}
	.chip:focus-visible {
		outline: 2px solid var(--text);
		outline-offset: 2px;
	}
	.title {
		margin: 0;
		padding: 0.875rem 1rem 0.625rem;
		border-bottom: 1px solid var(--border);
		font: 600 0.6875rem/1.5 var(--font-ui);
		letter-spacing: 0.16em;
		text-transform: uppercase;
		color: var(--rubric);
	}
	.option {
		display: flex;
		gap: 0.75rem;
		width: 100%;
		padding: 0.75rem 1rem;
		border: 0;
		border-top: 1px solid var(--border);
		background: transparent;
		color: var(--text);
		text-align: left;
		cursor: pointer;
	}
	.option:first-child {
		border-top: 0;
	}
	.option:hover {
		background: var(--surface-2);
	}
	.option:hover strong {
		text-decoration: underline;
		text-decoration-thickness: 1px;
		text-underline-offset: 0.2em;
	}
	.option:focus-visible {
		outline: 2px solid var(--text);
		outline-offset: -2px;
	}
	/* Dấu chọn: chấm rỗng, mục đang chọn là chấm mực. */
	.dot {
		flex: none;
		width: 11px;
		height: 11px;
		margin-top: 0.3125rem;
		border: 1.5px solid var(--text-2);
		border-radius: 50%;
	}
	.option[aria-checked='true'] .dot {
		border-color: var(--text);
		background: var(--text);
	}
	.text {
		display: flex;
		flex-direction: column;
		gap: 0.1875rem;
		min-width: 0;
	}
	strong {
		font: 500 1rem/1.3 var(--font-serif);
	}
	.option[aria-checked='true'] strong {
		font-weight: 700;
	}
	small {
		font: italic 400 0.875rem/1.5 var(--font-serif);
		color: var(--text-2);
		text-wrap: pretty;
	}
</style>
