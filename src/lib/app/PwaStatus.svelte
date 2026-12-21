<script lang="ts">
	import { onMount } from 'svelte';
	import { t } from './i18n.svelte.ts';
	import Icon from '#lib/ui/Icon.svelte';

	/**
	 * Trạng thái ứng dụng cài được (PWA), báo bằng toast ngữ cảnh ở góc dưới. Toast né thanh điều hướng
	 * của trang đọc và không che vùng tiêu đề hay nội dung đầu trang:
	 *  - mất mạng / có mạng lại;
	 *  - có bản mới đang chờ: nút Tải lại (bản mới chỉ thay khi người dùng đồng ý).
	 * Service worker do SvelteKit tự đăng ký (src/service-worker.ts).
	 */
	type Notice = { kind: 'info' | 'offline' | 'update'; text: string };
	let notice = $state<Notice | null>(null);
	let waiting: ServiceWorker | null = null;
	let hideTimer = 0;

	function show(n: Notice, ms = 0) {
		notice = n;
		clearTimeout(hideTimer);
		if (ms) hideTimer = window.setTimeout(() => notice?.kind === n.kind && (notice = null), ms);
	}

	onMount(() => {
		const offline = () => show({ kind: 'offline', text: t('offlineNow') }, 6000);
		const online = () => notice?.kind === 'offline' && show({ kind: 'info', text: t('backOnline') }, 2500);
		addEventListener('offline', offline);
		addEventListener('online', online);
		if (!navigator.onLine) offline();

		if (!('serviceWorker' in navigator)) return;
		const sw = navigator.serviceWorker;
		const watch = (reg: ServiceWorkerRegistration) => {
			const offerUpdate = (w: ServiceWorker) => {
				waiting = w;
				show({ kind: 'update', text: t('updateReady') });
			};
			// Chỉ coi là "bản mới" khi trang đang được một service worker cũ điều khiển.
			if (reg.waiting && sw.controller) offerUpdate(reg.waiting);
			reg.addEventListener('updatefound', () => {
				const w = reg.installing;
				w?.addEventListener('statechange', () => {
					if (w.state === 'installed' && sw.controller) offerUpdate(w);
				});
			});
		};
		sw.getRegistration().then((reg) => reg && watch(reg));
		sw.ready.then((reg) => watch(reg));
		// Kiểm tra bản mới mỗi khi quay lại ứng dụng (và mỗi giờ nếu để mở lâu).
		const check = () => document.visibilityState === 'visible' && sw.getRegistration().then((r) => r?.update().catch(() => {}));
		document.addEventListener('visibilitychange', check);
		const hourly = setInterval(check, 60 * 60 * 1000);
		return () => {
			removeEventListener('offline', offline);
			removeEventListener('online', online);
			document.removeEventListener('visibilitychange', check);
			clearInterval(hourly);
		};
	});

	function reload() {
		if (!waiting) return location.reload();
		navigator.serviceWorker.addEventListener('controllerchange', () => location.reload(), { once: true });
		waiting.postMessage({ type: 'SKIP_WAITING' });
	}
</script>

