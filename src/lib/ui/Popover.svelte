<script lang="ts">
	import { tick, type Snippet } from 'svelte';

	/**
	 * Bảng nổi gắn với một nút, trông như một tấm phiếu đặt lên trang. Đóng khi bấm ra ngoài, nhấn Esc,
	 * khi focus chuyển ra ngoài bảng, hoặc gọi close().
	 * trigger nhận { open, toggle, id } để tự dựng nút (gắn aria-expanded/aria-controls).
	 * menu: bảng là một danh sách chọn; mở ra thì focus vào mục đang chọn, phím ↑ ↓ Home End đi giữa các mục.
	 */
	let {
		trigger,
		children,
		align = 'end',
		width = 280,
		open = $bindable(false),
		menu = false
	}: {
		trigger: Snippet<[{ open: boolean; toggle: () => void; id: string }]>;
		children: Snippet<[{ close: () => void }]>;
		align?: 'start' | 'end';
		width?: number;
		open?: boolean;
		menu?: boolean;
	} = $props();

	const id = $props.id();
	let root: HTMLDivElement;
	let panel = $state<HTMLDivElement>();
	/** Dịch ngang để bảng không tràn ra ngoài vùng nhìn thấy (nút nằm giữa thanh trên, màn hình hẹp, cột lề hẹp). */
	let shift = $state(0);
	/** Mở ngược lên trên khi bên dưới nút không đủ chỗ. */
	let up = $state(false);
	/** Bề ngang tối đa: không rộng hơn vùng được phép nằm. */
	let room = $state(0);
	const toggle = () => (open = !open);
	const close = () => (open = false);
	const EDGE = 8;
	const GAP = 6;

	/** Vùng bảng được phép nằm: màn hình, thu hẹp theo mọi khung chứa có cắt nội dung (cột cuộn, hộp thoại). */
	function bounds() {
		const b = { left: EDGE, right: document.documentElement.clientWidth - EDGE, top: EDGE, bottom: innerHeight - EDGE };
		for (let el = root.parentElement; el && el !== document.body; el = el.parentElement) {
			const cs = getComputedStyle(el);
			if (cs.overflowX === 'visible' && cs.overflowY === 'visible') continue;
			const r = el.getBoundingClientRect();
			b.left = Math.max(b.left, r.left + EDGE);
			b.right = Math.min(b.right, r.right - EDGE);
			b.top = Math.max(b.top, r.top + EDGE);
			b.bottom = Math.min(b.bottom, r.bottom - EDGE);
		}
		return b;
	}
	function fit() {
		if (!panel) return;
		const b = bounds();
		const r = panel.getBoundingClientRect();
		const t = root.getBoundingClientRect();
		// Tính từ vị trí nút và bề ngang mong muốn, không đọc lại state: effect gọi hàm này không được phụ thuộc vào thứ nó ghi.
		const wide = Math.max(0, Math.floor(b.right - b.left));
		const w = Math.min(width, wide);
		const natural = align === 'end' ? t.right - w : t.left;
		room = wide;
		shift = Math.round(Math.min(Math.max(natural, b.left), Math.max(b.left, b.right - w)) - natural);
		up = t.bottom + GAP + r.height > b.bottom && t.top - b.top > b.bottom - t.bottom;
	}
	const items = () => [...(panel?.querySelectorAll<HTMLElement>('a[href], button:not(:disabled)') ?? [])];

	$effect(() => {
		if (!open || !panel) return;
		fit();
		addEventListener('resize', fit);
		document.addEventListener('keydown', escape, true);
		if (menu) {
			tick().then(() => (panel?.querySelector<HTMLElement>('[aria-checked="true"], [aria-current]') ?? items()[0])?.focus());
		}
		return () => {
			removeEventListener('resize', fit);
			document.removeEventListener('keydown', escape, true);
			shift = 0;
			up = false;
			room = 0;
		};
	});

	function outside(e: PointerEvent) {
		if (open && !root.contains(e.target as Node)) close();
	}
	function moved(e: FocusEvent) {
		if (open && e.target instanceof Node && !root.contains(e.target)) close();
	}
	function escape(e: KeyboardEvent) {
		if (!open || e.key !== 'Escape') return;
		e.preventDefault();
		e.stopPropagation();
		close();
		root.querySelector<HTMLElement>('[aria-controls]')?.focus();
	}
	function key(e: KeyboardEvent) {
		if (!open) return;
		if (e.key === 'Escape') {
			// Nằm trong hộp thoại thì Esc chỉ đóng bảng này, không đóng luôn hộp thoại.
			e.preventDefault();
			close();
			root.querySelector<HTMLElement>('[aria-controls]')?.focus();
			return;
		}
		if (!menu || !panel?.contains(document.activeElement)) return;
		const list = items();
		const i = list.indexOf(document.activeElement as HTMLElement);
		const to =
			e.key === 'ArrowDown' ? (i + 1) % list.length
			: e.key === 'ArrowUp' ? (i - 1 + list.length) % list.length
			: e.key === 'Home' ? 0
			: e.key === 'End' ? list.length - 1
			: -1;
		if (to < 0 || !list.length) return;
		e.preventDefault();
		list[to].focus();
	}
</script>

<svelte:window onpointerdown={outside} onkeydown={key} />
<svelte:document onfocusin={moved} />

<div class="pop" bind:this={root}>
	{@render trigger({ open, toggle, id })}
	{#if open}
		<div class="panel {align}" class:up {id} bind:this={panel} role="group" style:width="{width}px" style:max-width={room ? `${room}px` : undefined} style:--shift="{shift}px">
			{@render children({ close })}
		</div>
	{/if}
</div>

<style>
	.pop {
		position: relative;
		display: inline-flex;
		min-width: 0;
		max-width: 100%;
	}
	/* Tấm phiếu: giấy, viền mảnh, một nét mực đậm ở mép trên. */
	.panel {
		position: absolute;
		top: calc(100% + 6px);
		z-index: 50;
		max-width: calc(100vw - 16px);
		max-height: min(70vh, 560px);
		overflow-y: auto;
		overscroll-behavior: contain;
		scrollbar-width: thin;
		border: 1px solid var(--border-strong);
		border-top: 2px solid var(--text);
		border-radius: 2px;
		background: var(--surface);
		color: var(--text);
		box-shadow: var(--shadow-lg);
		translate: var(--shift, 0) 0;
		animation: pop 0.18s var(--ease);
	}
	.up {
		top: auto;
		bottom: calc(100% + 6px);
		animation-name: pop-up;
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
			transform: translateY(-6px);
		}
	}
	@keyframes pop-up {
		from {
			opacity: 0;
			transform: translateY(6px);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.panel {
			animation: none;
		}
	}
</style>
