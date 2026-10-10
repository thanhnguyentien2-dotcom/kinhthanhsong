<script lang="ts">
	import type { HTMLButtonAttributes } from 'svelte/elements';
	import Icon, { type IconName } from './Icon.svelte';

	/** Nút tròn chỉ có icon. `label` là tên đọc cho trình đọc màn hình và tooltip. */
	let {
		icon,
		label,
		size = 'md',
		variant = 'ghost',
		pressed,
		iconFill = false,
		class: cls = '',
		...rest
	}: HTMLButtonAttributes & {
		icon: IconName;
		label: string;
		size?: 'sm' | 'md' | 'lg';
		variant?: 'ghost' | 'soft' | 'solid';
		pressed?: boolean;
		iconFill?: boolean;
	} = $props();
	const px = $derived({ sm: 16, md: 20, lg: 22 }[size]);
</script>

<button
	type="button"
	class="icon-btn {size} {variant} {cls}"
	aria-label={label}
	title={label}
	aria-pressed={pressed}
	{...rest}><Icon name={icon} size={px} fill={iconFill} /></button
>

<style>
	.icon-btn {
		display: inline-grid;
		place-items: center;
		flex: none;
		border: 0;
		border-radius: 999px;
		background: transparent;
		color: var(--text-2);
		cursor: pointer;
		transition:
			background-color 0.15s,
			color 0.15s,
			transform 0.15s var(--ease);
	}
	.sm {
		width: 32px;
		height: 32px;
	}
	.md {
		width: 40px;
		height: 40px;
	}
	.lg {
		width: 48px;
		height: 48px;
	}
	.ghost:hover:not(:disabled),
	.ghost[aria-pressed='true'] {
		background: var(--surface-2);
		color: var(--text);
	}
	.soft {
		background: var(--surface-2);
		color: var(--text);
	}
	.soft:hover:not(:disabled) {
		background: var(--surface-3);
	}
	.solid {
		background: var(--accent);
		color: var(--on-accent);
		box-shadow: 0 4px 12px -4px color-mix(in srgb, var(--accent) 60%, transparent);
	}
	.solid:hover:not(:disabled) {
		background: var(--accent-hover);
	}
	.icon-btn:active:not(:disabled) {
		transform: scale(0.94);
	}
	.icon-btn:disabled {
		opacity: 0.35;
		cursor: default;
	}
</style>
