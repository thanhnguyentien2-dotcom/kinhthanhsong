<script lang="ts">
	import { tick } from 'svelte';
	import type { BookBundle } from '#lib/content/schema.ts';
	import { verseIndex } from '#lib/content/resolve.ts';
	import { prefersReducedMotion, type Journey } from '#lib/engine/journey.svelte.ts';

	let {
		bundle,
		journey,
		text,
		topInset = 0
	}: {
		bundle: BookBundle;
		journey: Journey;
		text: string[][];
		/** Chiều cao phần nổi phía trên (thẻ sự kiện) che lên đầu khung đọc. */
		topInset?: number;
	} = $props();

	let scroller: HTMLDivElement;
	const table = $derived(verseIndex(bundle.events, text));
	const current = $derived(journey.index);
	/** Thời điểm cuộn do code; trong khoảng này bỏ qua đồng bộ ngược từ văn bản. */
	let programmaticUntil = 0;
	let userScrolled = false;
	/** Sự kiện vừa được chọn bằng cách cuộn văn bản — không tự cuộn lại. */
	let fromScroll = -1;

	// Thẻ đổi chiều cao (thu gọn/mở rộng, đổi sự kiện) → bù scrollTop để chữ đang đọc đứng yên.
	let prevInset = 0;
	$effect(() => {
		const d = topInset - prevInset;
		prevInset = topInset;
		if (!scroller || !d || scroller.scrollTop <= 0) return;
		programmaticUntil = performance.now() + 200;
		scroller.scrollTop += d;
	});

	// Sự kiện đổi → cuộn văn bản tới câu đầu tiên của sự kiện.
	$effect(() => {
		if (current === fromScroll) return;
		const r = bundle.events[current].refs[0];
		const id = `c${r.c}v${r.v?.[0] ?? 1}`;
		tick().then(async () => {
			const el = scroller?.querySelector<HTMLElement>(`#${id}`);
			const section = el?.closest<HTMLElement>('.chapter');
			if (!el || !section) return;
			programmaticUntil = performance.now() + 1200;
			// Chương ngoài màn hình chưa được dựng (content-visibility), nên tới chương trước
			// rồi mới đo vị trí câu.
			if (Math.abs(section.offsetTop - scroller.scrollTop) > scroller.clientHeight * 2) {
				scroller.scrollTop = section.offsetTop;
				await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
			}
			const top = el.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop;
			scroller.scrollTo({ top: top - topInset - 16, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
		});
	});

	// Người dùng cuộn → câu ở đầu khung đọc thuộc sự kiện nào thì bản đồ nhảy tới đó.
	let raf = 0;
	function onScroll() {
		if (!userScrolled || journey.playing || performance.now() < programmaticUntil) return;
		cancelAnimationFrame(raf);
		raf = requestAnimationFrame(() => {
			const r = scroller.getBoundingClientRect();
			const hit = document.elementFromPoint(r.left + 40, r.top + topInset + 24)?.closest<HTMLElement>('[data-c]');
			if (!hit) return;
			const i = table[+hit.dataset.c! - 1]?.[+hit.dataset.v! - 1];
			if (i !== undefined && i >= 0 && i !== journey.index) {
				fromScroll = i;
				journey.goto(i);
			}
		});
	}
	const markUser = () => (userScrolled = true);

	function pick(c: number, v: number) {
		const i = table[c - 1][v - 1];
		fromScroll = -1;
		if (i >= 0) journey.goto(i, true);
	}
</script>

<!-- Vùng cuộn cần focus được để đọc bằng bàn phím; các handler chỉ để nhận biết người dùng tự cuộn. -->
<!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
<div
	class="reader"
	bind:this={scroller}
	onscroll={onScroll}
	onwheel={markUser}
	ontouchstart={markUser}
	onkeydown={markUser}
	role="region"
	aria-label="Văn bản Kinh Thánh"
	tabindex="0"
	style:padding-top="{topInset + 8}px"
	style:scroll-padding-top="{topInset + 8}px"
>
	{#each text as verses, ci (ci)}
		<section class="chapter" aria-label="Chương {ci + 1}">
			<h3>Chương {ci + 1}</h3>
			<p>
				{#each verses as verse, vi (vi)}
					{@const ei = table[ci][vi]}
					<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
					<span
						id="c{ci + 1}v{vi + 1}"
						data-c={ci + 1}
						data-v={vi + 1}
						class="verse"
						class:linked={ei >= 0}
						class:active={ei === current}
						role={ei >= 0 ? 'button' : undefined}
						tabindex={ei >= 0 ? 0 : undefined}
						onclick={() => ei >= 0 && pick(ci + 1, vi + 1)}
						onkeydown={(e) => e.key === 'Enter' && ei >= 0 && pick(ci + 1, vi + 1)}
						><sup>{vi + 1}</sup>{verse}
					</span>
				{/each}
			</p>
		</section>
	{/each}
	<p class="source">Bản Truyền Thống 1925, thuộc phạm vi công cộng.</p>
</div>

<style>
	.reader {
		position: relative;
		overflow-y: auto;
		padding: 0.5rem 1.25rem 3rem;
		overscroll-behavior: contain;
	}
	.reader:focus:not(:focus-visible) {
		outline: none;
	}
	.chapter {
		/* Trình duyệt bỏ qua dựng hình các chương ngoài màn hình. */
		content-visibility: auto;
		contain-intrinsic-size: auto 1200px;
	}
	h3 {
		margin: 1.5rem 0 0.5rem;
		font: 600 1rem/1.3 var(--serif);
		color: var(--muted);
	}
	p {
		margin: 0;
		max-width: 38em;
		font: 400 1.0625rem/1.75 var(--serif);
		color: var(--ink);
	}
	.verse {
		border-radius: 3px;
		transition: background-color 0.3s;
	}
	.verse.linked {
		cursor: pointer;
	}
	.verse.linked:hover {
		background: var(--hover);
	}
	.verse.active {
		background: var(--highlight);
		box-shadow: 0 0 0 2px var(--highlight);
	}
	.verse:focus-visible {
		outline: 2px solid var(--tekhelet);
	}
	sup {
		margin: 0 0.2em 0 0.1em;
		font: 600 0.6875rem var(--ui);
		color: var(--tekhelet);
		vertical-align: 0.5em;
	}
	.source {
		margin-top: 2rem;
		font: 0.8125rem/1.5 var(--ui);
		color: var(--muted);
	}
	@media (prefers-reduced-motion: reduce) {
		.verse {
			transition: none;
		}
	}
</style>
