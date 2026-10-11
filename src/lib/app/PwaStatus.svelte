<script lang="ts">
	import { onMount } from 'svelte';
	import { t } from './i18n.svelte.ts';
	import Icon from '#lib/ui/Icon.svelte';

	/**
	 * Trạng thái ứng dụng cài được (PWA), báo bằng một thông báo nhỏ ở góc dưới:
	 *  - lần đầu service worker cài xong: đã đọc được khi không có mạng;
	 *  - mất mạng / có mạng lại;
	 *  - có bản mới đang chờ: nút Tải lại (bản mới chỉ thay khi người dùng đồng ý).
	 * Service worker do SvelteKit tự đăng ký (src/service-worker.ts).
	 */
	type Notice = { kind: 'info' | 'offline' | 'update'; text: string };
	let notice = $state<Notice | null>(null);
	let waiting: ServiceWorker | null = null;
	let hideTimer = 0;
	const READY_KEY = 'offline-ready-shown';

	function show(n: Notice, ms = 0) {
		notice = n;
		clearTimeout(hideTimer);
		if (ms) hideTimer = window.setTimeout(() => notice?.kind === n.kind && (notice = null), ms);
	}

	onMount(() => {
		const offline = () => show({ kind: 'offline', text: t('offlineNow') });
		const online = () => notice?.kind === 'offline' && show({ kind: 'info', text: t('backOnline') }, 3000);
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
		sw.ready.then((reg) => {
			watch(reg);
			try {
				if (!localStorage.getItem(READY_KEY)) {
					localStorage.setItem(READY_KEY, '1');
					show({ kind: 'info', text: t('offlineReady') }, 5000);
				}
			} catch {}
		});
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
		<Icon name={notice.kind === 'update' ? 'sparkle' : notice.kind === 'offline' ? 'info' : 'check'} size={18} />
		<span>{notice.text}</span>
		{#if notice.kind === 'update'}
			<button type="button" class="primary" onclick={reload}>{t('reloadNow')}</button>
		{/if}
		<button type="button" class="close" aria-label={t('close')} onclick={() => (notice = null)}>
			<Icon name="x" size={16} />
		</button>
	</div>
{/if}

<style>
	.pwa {
		position: fixed;
		left: 50%;
		bottom: calc(96px + env(safe-area-inset-bottom, 0px));
		z-index: 70;
		display: flex;
		align-items: center;
		gap: 10px;
		max-width: calc(100vw - 24px);
		padding: 8px 8px 8px 14px;
		border-radius: 16px;
		background: var(--text);
		color: var(--bg);
		box-shadow: var(--shadow-lg);
		font: 500 0.875rem/1.35 var(--font-ui);
		transform: translateX(-50%);
		animation: up 0.2s var(--ease);
	}
	.pwa.offline {
		background: #6b4a12;
		color: #fff8ec;
	}
	span {
		flex: 1;
	}
	button {
		flex: none;
		border: 0;
		cursor: pointer;
		font: 600 0.875rem var(--font-ui);
	}
	.primary {
		min-height: 36px;
		padding: 0 14px;
		border-radius: 999px;
		background: var(--accent);
		color: var(--on-accent);
	}
	.close {
		display: grid;
		place-items: center;
		width: 36px;
		height: 36px;
		border-radius: 999px;
		background: transparent;
		color: inherit;
		opacity: 0.8;
	}
	.close:hover {
		opacity: 1;
		background: rgb(255 255 255 / 0.12);
	}
	@keyframes up {
		from {
			opacity: 0;
			transform: translate(-50%, 8px);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.pwa {
			animation: none;
		}
	}
</style>
