<script lang="ts">
	import { tick, onDestroy } from 'svelte';
	import type { BookBundle } from '#lib/content/schema.ts';
	import { verseIndex } from '#lib/content/resolve.ts';
	import { prefersReducedMotion, type Journey } from '#lib/engine/journey.svelte.ts';
	import type { Marks } from '#lib/engine/marks.svelte.ts';
	import { toUrl, pinLabel, type Pin } from '#lib/engine/persist.ts';
	import VerseBar from './VerseBar.svelte';

	const TRANSLATION = 'Bản Truyền Thống 1925';

	let {
		bundle,
		journey,
		text,
		marks,
		pin = null,
		topInset = 0,
		ready = true,
		onreadingchange,
		oncontrolschange
	}: {
		bundle: BookBundle;
		journey: Journey;
		text: string[][];
		/** Câu người đọc tô màu (lưu cục bộ). */
		marks: Marks;
		/** Câu được liên kết chia sẻ trỏ tới: cuộn tới và nhấn mạnh một lúc. */
		pin?: Pin | null;
		/** Chiều cao phần nổi phía trên (thẻ sự kiện) che lên đầu khung đọc. */
		topInset?: number;
		ready?: boolean;
		onreadingchange?: (reading: boolean) => void;
		oncontrolschange?: (hidden: boolean) => void;
	} = $props();

	let scroller: HTMLDivElement;
	const table = $derived(verseIndex(bundle.events, text));
	const current = $derived(journey.index);
	/** Thời điểm cuộn do code; trong khoảng này bỏ qua đồng bộ ngược từ văn bản. */
	let programmaticUntil = 0;
	let userScrolled = false;
	/** Sự kiện vừa được chọn bằng cách cuộn văn bản — không tự cuộn lại. */
	let fromScroll = -1;
	/** Sự kiện vừa được chọn bằng cách chạm vào câu; trong lúc bản đồ đi tới đó, văn bản không cuộn. */
	let clickTarget = -1;
	let clickUntil = 0;

	// Thẻ đổi chiều cao (thu gọn/mở rộng, đổi sự kiện) → bù scrollTop để chữ đang đọc đứng yên.
	let prevInset = 0;
	$effect(() => {
		const d = topInset - prevInset;
		prevInset = topInset;
		if (!scroller || !d || scroller.scrollTop <= 0) return;
		programmaticUntil = performance.now() + 200;
		scroller.scrollTop += d;
	});

	/** Cuộn tới câu đầu tiên của sự kiện `i`, rồi kiểm tra lại cho khớp. */
	let revealToken = 0;
	let revealed = false;
	async function reveal(i: number, smooth: boolean, verseId?: string) {
		const r = bundle.events[i].refs[0];
		const id = verseId ?? `c${r.c}v${r.v?.[0] ?? 1}`;
		// Lần cuộn mới thay thế lần cũ đang dở (đổi sự kiện liên tục, liên kết trỏ tới câu cụ thể…).
		const mine = ++revealToken;
		await tick();
		if (mine !== revealToken) return;
		const el = scroller?.querySelector<HTMLElement>(`#${id}`);
		const section = el?.closest<HTMLElement>('.chapter');
		if (!el || !section) return;
		const target = () => el.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop - topInset - 16;
		programmaticUntil = performance.now() + 1500;
		// Chương ngoài màn hình chưa được dựng (content-visibility), nên tới chương trước
		// rồi mới đo vị trí câu.
		if (Math.abs(section.offsetTop - scroller.scrollTop) > scroller.clientHeight * 2) {
			scroller.scrollTop = section.offsetTop;
			await frames(2);
			if (mine !== revealToken) return;
		}
		scroller.scrollTo({ top: target(), behavior: smooth && !prefersReducedMotion() ? 'smooth' : 'auto' });
		// Các chương vừa dựng xong có thể cao khác ước lượng, làm câu lệch khỏi đích: chỉnh lại một lần.
		await wait(smooth ? 700 : 50);
		if (mine !== revealToken || current !== i) return;
		const off = target() - scroller.scrollTop;
		if (Math.abs(off) > 4) {
			programmaticUntil = performance.now() + 300;
			scroller.scrollTop += off;
		}
	}
	const frames = (n: number) =>
		new Promise<void>((done) => {
			const f = (k: number) => requestAnimationFrame(() => (k > 1 ? f(k - 1) : done()));
			f(n);
		});
	const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

	// Liên kết trỏ tới một câu: cuộn thẳng tới câu đó (một lần), nhấn mạnh vài giây rồi buông.
	let pinDone = false;
	let pinShown = $state<Pin | null>(null);
	$effect(() => {
		if (!pin || pinDone) return;
		pinShown = pin;
		const t = setTimeout(() => (pinShown = null), 6000);
		return () => clearTimeout(t);
	});

	// Sự kiện đổi → cuộn văn bản tới câu đầu tiên của sự kiện.
	$effect(() => {
		if (!ready) return;
		if (current === fromScroll) return;
		if (clickTarget >= 0 && performance.now() < clickUntil) {
			if (current === clickTarget) clickTarget = -1;
			return;
		}
		const hit = pin && !pinDone && table[pin.c - 1]?.[pin.a - 1] === current;
		if (hit && pin) pinDone = true;
		focusKey = '';
		const smooth = revealed && !hit;
		revealed = true;
		reveal(current, smooth, hit && pin ? `c${pin.c}v${pin.a}` : undefined);
	});

	// Người dùng cuộn → câu ở đầu khung đọc thuộc sự kiện nào thì bản đồ nhảy tới đó.
	let raf = 0;
	let sceneTimer: ReturnType<typeof setTimeout> | undefined;
	let pendingScene = -1;
	function cancelSceneChange() {
		clearTimeout(sceneTimer);
		sceneTimer = undefined;
		pendingScene = -1;
	}
	let reading = false;
	let lastScrollTop = 0;
	let scrollTravel = 0;
	function onScroll() {
		const delta = scroller.scrollTop - lastScrollTop;
		lastScrollTop = scroller.scrollTop;
		if (performance.now() >= programmaticUntil) {
			if (userScrolled && Math.abs(delta) > 0.5) {
				scrollTravel = Math.sign(delta) === Math.sign(scrollTravel) ? scrollTravel + delta : delta;
				if (scroller.scrollTop <= 8 || scrollTravel < -20) { oncontrolschange?.(false); scrollTravel = 0; }
				else if (scrollTravel > 32) { oncontrolschange?.(true); scrollTravel = 0; }
			}
			const next = scroller.scrollTop > topInset + 48;
			if (next !== reading) { reading = next; onreadingchange?.(next); }
		} else scrollTravel = 0;
		// Người đọc cuộn thì thanh của cú chạm biến mất; còn cuộn do code (thẻ đổi chiều cao…) thì thanh bám theo câu.
		if (bar) {
			if (bar.via === 'click' && performance.now() >= programmaticUntil) bar = null;
			else placeBar();
		}
		if (!userScrolled || journey.playing || performance.now() < programmaticUntil) {
			cancelSceneChange();
			return;
		}
		cancelAnimationFrame(raf);
		raf = requestAnimationFrame(() => {
			const r = scroller.getBoundingClientRect();
			const at = document.elementFromPoint(r.left + 40, r.top + topInset + 24);
			const hit = at?.closest<HTMLElement>('[data-c]');
			let i: number | undefined;
			if (hit) i = table[+hit.dataset.c! - 1]?.[+hit.dataset.v! - 1];
			// Tiêu đề/khoảng trống giữa chương không xác định được sự kiện: giữ cảnh hiện tại.
			if (i === undefined || i < 0 || i === journey.index) {
				cancelSceneChange();
				return;
			}
			if (pendingScene === i) return;
			cancelSceneChange();
			pendingScene = i;
			const candidate = i;
			sceneTimer = setTimeout(() => {
				cancelSceneChange();
				if (journey.playing || performance.now() < programmaticUntil) return;
				fromScroll = candidate;
				journey.goto(candidate);
			}, 120);
		});
	}
	const markUser = () => (userScrolled = true);

	// ---- Chọn câu: chạm/Enter để bản đồ tới sự kiện; chọn chữ thì chỉ hiện thanh thao tác ----
	type Bar = { c: number; a: number; b: number; via: 'click' | 'selection'; x: number; y: number };
	let bar = $state<Bar | null>(null);
	let notice = $state('');
	let noticeTimer = 0;
	const say = (msg: string) => {
		notice = msg;
		clearTimeout(noticeTimer);
		noticeTimer = window.setTimeout(() => (notice = ''), 2200);
	};

	const hasSelection = () => !!getSelection()?.toString().trim();

	/** Các câu mà vùng chọn chữ đang chạm tới (trong một chương). */
	function selectedVerses(): { c: number; a: number; b: number; rect: DOMRect } | null {
		const sel = getSelection();
		if (!sel || sel.isCollapsed || !sel.rangeCount) return null;
		const range = sel.getRangeAt(0);
		if (!scroller?.contains(range.commonAncestorContainer)) return null;
		const verseOf = (n: Node | null) => (n instanceof Element ? n : n?.parentElement)?.closest<HTMLElement>('.verse') ?? null;
		const a = verseOf(sel.anchorNode);
		const f = verseOf(sel.focusNode);
		if (!a && !f) return null;
		const first = a ?? f!;
		const last = f ?? a!;
		const c = +first.dataset.c!;
		const [v1, v2] = [+first.dataset.v!, +(last.dataset.c === first.dataset.c ? last.dataset.v! : first.dataset.v!)].sort((x, y) => x - y);
		return { c, a: v1, b: v2, rect: range.getBoundingClientRect() };
	}

	/** Đặt thanh thao tác dưới câu (hoặc trên câu nếu hết chỗ), luôn nằm trong khung đọc: không đè lên thẻ hay thanh thời gian. */
	function barAt(rect: DOMRect, below: boolean): { x: number; y: number } {
		const W = 250;
		const H = 44;
		const view = scroller.getBoundingClientRect();
		const [minY, maxY] = [view.top + topInset + 4, view.bottom - H - 6];
		const x = Math.min(Math.max(rect.left + rect.width / 2 - W / 2, 8), innerWidth - W - 8);
		let y = below ? rect.bottom + 10 : rect.top - H - 8;
		if (y > maxY) y = rect.top - H - 8;
		if (y < minY) y = Math.min(Math.max((rect.top + rect.bottom) / 2 - H / 2, minY), maxY);
		return { x, y };
	}
	function placeBar() {
		if (!bar) return;
		const rect = bar.via === 'selection' ? selectedVerses()?.rect : verseEl(bar.c, bar.a)?.getBoundingClientRect();
		if (!rect) return void (bar = null);
		bar = { ...bar, ...barAt(rect, true) };
	}
	const verseEl = (c: number, v: number) => scroller?.querySelector<HTMLElement>(`#c${c}v${v}`) ?? null;

	// Chọn chữ bằng chuột hay bằng cách giữ ngón tay: hiện thanh thao tác (đợi một chút cho vùng chọn ổn định).
	let selTimer = 0;
	function onSelectionChange() {
		clearTimeout(selTimer);
		selTimer = window.setTimeout(() => {
			const s = selectedVerses();
			if (s) bar = { c: s.c, a: s.a, b: s.b, via: 'selection', ...barAt(s.rect, true) };
			else if (bar?.via === 'selection') bar = null;
		}, 350);
	}

	function pick(c: number, v: number) {
		// Đang bôi chọn chữ thì cú nhả chuột không phải là "chọn câu".
		if (hasSelection()) return;
		const i = table[c - 1][v - 1];
		if (i >= 0 && i !== journey.index) {
			// Người đọc đã thấy câu này rồi: bản đồ đi tới sự kiện, còn văn bản đứng yên (không cuộn về đầu sự kiện).
			clickTarget = i;
			clickUntil = performance.now() + 6000;
			journey.goto(i, true);
		}
		const el = verseEl(c, v);
		if (el) bar = { c, a: v, b: v, via: 'click', ...barAt(el.getBoundingClientRect(), true) };
	}

	const refText = (b: Bar) => `${bundle.meta.abbr} ${b.c}:${b.a}${b.b > b.a ? `–${b.b}` : ''}`;
	const quote = (b: Bar) =>
		`${refText(b)}\n` +
		Array.from({ length: b.b - b.a + 1 }, (_, k) => `${b.a + k} ${text[b.c - 1][b.a + k - 1]}`).join('\n') +
		`\n— ${TRANSLATION}`;
	const linkTo = (b: Bar) => {
		const e = bundle.events[table[b.c - 1][b.a - 1] >= 0 ? table[b.c - 1][b.a - 1] : journey.index].id;
		return location.origin + toUrl(bundle, { e, h: journey.hypothesis }, { c: b.c, a: b.a, b: b.b });
	};

	async function toClipboard(str: string): Promise<boolean> {
		try {
			await navigator.clipboard.writeText(str);
			return true;
		} catch {
			// Trình duyệt chặn Clipboard API (trang không an toàn, iframe…): dùng cách cũ.
			const ta = Object.assign(document.createElement('textarea'), { value: str });
			ta.style.cssText = 'position:fixed;opacity:0;top:0;left:0';
			document.body.append(ta);
			ta.select();
			const ok = document.execCommand('copy');
			ta.remove();
			return ok;
		}
	}
	async function doCopy() {
		if (!bar) return;
		say((await toClipboard(quote(bar))) ? `Đã chép ${refText(bar)}` : 'Không chép được');
		bar = null;
	}
	async function doShare() {
		if (!bar) return;
		const url = linkTo(bar);
		const ref = refText(bar);
		if (navigator.share) {
			try {
				await navigator.share({ title: `${ref} | ${bundle.meta.shortTitle}`, text: ref, url });
			} catch {
				return; // người dùng đóng hộp chia sẻ
			}
		} else say((await toClipboard(url)) ? 'Đã chép liên kết' : 'Không chép được liên kết');
		bar = null;
	}
	function doMark() {
		if (!bar) return;
		const on = marks.toggle(bar.c, bar.a, bar.b);
		say(on ? `Đã tô ${refText(bar)}` : `Đã bỏ tô ${refText(bar)}`);
		getSelection()?.removeAllRanges();
		bar = null;
	}
	const closeBar = () => {
		bar = null;
		getSelection()?.removeAllRanges();
	};

	// ---- Bàn phím: chỉ một câu nhận Tab (không phải 1.213), mũi tên đi giữa các câu ----
	const keyOf = (r: { c: number; v?: [number, number] }) => `${r.c}:${r.v?.[0] ?? 1}`;
	let focusKey = $state('');
	const rover = $derived(focusKey || keyOf(bundle.events[current].refs[0]));

	function onVerseKey(e: KeyboardEvent, c: number, v: number) {
		if (e.key === 'Enter' || e.key === ' ') {
			e.preventDefault();
			pick(c, v);
		} else if (e.key === 'Escape' && bar) {
			closeBar();
		} else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
			e.preventDefault();
			const dir = e.key === 'ArrowDown' ? 1 : -1;
			let [nc, nv] = [c, v + dir];
			if (nv < 1) [nc, nv] = [c - 1, text[c - 2]?.length ?? 0];
			else if (nv > text[c - 1].length) [nc, nv] = [c + 1, 1];
			if (nv >= 1 && text[nc - 1]) verseEl(nc, nv)?.focus();
		}
	}
	onDestroy(() => {
		cancelSceneChange();
		revealToken++;
		if (typeof cancelAnimationFrame !== 'undefined') cancelAnimationFrame(raf);
		clearTimeout(selTimer);
		clearTimeout(noticeTimer);
	});
