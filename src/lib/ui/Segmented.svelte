<script lang="ts" generics="T extends string">
	import Icon, { type IconName } from './Icon.svelte';

	/** Nhóm nút chọn một trong vài giá trị (radiogroup). */
	let {
		options,
		value,
		onchange,
		label,
		size = 'md',
		full = false
	}: {
		options: { value: T; label: string; icon?: IconName }[];
		value: T;
		onchange: (v: T) => void;
		label: string;
		size?: 'sm' | 'md';
		full?: boolean;
	} = $props();

	function key(e: KeyboardEvent) {
		const i = options.findIndex((o) => o.value === value);
		const d = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
		if (!d) return;
		e.preventDefault();
		const next = options[(i + d + options.length) % options.length];
		onchange(next.value);
		(e.currentTarget as HTMLElement).querySelector<HTMLElement>(`[data-v="${next.value}"]`)?.focus();
	}
</script>

<div class="seg {size}" class:full role="radiogroup" aria-label={label} tabindex="-1" onkeydown={key}>
	{#each options as o (o.value)}
		<button
			type="button"
			role="radio"
			data-v={o.value}
			aria-checked={o.value === value}
			tabindex={o.value === value ? 0 : -1}
			class:on={o.value === value}
			onclick={() => onchange(o.value)}
		>
			{#if o.icon}<Icon name={o.icon} size={size === 'sm' ? 15 : 17} />{/if}
			<span>{o.label}</span>
		</button>
	{/each}
</div>

<style>
	.seg {
		display: inline-flex;
		gap: 2px;
		padding: 3px;
		border-radius: 999px;
		background: var(--surface-2);
	}
	.seg.full {
		display: flex;
	}
	.full button {
		flex: 1;
	}
	button {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 0.375rem;
		min-height: 32px;
		padding: 0 0.875rem;
		border: 0;
		border-radius: 999px;
		background: transparent;
		color: var(--text-2);
		font: 500 0.8125rem/1 var(--font-ui);
		white-space: nowrap;
		cursor: pointer;
		transition:
			background-color 0.15s,
			color 0.15s,
			box-shadow 0.15s;
	}
	.sm button {
		min-height: 28px;
		padding: 0 0.625rem;
		font-size: 0.75rem;
	}
	button:hover {
		color: var(--text);
	}
	button.on {
		background: var(--surface);
		color: var(--text);
		box-shadow: var(--shadow-sm), 0 0 0 1px var(--border);
	}
</style>
