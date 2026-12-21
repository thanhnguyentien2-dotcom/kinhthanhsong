<script lang="ts">
	import type { Snippet } from 'svelte';

	/**
	 * Hộp thoại modal dựng trên <dialog>: khóa focus, Esc và bấm nền để đóng. Trông như một tờ giấy đặt lên trang.
	 * side: 'center' (bảng giữa màn hình), 'full' (gần kín màn hình, để xem tranh và bản đồ lớn), 'left' (ngăn kéo),
	 * 'bottom' (tấm trượt lên trên điện thoại; có vạch nắm ở mép trên, kéo xuống để đóng).
	 */
	let {
		open = $bindable(false),
		side = 'center',
		label,
		width = 560,
		children
	}: {
		open?: boolean;
		side?: 'center' | 'full' | 'screen' | 'left' | 'bottom';
		label: string;
		width?: number;
		children: Snippet<[{ close: () => void }]>;
	} = $props();

	let dialog: HTMLDialogElement;
	let returnFocus: HTMLElement | null = null;
	const close = () => (open = false);
	function restoreFocus() {
		const el = returnFocus;
		returnFocus = null;
		queueMicrotask(() => {
			if (el?.isConnected) el.focus({ preventScroll: true });
		});
	}

	$effect(() => {
		if (open && !dialog.open) {
			returnFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
			dialog.showModal();
		} else if (!open && dialog.open) {
			dialog.close();
			restoreFocus();
		}
	});

	// Kéo vạch nắm xuống để đóng tấm trượt (chỉ ở side = 'bottom').
	let drag: { y: number; t: number } | null = null;
	let pull = $state(0);
	let settling = $state(false);
	function grab(e: PointerEvent) {
		drag = { y: e.clientY, t: e.timeStamp };
		settling = false;
		(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
	}
	function move(e: PointerEvent) {
		if (drag) pull = Math.max(0, e.clientY - drag.y);
	}
	function release(e: PointerEvent) {
		if (!drag) return;
		const fast = pull > 24 && pull / Math.max(e.timeStamp - drag.t, 1) > 0.6;
		drag = null;
		settling = true;
		if (pull > 96 || fast) {
			pull = dialog.offsetHeight;
			setTimeout(() => {
				close();
				pull = 0;
				settling = false;
			}, 200);
		} else pull = 0;
	}
</script>

<dialog
	bind:this={dialog}
	class="sheet {side}"
	class:settling
	aria-label={label}
	style:--w="{width}px"
	style:translate={pull ? `0 ${pull}px` : undefined}
	onclose={() => {
		close();
		restoreFocus();
	}}
	oncancel={(e) => {
		e.preventDefault();
		close();
	}}
	onkeydowncapture={(e) => {
		if (e.key === 'Escape') {
			e.preventDefault();
			e.stopPropagation();
			close();
		}
	}}
	onclick={(e) => e.target === dialog && close()}
>
	{#if side === 'bottom'}
		<div class="grip" aria-hidden="true" onpointerdown={grab} onpointermove={move} onpointerup={release} onpointercancel={release}></div>
	{/if}
	{#if open}{@render children({ close })}{/if}
</dialog>

<style>
	.sheet {
		max-width: none;
		max-height: none;
		margin: 0;
		padding: 0;
		border: 1px solid var(--border-strong);
		border-radius: 16px;
		background: var(--surface);
		color: var(--text);
		box-shadow: var(--shadow-lg);
	}
	/* Nội dung xếp dọc và tự cuộn bên trong (chỉ khi mở: dialog đóng phải giữ display: none). */
	.sheet[open] {
		display: flex;
		flex-direction: column;
		overflow: hidden;
	}
	.sheet[open] > :global(*) {
		flex: 1;
		min-height: 0;
	}
	/* Nền: ánh đèn dịu xuống, không làm nhòe trang. */
	.sheet::backdrop {
		background: color-mix(in srgb,var(--overlay) 82%,transparent);
		backdrop-filter: blur(4px);
		animation: dim 0.25s ease-out;
	}
	.sheet:focus-visible {
		outline: none;
	}
	.center {
		top: min(12vh, 120px);
		left: 50%;
		width: min(var(--w), calc(100vw - 24px));
		max-height: min(72vh, 640px);
		transform: translateX(-50%);
		border-top: 2px solid var(--text);
		animation: rise 0.22s var(--ease);
	}
	.full {
		top: 3.5dvh;
		left: 50%;
		width: min(var(--w), calc(100vw - 24px));
		height: 93dvh;
		transform: translateX(-50%);
		animation: rise 0.22s var(--ease);
	}
	/* Cả màn hình (tờ hải đồ): không viền, không bo, không lộ trang phía sau. */
	.screen {
		inset: 0;
		width: 100%;
		height: 100dvh;
		border: 0;
		border-radius: 0;
		animation: dim 0.2s ease-out;
	}
	.left {
		inset: 0 auto 0 0;
		width: min(var(--w), 88vw);
		height: 100%;
		border-width: 0 1px 0 0;
		border-radius: 0;
		animation: slide 0.26s var(--ease);
	}
	.bottom {
		inset: auto 0 0 0;
		width: 100%;
		height: min(85svh, 760px);
		max-height: 88svh;
		border-width: 1px 0 0;
		border-radius: 18px 18px 0 0;
		padding-bottom: env(safe-area-inset-bottom, 0px);
		animation: up 0.28s var(--ease);
	}
	.bottom.settling {
		transition: translate 0.2s var(--ease);
	}
	/* Vạch nắm: nằm đè lên mép trên của nội dung, không chiếm chỗ. */
	.sheet[open] > .grip {
		position: absolute;
		top: 0;
		left: 50%;
		z-index: 2;
		flex: none;
		width: 96px;
		height: 22px;
		translate: -50% 0;
		cursor: grab;
		touch-action: none;
	}
	.grip::before {
		content: '';
		position: absolute;
		top: 6px;
		left: 50%;
		width: 36px;
		height: 3px;
		border-radius: 2px;
		background: var(--border-strong);
		translate: -50% 0;
		transition: background-color 0.15s;
	}
	.grip:hover::before,
	.grip:active::before {
		background: var(--text-2);
	}
	@media (max-width: 600px) {
		.center {
			top: 12px;
			max-height: min(78svh, 640px);
		}
	}
	@keyframes dim {
		from {
			opacity: 0;
		}
	}
	@keyframes rise {
		from {
			opacity: 0;
			transform: translate(-50%, 10px);
		}
	}
	@keyframes slide {
		from {
			transform: translateX(-24px);
			opacity: 0;
		}
	}
	@keyframes up {
		from {
			transform: translateY(100%);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.sheet,
		.sheet::backdrop {
			animation: none;
		}
	}
</style>