</script>

<svelte:document onselectionchange={onSelectionChange} />
<svelte:window onkeydown={(e) => e.key === 'Escape' && bar && closeBar()} />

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
		<section class="chapter" data-ch={ci + 1} aria-label="Chương {ci + 1}">
			<h3><span class="sr">Chương </span>{ci + 1}</h3>
			<p>
				{#each verses as verse, vi (vi)}
					{@const ei = table[ci][vi]}
					{@const inPin = pinShown && pinShown.c === ci + 1 && vi + 1 >= pinShown.a && vi + 1 <= pinShown.b}
					<span
						id="c{ci + 1}v{vi + 1}"
						data-c={ci + 1}
						data-v={vi + 1}
						class="verse"
						class:linked={ei >= 0}
						class:active={ei === current}
						class:marked={marks.has(ci + 1, vi + 1)}
						class:pinned={inPin}
						class:first={vi === 0}
						role="button"
						tabindex={rover === `${ci + 1}:${vi + 1}` ? 0 : -1}
						aria-label={marks.has(ci + 1, vi + 1) ? 'Câu đã tô màu' : undefined}
						onclick={() => pick(ci + 1, vi + 1)}
						onfocus={() => (focusKey = `${ci + 1}:${vi + 1}`)}
						onkeydown={(e) => onVerseKey(e, ci + 1, vi + 1)}
						><sup>{vi + 1}</sup>{verse}
					</span>
				{/each}
			</p>
		</section>
	{/each}
	<p class="source">{TRANSLATION}, thuộc phạm vi công cộng.</p>
</div>

{#if bar}
	<VerseBar
		x={bar.x}
		y={bar.y}
		label={refText(bar)}
		marked={marks.allMarked(bar.c, bar.a, bar.b)}
		oncopy={doCopy}
		onshare={doShare}
		onmark={doMark}
		onclose={closeBar}
	/>
{/if}
<div class="toast" class:show={!!notice} role="status" aria-live="polite">{notice}</div>

<style>
	.reader {
		position: relative;
		overflow-y: auto;
		padding: 0.75rem 1.75rem 3rem;
		overscroll-behavior: contain;
		scrollbar-width: thin;
		scrollbar-color: var(--line-strong) transparent;
	}
	.reader:focus:not(:focus-visible) {
		outline: none;
	}
	.chapter {
		/* Trình duyệt bỏ qua dựng hình các chương ngoài màn hình. */
		content-visibility: auto;
		contain-intrinsic-size: auto 1200px;
		display: flow-root;
		max-width: 36em;
		margin: 0 auto;
		padding-top: 1.25rem;
	}
	/* Số chương lớn màu đỏ son ở đầu chương, chữ chảy quanh như bản in Kinh Thánh. */
	h3 {
		float: left;
		margin: 0.12em 0.18em 0 0;
		font: 600 3.6rem/0.8 var(--serif);
		font-variation-settings: 'opsz' 72;
		font-variant-numeric: lining-nums;
		color: var(--rubric);
	}
	.sr {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}
	p {
		margin: 0;
		font: 400 1.125rem/1.8 var(--serif);
		font-variation-settings: 'opsz' 14;
		color: var(--ink);
		text-wrap: pretty;
	}
	.verse {
		border-radius: 2px;
		box-decoration-break: clone;
		-webkit-box-decoration-break: clone;
		transition: background-color 0.3s;
	}
	.verse.first sup {
		display: none;
	}
	.verse.linked {
		cursor: pointer;
	}
	.verse.linked:hover {
		background: var(--hover);
	}
	/* Đoạn đang đọc: một lớp màu nhũ rất nhạt, không lấn át chữ. */
	.verse.active {
		background: var(--wash);
	}
	.verse.marked {
		background-image: linear-gradient(var(--mark), var(--mark));
		background-repeat: no-repeat;
		background-size: 100% 100%;
		box-shadow: inset 0 -2px 0 var(--mark-line);
	}
	.verse.marked.active {
		background-color: var(--wash);
	}
	.verse.pinned {
		animation: pin 1.4s ease-out 2;
		outline: 2px solid var(--rubric);
		outline-offset: 1px;
	}
	@keyframes pin {
		50% {
			outline-color: transparent;
		}
	}
	.verse:focus-visible {
		outline: 2px solid var(--rubric);
	}
	.toast {
		position: fixed;
		left: 50%;
		bottom: 5.5rem;
		z-index: 30;
		max-width: calc(100vw - 2rem);
		padding: 0.5rem 1rem;
		border-radius: 999px;
		background: var(--ink);
		color: var(--panel);
		font: 500 0.8125rem/1.3 var(--ui);
		transform: translate(-50%, 8px);
		opacity: 0;
		pointer-events: none;
		transition:
			opacity 0.2s,
			transform 0.2s;
	}
	.toast.show {
		opacity: 1;
		transform: translate(-50%, 0);
	}
	sup {
		margin: 0 0.15em 0 0.2em;
		font: 600 0.625rem var(--ui);
		color: var(--rubric);
		vertical-align: 0.6em;
		opacity: 0.9;
	}
	.source {
		max-width: 36em;
		margin: 2.5rem auto 0;
		padding-top: 1rem;
		border-top: 1px solid var(--line);
		font: italic 0.8125rem/1.5 var(--serif);
		color: var(--muted);
		text-align: center;
	}
	@media (max-width: 860px) {
		.reader { padding-inline: 1.125rem; }
		p { font-size: 1.0625rem; }
		h3 { font-size: 3.1rem; }
	}
	@media (prefers-reduced-motion: reduce) {
		.verse {
			transition: none;
		}
		.verse.pinned {
			animation: none;
		}
		.toast {
			transition: none;
		}
	}
</style>
