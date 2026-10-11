<script lang="ts">
	import type { Snippet } from 'svelte';

	/**
	 * Hộp thoại modal dựng trên <dialog>: khóa focus, Esc và bấm nền để đóng.
	 * side: 'center' (bảng giữa màn hình), 'left' (ngăn kéo), 'bottom' (tấm trượt lên trên điện thoại).
	 */
	let {
		open = $bindable(false),
		side = 'center',
		label,
		width = 560,
		children
	}: {
		open?: boolean;
		side?: 'center' | 'left' | 'bottom';
		label: string;
		width?: number;
		children: Snippet<[{ close: () => void }]>;
	} = $props();

	let dialog: HTMLDialogElement;
	const close = () => (open = false);

	$effect(() => {
		if (open && !dialog.open) dialog.showModal();
		else if (!open && dialog.open) dialog.close();
	});
</script>

<dialog
	bind:this={dialog}
	class="sheet {side}"
	aria-label={label}
	style:--w="{width}px"
	onclose={close}
	onclick={(e) => e.target === dialog && close()}
>
	{#if open}{@render children({ close })}{/if}
</dialog>

<style>
	.sheet {
		max-width: none;
		max-height: none;
		margin: 0;
		padding: 0;
		border: 0;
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
	.sheet::backdrop {
		background: var(--overlay);
		backdrop-filter: blur(2px);
	}
	.center {
		top: min(12vh, 120px);
		left: 50%;
		width: min(var(--w), calc(100vw - 24px));
		max-height: min(72vh, 640px);
		transform: translateX(-50%);
		border-radius: var(--radius-xl);
		overflow: hidden;
		animation: rise 0.2s var(--ease);
	}
	.left {
		inset: 0 auto 0 0;
		width: min(var(--w), 88vw);
		height: 100%;
		border-radius: 0 var(--radius-xl) var(--radius-xl) 0;
		animation: slide 0.24s var(--ease);
	}
	.bottom {
		inset: auto 0 0 0;
		width: 100%;
		height: min(85svh, 760px);
		max-height: 88svh;
		border-radius: var(--radius-xl) var(--radius-xl) 0 0;
		padding-bottom: env(safe-area-inset-bottom, 0px);
		animation: up 0.24s var(--ease);
	}
	@keyframes rise {
		from {
			opacity: 0;
			transform: translate(-50%, 8px) scale(0.98);
		}
	}
	@keyframes slide {
		from {
			transform: translateX(-100%);
		}
	}
	@keyframes up {
		from {
			transform: translateY(100%);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.sheet {
			animation: none;
		}
	}
</style>
