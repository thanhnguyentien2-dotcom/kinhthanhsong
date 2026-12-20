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
		<a class="brand" href="/" aria-label="{t('appName')}: {t('home')}" aria-current={home ? 'page' : undefined} class:full={home}>
			<span class="mark"><Icon name="flame" size={19} fill stroke={0} /></span>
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
	/* Dòng đầu trang của một cuốn sách in: tên sách in hoa giãn chữ bên trái, vài dấu nhỏ bên phải. */
	.topbar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		height: 64px;
		padding: 0 clamp(12px, 2.5vw, 28px);
	}
	.left,
	.right {
		display: flex;
		align-items: center;
		gap: 0.25rem;
		min-width: 0;
	}
	.right {
		flex: none;
	}
	.brand {
		display: inline-flex;
		align-items: center;
		gap: 0.625rem;
		min-width: 0;
		min-height: 44px;
		padding: 0 0.5rem;
		border-radius: 2px;
		color: var(--text);
		text-decoration: none;
	}
	/* Dấu hiệu: một đốm lửa mực son, tên in hoa giãn chữ như dòng đầu trang sách. */
	.mark {
		display: grid;
		place-items: center;
		flex: none;
		color: var(--rubric);
	}
	.name {
		overflow: hidden;
		padding: 2px 0 1px;
		border-bottom: 1px solid transparent;
		font: 600 0.75rem/1.6 var(--font-ui);
		letter-spacing: 0.18em;
		text-overflow: ellipsis;
		text-transform: uppercase;
		white-space: nowrap;
		transition: border-color 0.15s;
	}
	.brand:not([aria-current]):hover .name {
		border-color: var(--text);
	}
	.brand:focus-visible,
	.search:focus-visible {
		outline: 2px solid var(--text);
		outline-offset: -3px;
	}
	.sep {
		flex: none;
		width: 1px;
		height: 20px;
		margin: 0 0.375rem;
		background: var(--border-strong);
	}
	.center {
		min-width: 0;
	}
	/* Ô tìm: một dòng kẻ để viết lên, không khung, không viên thuốc. */
	.search {
		display: flex;
		align-items: center;
		gap: 0.625rem;
		width: clamp(230px, 27vw, 360px);
		height: 44px;
		margin-right: 0.5rem;
		padding: 0 0.75rem;
		border: 0;
		border-radius: 10px;
		background: color-mix(in srgb,var(--surface-2) 72%,transparent);
		box-shadow: inset 0 0 0 1px var(--border);
		color: var(--text-2);
		text-align: left;
		cursor: pointer;
		transition:
			box-shadow 0.15s,
			color 0.15s;
	}
	.search:hover {
		box-shadow: inset 0 0 0 1px var(--border-strong);
		color: var(--text);
	}
	.ph {
		flex: 1;
		overflow: hidden;
		font: italic 400 0.9375rem/1.4 var(--font-serif);
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	kbd {
		flex: none;
		padding: 0.25rem 0.375rem;
		border: 1px solid var(--border-strong);
		border-radius: 2px;
		background: transparent;
		color: var(--text-2);
		font: 600 0.6875rem/1 var(--font-ui);
		letter-spacing: 0.04em;
		white-space: nowrap;
	}
	/* Màn hình hẹp: logo chỉ còn biểu tượng, ô tìm kiếm thành nút tròn. */
	@media (max-width: 900px) {
		.brand:not(.full) .name {
			display: none;
		}
		.search {
			justify-content: center;
			width: 44px;
			margin-right: 0;
			padding: 0;
			border: 1px solid transparent;
			border-radius: 50%;
			box-shadow: none;
		}
		.search:hover {
			border-color: var(--border-strong);
			box-shadow: none;
		}
		.ph,
		kbd {
			display: none;
		}
	}
	@media (max-width: 767px) {
		.topbar {
			height: 52px;
		}
		.sep {
			display: none;
		}
		.name {
			letter-spacing: 0.14em;
		}
	}
</style>
