<script lang="ts">
	import { onMount, type Snippet } from 'svelte';
	import { t } from '#lib/app/i18n.svelte.ts';
	import Icon from '#lib/ui/Icon.svelte';
	import SettingsMenu from './SettingsMenu.svelte';

	/**
	 * Thanh trên dùng chung cho mọi trang: logo về trang chủ, vùng giữa tùy trang (bộ chọn sách…),
	 * nút tìm kiếm và tùy chọn hiển thị.
	 */
	let {
		start,
		center,
		onsearch,
		home = false
	}: {
		/** Nút ở đầu thanh (vd bật/tắt mục lục). */
		start?: Snippet;
		center?: Snippet;
		onsearch?: () => void;
		/** Ở trang chủ: logo đầy đủ chữ, không có nút quay về. */
		home?: boolean;
	} = $props();
	// Đọc sau khi hydrate để HTML prerender khớp.
	let mac = $state(false);
	onMount(() => (mac = /Mac|iPhone|iPad/.test(navigator.platform)));
</script>

<header class="topbar">
	<div class="left">
		{@render start?.()}
		<a class="brand" href="/" aria-label="{t('appName')}: {t('home')}" class:full={home}>
			<span class="mark"><Icon name="flame" size={18} fill stroke={0} /></span>
			<span class="name">{t('appName')}</span>
		</a>
		{#if center}
			<span class="sep" aria-hidden="true"></span>
			<div class="center">{@render center()}</div>
		{/if}
	</div>
	<div class="right">
		{#if onsearch}
			<button type="button" class="search" onclick={onsearch} aria-label={t('search')} aria-keyshortcuts="Control+K Meta+K">
				<Icon name="search" size={18} />
				<span class="ph">{t('searchPlaceholder')}</span>
				<kbd>{mac ? '⌘' : 'Ctrl'} K</kbd>
			</button>
		{/if}
		<SettingsMenu />
	</div>
</header>

<style>
	.topbar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		height: 60px;
		padding: 0 0.75rem 0 1rem;
	}
	.left,
	.right {
		display: flex;
		align-items: center;
		gap: 0.375rem;
		min-width: 0;
	}
	.brand {
		display: inline-flex;
		align-items: center;
		gap: 0.625rem;
		padding: 0.25rem 0.375rem;
		border-radius: var(--radius);
		color: var(--text);
		text-decoration: none;
	}
	.mark {
		display: grid;
		place-items: center;
		width: 32px;
		height: 32px;
		border-radius: 10px;
		background: linear-gradient(140deg, var(--fire), #d2622a);
		color: #fff7e8;
		box-shadow: 0 4px 10px -4px rgb(210 98 42 / 0.6);
	}
	.name {
		font: 650 0.9375rem/1 var(--font-ui);
		letter-spacing: -0.01em;
		white-space: nowrap;
	}
	.sep {
		width: 1px;
		height: 20px;
		margin: 0 0.25rem;
		background: var(--border);
	}
	.center {
		min-width: 0;
	}
	.search {
		display: flex;
		align-items: center;
		gap: 0.625rem;
		width: clamp(220px, 26vw, 340px);
		height: 40px;
		padding: 0 0.5rem 0 0.875rem;
		border: 1px solid var(--border);
		border-radius: 999px;
		background: var(--surface);
		color: var(--text-3);
		text-align: left;
		cursor: pointer;
		transition:
			border-color 0.15s,
			box-shadow 0.15s;
	}
	.search:hover {
		border-color: var(--border-strong);
		box-shadow: var(--shadow-sm);
	}
	.ph {
		flex: 1;
		overflow: hidden;
		font: 400 0.875rem/1 var(--font-ui);
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	kbd {
		padding: 0.25rem 0.4rem;
		border: 1px solid var(--border);
		border-radius: 6px;
		background: var(--surface-2);
		font: 500 0.6875rem/1 var(--font-ui);
		white-space: nowrap;
	}
	/* Màn hình hẹp: logo chỉ còn biểu tượng, ô tìm kiếm thành nút tròn. */
	@media (max-width: 900px) {
		.brand:not(.full) .name {
			display: none;
		}
		.search {
			width: 40px;
			padding: 0;
			justify-content: center;
			border-color: transparent;
			background: transparent;
		}
		.ph,
		kbd {
			display: none;
		}
	}
	@media (max-width: 767px) {
		.topbar {
			height: 56px;
			padding: 0 0.25rem 0 0.5rem;
		}
		.sep {
			display: none;
		}
	}
</style>
