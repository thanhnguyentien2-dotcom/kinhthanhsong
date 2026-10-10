<script lang="ts">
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
<div class="bar" role="toolbar" tabindex="-1" aria-label="Thao tác với {label}" style:left="{x}px" style:top="{y}px" onpointerdown={(e) => e.preventDefault()}>
	<button onclick={oncopy}>Chép</button>
	<button onclick={onshare}>Chia sẻ</button>
	<button onclick={onmark} aria-pressed={marked}>{marked ? 'Bỏ tô' : 'Tô màu'}</button>
	<button class="x" onclick={onclose} aria-label="Đóng">
		<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17" /></svg>
	</button>
</div>

<style>
	.bar {
		position: fixed;
		z-index: 20;
		display: flex;
		gap: 2px;
		padding: 3px;
		border: 1px solid var(--gold-soft);
		border-radius: 10px;
		background: var(--panel);
		box-shadow: 0 8px 24px -6px rgb(0 0 0 / 0.4);
		animation: pop 0.14s ease-out;
	}
	button {
		min-height: 36px;
		padding: 0 0.625rem;
		border: 0;
		border-radius: 8px;
		background: transparent;
		color: var(--ink);
		font: 500 0.875rem/1 var(--serif);
		white-space: nowrap;
		cursor: pointer;
	}
	button:hover {
		background: var(--hover);
	}
	button[aria-pressed='true'] {
		background: var(--mark);
	}
	.x {
		display: grid;
		place-items: center;
		width: 36px;
		padding: 0;
		color: var(--muted);
	}
	.x svg {
		width: 16px;
		height: 16px;
		fill: none;
		stroke: currentColor;
		stroke-width: 2;
		stroke-linecap: round;
	}
	@keyframes pop {
		from {
			opacity: 0;
			transform: translateY(4px) scale(0.97);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.bar {
			animation: none;
		}
	}
</style>
