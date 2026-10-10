<script lang="ts">
	import type { Snippet } from 'svelte';

	/**
	 * Bảng nổi gắn với một nút. Đóng khi bấm ra ngoài, nhấn Esc hoặc gọi close().
	 * trigger nhận { open, toggle, id } để tự dựng nút (gắn aria-expanded/aria-controls).
	 */
	let {
		trigger,
		children,
		align = 'end',
		width = 280,
		open = $bindable(false)
	}: {
		trigger: Snippet<[{ open: boolean; toggle: () => void; id: string }]>;
		children: Snippet<[{ close: () => void }]>;
		align?: 'start' | 'end';
		width?: number;
		open?: boolean;
	} = $props();

	const id = $props.id();
	let root: HTMLDivElement;
	const toggle = () => (open = !open);
	const close = () => (open = false);

	function outside(e: PointerEvent) {
		if (open && !root.contains(e.target as Node)) close();
	}
	function esc(e: KeyboardEvent) {
		if (open && e.key === 'Escape') {
			close();
			root.querySelector<HTMLElement>('[aria-controls]')?.focus();
		}
	}
</script>

<svelte:window onpointerdown={outside} onkeydown={esc} />

<div class="pop" bind:this={root}>
	{@render trigger({ open, toggle, id })}
	{#if open}
		<div class="panel {align}" {id} style:width="{width}px">
			{@render children({ close })}
		</div>
	{/if}
</div>

<style>
	.pop {
		position: relative;
		display: inline-flex;
	}
	.panel {
		position: absolute;
		top: calc(100% + 8px);
		z-index: 50;
		max-width: calc(100vw - 16px);
		max-height: min(70vh, 560px);
		overflow-y: auto;
		padding: 6px;
		border: 1px solid var(--border);
		border-radius: var(--radius-lg);
		background: var(--surface);
		box-shadow: var(--shadow-lg);
		transform-origin: top;
		animation: pop 0.16s var(--ease);
	}
	.start {
		left: 0;
	}
	.end {
		right: 0;
	}
	@keyframes pop {
		from {
			opacity: 0;
			transform: translateY(-4px) scale(0.98);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.panel {
			animation: none;
		}
	}
</style>
