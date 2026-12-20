<script lang="ts">
	import { settings } from '#lib/app/settings.svelte.ts';
	import { tick } from 'svelte';
	import { startCompanion } from './controller.ts';

	/**
	 * Nhân vật đồng hành (tùy chọn, mặc định tắt). Không vẽ gì trong mẫu: lớp nhân vật là một phần tử tuyệt đối
	 * thêm vào `host` khi bật, nên tắt đi thì trang không đổi một điểm ảnh nào. Ẩn khi người đọc chọn giảm chuyển động.
	 */
	let { host, scroller = false, book, rev = '' }: { host: () => HTMLElement | undefined; scroller?: boolean; book: string; rev?: unknown } = $props();

	/** Khoảnh khắc đã chạy: giữ theo trang sách này, mở sách lại thì chạy lại một lần. */
	const played = new Set<string>();
	let reduced = $state(false);
	$effect(() => {
		const mq = matchMedia('(prefers-reduced-motion: reduce)');
		reduced = mq.matches;
		const on = () => (reduced = mq.matches);
		mq.addEventListener('change', on);
		return () => mq.removeEventListener('change', on);
	});

	$effect(() => {
		if (!settings.companion || reduced) return;
		void rev;
		// Đổi cỡ chữ hoặc phông chữ làm chữ dàn lại: dựng lại lớp nhân vật.
		void settings.readingSize;
		void settings.readingFont;
		const el = host();
		if (!el) return;
		let stop: (() => void) | undefined;
		let dead = false;
		// Chờ chữ dựng xong (đổi chương, đổi bản dịch) rồi mới đo.
		tick().then(() => {
			if (!dead) stop = startCompanion({ host: el, scroller: scroller ? el : null, book, played });
		});
		return () => {
			dead = true;
			stop?.();
		};
	});
</script>

<style>
	:global(.cmp-layer) {
		position: absolute;
		inset: 0 auto auto 0;
		width: 0;
		height: 0;
		z-index: 3;
		pointer-events: none;
	}
	:global(.cmp-bird),
	:global(.cmp-lily) {
		position: absolute;
		left: 0;
		top: 0;
		width: var(--cmp-size, 20px);
		height: var(--cmp-size, 20px);
		color: color-mix(in srgb, var(--text) 78%, var(--rubric));
	}
	:global(.cmp-bird) {
		opacity: 0;
		transition: opacity 0.4s;
	}
	:global(.cmp-bird.on) {
		opacity: 0.92;
	}
	:global(.cmp-bird.rest) {
		opacity: 0.6;
	}
	:global(.cmp-layer svg) {
		display: block;
		width: 100%;
		height: 100%;
		overflow: visible;
	}
	:global(.cmp-bird .wing),
	:global(.cmp-bird .head) {
		transform-box: fill-box;
		transform-origin: 80% 70%;
		transition: transform 0.3s ease;
	}
	:global(.cmp-bird.fly .wing) {
		transform: rotate(-38deg) translateY(-1px);
	}
	:global(.cmp-bird.rest .head) {
		transform: rotate(16deg) translateY(1px);
	}
	:global(.cmp-lily) {
		color: var(--rubric);
		opacity: 0.8;
		animation: cmp-bloom 0.9s cubic-bezier(0.2, 0.8, 0.3, 1) both;
		transform-origin: 50% 90%;
	}
	@keyframes cmp-bloom {
		from {
			opacity: 0;
			scale: 0.2;
		}
		to {
			opacity: 0.8;
			scale: 1;
		}
	}
	:global(.cmp-stage) {
		position: absolute;
		overflow: hidden;
		color: color-mix(in srgb, var(--text) 78%, var(--rubric));
	}
	:global(.cmp-sprite) {
		position: absolute;
		left: 0;
		top: 0;
		opacity: 0;
	}
	:global(.cmp-sprite svg) {
		height: auto;
	}
	:global(.cmp-sprite.dove) {
		color: var(--text-2);
	}
	:global(.cmp-sprite.wave) {
		height: 26px;
	}
</style>
