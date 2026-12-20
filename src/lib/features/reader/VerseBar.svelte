<script lang="ts">
	import Icon from '#lib/ui/Icon.svelte';
	import { t } from '#lib/app/i18n.svelte.ts';
	/** Thanh thao tác nổi gần câu đang chọn: chép, chia sẻ, tô màu. */
	let {
		x,
		y,
		marked,
		label,
		oncopy,
		onshare,
		onmark,
		onclose
	}: {
		x: number;
		y: number;
		marked: boolean;
		label: string;
		oncopy: () => void;
		onshare: () => void;
		onmark: () => void;
		onclose: () => void;
	} = $props();
</script>

<!-- mousedown/pointerdown không được làm mất vùng chọn chữ đang có. -->
<div class="bar" role="toolbar" tabindex="-1" aria-label={t('actionsFor', { r: label })} style:left="{x}px" style:top="{y}px" onpointerdown={(e) => e.preventDefault()}>
	<span class="label">{label}</span>
	<button onclick={oncopy}><Icon name="copy" size={16} />{t('copy')}</button>
	<button onclick={onshare}><Icon name="share" size={16} />{t('share')}</button>
	<button onclick={onmark} aria-pressed={marked}><Icon name="highlight" size={16} />{marked ? t('unmark') : t('mark')}</button>
	<button class="x" onclick={onclose} aria-label={t('close')}><Icon name="x" size={16} /></button>
</div>

<style>
	/* Viên thuốc tối màu nổi gần câu đang chọn. */
	.bar {
		--bar-bg: var(--surface-3);
		--bar-ink: var(--text);
		--bar-ink-2: var(--text-2);
		position: fixed;
		z-index: 40;
		display: flex;
		align-items: center;
		gap: 2px;
		padding: 5px;
		border-radius: 999px;
		background: var(--bar-bg);
		border: 1px solid var(--border-strong);
		color: var(--bar-ink);
		box-shadow: var(--shadow-lg);
		animation: pop 0.16s var(--ease);
	}
	.label {
		padding: 0 0.5rem 0 0.75rem;
		font: 500 0.8125rem/1 var(--font-ui);
		color: var(--bar-ink-2);
		white-space: nowrap;
	}
	button {
		display: inline-flex;
		align-items: center;
		gap: 0.375rem;
		min-height: 40px;
		padding: 0 0.875rem;
		border: 0;
		border-radius: 999px;
		background: transparent;
		color: var(--bar-ink);
		font: 600 0.875rem/1 var(--font-ui);
		white-space: nowrap;
		cursor: pointer;
	}
	button:hover {
		background: color-mix(in srgb, var(--bar-ink) 14%, transparent);
	}
	button[aria-pressed='true'] {
		background: var(--mark);
		color: var(--text);
	}
	.x {
		width: 40px;
		padding: 0;
		justify-content: center;
		color: var(--bar-ink-2);
	}
	@keyframes pop {
		from {
			opacity: 0;
			transform: translateY(4px) scale(0.97);
		}
	}
	/* Điện thoại: thanh cố định ở đáy, nút lớn trong tầm ngón cái. */
	@media (max-width: 767px) {
		.bar {
			inset: auto 0 0 0 !important;
			gap: 8px;
			padding: 10px 12px calc(14px + env(safe-area-inset-bottom, 0px));
			border-radius: 20px 20px 0 0;
			background: var(--surface);
			color: var(--text);
			box-shadow: 0 -8px 24px -12px rgb(0 0 0 / 0.3);
		}
		.label {
			display: none;
		}
		button {
			flex: 1;
			justify-content: center;
			min-height: 48px;
			border: 1px solid var(--border);
			border-radius: 14px;
			color: var(--text);
		}
		button:hover {
			background: var(--surface-2);
		}
		button[aria-pressed='true'] {
			border-color: transparent;
		}
		.x {
			flex: none;
			width: 48px;
			border: 0;
			background: var(--surface-2);
			color: var(--text);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.bar {
			animation: none;
		}
	}
</style>