{#if notice}
	<div class="pwa {notice.kind}" role="status" aria-live="polite">
		<span class="ic"><Icon name={notice.kind === 'update' ? 'sparkle' : notice.kind === 'offline' ? 'info' : 'check'} size={17} /></span>
		<span class="msg">{notice.text}</span>
		{#if notice.kind === 'update'}
			<button type="button" class="primary" onclick={reload}>{t('reloadNow')}</button>
		{/if}
		<button type="button" class="close" aria-label={t('close')} onclick={() => (notice = null)}>
			<Icon name="x" size={16} />
		</button>
	</div>
{/if}

<style>
	/* Toast ngữ cảnh: nằm ngoài luồng đọc, không che thanh trên hay nội dung vừa bắt đầu. */
	.pwa {
		position: fixed;
		right: 24px;
		bottom: calc(22px + var(--dock-h, 0px) + env(safe-area-inset-bottom, 0px));
		left: auto;
		z-index: 70;
		display: flex;
		align-items: center;
		gap: 0.625rem;
		width: max-content;
		max-width: min(34rem, calc(100vw - 16px));
		min-height: 52px;
		padding: 4px 5px 4px 14px;
		border: 1px solid var(--border-strong);
		border-left: 3px solid var(--rubric);
		border-radius: 12px;
		background: color-mix(in srgb,var(--surface) 94%,transparent);
		backdrop-filter: blur(18px) saturate(1.15);
		color: var(--text);
		box-shadow: 0 18px 48px -18px rgb(0 0 0 / .45);
		animation: rise 0.28s var(--ease);
	}
	/* Trang đọc máy tính: toast nằm trong khoảng trống của cột phải, trên nút Trước/Tiếp theo; không che chữ Kinh Thánh. */
	@media (min-width: 960px) {
		:global(html:has(.margin)) .pwa {
			right: 16px;
			bottom: 190px;
			width: 256px;
			max-width: none;
			flex-wrap: wrap;
		}
		:global(html:has(.margin)) .pwa .msg {
			flex-basis: 150px;
		}
	}
	@media (min-width: 1366px) {
		:global(html:has(.margin)) .pwa {
			width: 288px;
		}
	}
	/* Điện thoại: thông báo nằm ngay dưới thanh trên, phía trên nội dung. */
	@media (max-width: 767px) {
		:global(html:has(.book)) .pwa {
			top: calc(64px + env(safe-area-inset-top, 0px));
			bottom: auto;
			right: 8px;
			left: 8px;
			width: auto;
			max-width: none;
		}
	}
	.ic {
		display: grid;
		flex: none;
		color: var(--rubric);
	}
	.msg {
		flex: 1;
		min-width: 0;
		padding: 4px 0;
		font: italic 500 0.9375rem/1.3 var(--font-serif);
		text-wrap: balance;
	}
	button {
		position: relative;
		flex: none;
		border: 0;
		cursor: pointer;
	}
	/* Việc duy nhất cần bấm: nút mực. */
	.primary {
		min-height: 34px;
		padding: 0 0.875rem;
		border: 1px solid var(--text);
		border-radius: 3px;
		background: var(--text);
		color: var(--surface);
		font: 600 0.8125rem/1 var(--font-ui);
		letter-spacing: 0.02em;
		white-space: nowrap;
		transition:
			background-color 0.15s,
			border-color 0.15s;
	}
	.primary::after {
		content: '';
		position: absolute;
		inset: -6px -2px;
	}
	.primary:hover {
		border-color: var(--rubric);
		background: var(--rubric);
	}
	.close {
		display: grid;
		place-items: center;
		width: 44px;
		height: 44px;
		border-radius: 50%;
		background: transparent;
		color: var(--text-2);
		transition: color 0.15s;
	}
	.close:hover {
		color: var(--text);
	}
	button:focus-visible {
		outline: 2px solid var(--text);
		outline-offset: 2px;
	}
	.close:focus-visible {
		outline-offset: -6px;
	}
	/* Màn hình không đủ rộng để mảnh giấy nằm gọn giữa hai cụm nút: trải hết bề ngang, phủ đúng dải đầu trang. */
	@media (max-width: 1099px) {
		.pwa {
			right: 16px;
			bottom: calc(16px + var(--dock-h, 0px) + env(safe-area-inset-bottom, 0px));
			width: auto;
			max-width: calc(100vw - 32px);
			min-height: 52px;
			padding-left: 14px;
		}
	}
	@media (max-width: 767px) {
		.pwa {
			right: 10px;
			bottom: calc(12px + var(--dock-h, 0px) + env(safe-area-inset-bottom, 0px));
			left: 10px;
			max-width: none;
			min-height: 54px;
		}
		.msg {
			font-size: 0.875rem;
		}
	}
	@keyframes rise {
		from {
			opacity: 0;
			transform: translateY(14px) scale(.98);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.pwa {
			animation: none;
		}
	}
</style>
