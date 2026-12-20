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
	/* Nút tròn nét mảnh như dấu in bên lề: không tô nền, rê chuột thì viền chuyển thành nét mực. */
	.icon-btn {
		position: relative;
		display: inline-grid;
		place-items: center;
		flex: none;
		padding: 0;
		border: 1px solid transparent;
		border-radius: 50%;
		background: transparent;
		color: var(--text-2);
		cursor: pointer;
		transition:
			background-color 0.15s,
			border-color 0.15s,
			color 0.15s;
	}
	.sm {
		width: 36px;
		height: 36px;
	}
	/* Nút nhỏ vẫn có vùng chạm 44px. */
	.sm::before {
		content: '';
		position: absolute;
		inset: -5px;
		border-radius: 50%;
	}
	.md {
		width: 44px;
		height: 44px;
	}
	.lg {
		width: 48px;
		height: 48px;
	}
	.ghost:hover:not(:disabled) {
		border-color: var(--border-strong);
		color: var(--text);
	}
	/* Đang bật / đang mở bảng: viền mực, kể cả khi con trỏ còn nằm trên nút. */
	.icon-btn.ghost[aria-pressed='true'],
	.icon-btn.ghost[aria-expanded='true'] {
		border-color: var(--text);
		color: var(--text);
	}
	.soft {
		border-color: var(--border-strong);
		color: var(--text);
	}
	.soft:hover:not(:disabled),
	.soft[aria-pressed='true'] {
		border-color: var(--text);
	}
	.solid {
		border-color: var(--text);
		background: var(--text);
		color: var(--surface);
	}
	.solid:hover:not(:disabled) {
		border-color: var(--rubric);
		background: var(--rubric);
	}
	.ghost:active:not(:disabled),
	.soft:active:not(:disabled) {
		background: var(--surface-3);
	}
	.icon-btn:focus-visible {
		outline: 2px solid var(--text);
		outline-offset: 2px;
	}
	.icon-btn:disabled {
		opacity: 0.35;
		cursor: default;
	}
</style>
