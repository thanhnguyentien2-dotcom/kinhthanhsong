<script lang="ts" generics="T extends string">
	import Icon, { type IconName } from './Icon.svelte';

	/**
	 * Nhóm nút chọn một trong vài giá trị (radiogroup), dáng một dải nhãn in: khung mực, mục đang chọn tô mực.
	 * Nền đặc nên đặt trên giấy hay nổi trên tranh, bản đồ đều đọc rõ.
	 */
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
		max-width: 100%;
		padding: 3px;
		border: 1px solid var(--border);
		border-radius: 11px;
		background: var(--surface-2);
		box-shadow: inset 0 1px 1px rgb(0 0 0 / .04);
	}
	.seg.full {
		display: flex;
	}
	.full button {
		flex: 1;
		padding-inline: 0.5rem;
	}
	button {
		position: relative;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 0.4375rem;
		min-width: 0;
		min-height: 40px;
		padding: 0 1rem;
		border: 0;
		border-left: 0;
		border-radius: 8px;
		background: transparent;
		color: var(--text-2);
		font: 600 0.8125rem/1.3 var(--font-ui);
		letter-spacing: 0.01em;
		white-space: nowrap;
		cursor: pointer;
		transition:
			background-color 0.15s,
			color 0.15s,
			box-shadow 0.15s;
	}
	button:first-child {
		border-left: 0;
	}
	/* Vùng chạm cao 44px dù nhãn in thấp hơn. */
	button::after {
		content: '';
		position: absolute;
		inset: -3px 0;
	}
	.sm button {
		min-height: 36px;
		padding: 0 0.75rem;
		font-size: 0.75rem;
	}
	.sm button::after {
		inset: -5px 0;
	}
	.sm.full button {
		padding-inline: 0.375rem;
	}
	/* Rê chuột: một nét gạch chân mực. */
	button:hover:not(.on) {
		color: var(--text);
		box-shadow: inset 0 -2px 0 var(--text);
	}
	button:active:not(.on) {
		background: var(--surface-2);
	}
	button.on {
		background: var(--surface);
		color: var(--text);
		box-shadow: var(--shadow-sm);
	}
	button:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 1px;
	}
</style>
