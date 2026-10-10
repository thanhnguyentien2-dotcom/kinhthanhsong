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
	.bar {
		position: fixed;
		z-index: 40;
		display: flex;
		align-items: center;
		gap: 2px;
		padding: 4px;
		border: 1px solid var(--border);
		border-radius: 999px;
		background: var(--surface);
		box-shadow: var(--shadow-lg);
		animation: pop 0.16s var(--ease);
	}
	.label {
		padding: 0 0.5rem 0 0.625rem;
		font: 600 0.75rem/1 var(--font-ui);
		color: var(--text-3);
		white-space: nowrap;
	}
	button {
		display: inline-flex;
		align-items: center;
		gap: 0.375rem;
		min-height: 34px;
		padding: 0 0.75rem;
		border: 0;
		border-radius: 999px;
		background: transparent;
		color: var(--text);
		font: 500 0.8125rem/1 var(--font-ui);
		white-space: nowrap;
		cursor: pointer;
	}
	button:hover {
		background: var(--surface-2);
	}
	button[aria-pressed='true'] {
		background: var(--mark);
	}
	.x {
		width: 34px;
		padding: 0;
		justify-content: center;
		color: var(--text-3);
	}
	@keyframes pop {
		from {
			opacity: 0;
			transform: translateY(4px) scale(0.97);
		}
	}
	@media (max-width: 420px) {
		.label {
			display: none;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.bar {
			animation: none;
		}
	}
</style>
