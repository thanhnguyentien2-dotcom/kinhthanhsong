<script lang="ts">
	import { tick, onDestroy, untrack, type Snippet } from 'svelte';
	import type { BookBundle } from '#lib/content/schema.ts';
	import { actRanges, placeOf, refLabel, verseIndex } from '#lib/content/resolve.ts';
	import { prefersReducedMotion, type Journey } from '#lib/engine/journey.svelte.ts';
	import type { Marks } from '#lib/engine/marks.svelte.ts';
	import { toUrl, pinLabel, type Pin } from '#lib/engine/persist.ts';
	import VerseBar from './VerseBar.svelte';
	import { t } from '#lib/app/i18n.svelte.ts';
	import { builtIn, type TranslationInfo } from '#lib/features/translation/translations.svelte.ts';

	let {
		bundle,
		journey,
		text,
		marks,
		pin = null,
		ready = true,
		translation = builtIn,
		eventOnly = false,
		intro,
		onprogress
	}: {
		bundle: BookBundle;
		journey: Journey;
		text: string[][];
		/** Câu người đọc tô màu (lưu cục bộ). */
		marks: Marks;
		/** Câu được liên kết chia sẻ trỏ tới: cuộn tới và nhấn mạnh một lúc. */
		pin?: Pin | null;
		ready?: boolean;
		/** Bản dịch đang hiển thị, để ghi nguồn và bản quyền. */
		translation?: TranslationInfo;
		eventOnly?: boolean;
		intro?: Snippet;
		onprogress?: (progress: number) => void;
	} = $props();

	let scroller: HTMLDivElement;
	const table = $derived(verseIndex(bundle.events, text));
	const acts = $derived(actRanges(bundle));
	/**
	 * Mỗi chương chia thành các đoạn liền nhau cùng một sự kiện. Đoạn mở đầu một sự kiện có tiêu đề
	 * sự kiện ngay trong bài, để người đọc thấy rõ mình đang ở phần nào của câu chuyện.
	 */
	const segments = $derived(
		text.map((verses, ci) => {
			const out: { ei: number; from: number; to: number; header: boolean }[] = [];
			verses.forEach((_, vi) => {
				const ei = table[ci][vi];
				const last = out.at(-1);
				if (last && last.ei === ei) last.to = vi;
				else {
					const r = ei >= 0 ? bundle.events[ei].refs[0] : null;
					out.push({ ei, from: vi, to: vi, header: !!r && r.c === ci + 1 && (r.v?.[0] ?? 1) === vi + 1 });
				}
			});
			return out;
		})
	);
	const actOf = (i: number) => acts.find((a) => i >= a.from && i <= a.to)?.act.title;
	const current = $derived(journey.index);
	/** Thời điểm cuộn do code; trong khoảng này bỏ qua đồng bộ ngược từ văn bản. */
	let programmaticUntil = 0;
	let userScrolled = false;
	/** Sự kiện vừa được chọn bằng cách cuộn văn bản — không tự cuộn lại. */
	let fromScroll = -1;
	/** Sự kiện vừa được chọn bằng cách chạm vào câu; trong lúc bản đồ đi tới đó, văn bản không cuộn. */
	let clickTarget = -1;
	let clickUntil = 0;

	/** Cuộn tới câu đầu tiên của sự kiện `i`, rồi kiểm tra lại cho khớp. */
	let revealToken = 0;
	let revealed = false;
	async function reveal(i: number, smooth: boolean, verseId?: string) {
		if (eventOnly && !verseId) {
			await tick();
			scroller?.scrollTo({ top: 0, behavior: 'auto' });
			return;
		}
		const r = bundle.events[i].refs[0];
		const id = verseId ?? `c${r.c}v${r.v?.[0] ?? 1}`;
		// Lần cuộn mới thay thế lần cũ đang dở (đổi sự kiện liên tục, liên kết trỏ tới câu cụ thể…).
		const mine = ++revealToken;
		await tick();
		if (mine !== revealToken) return;
		// Đi tới đầu sự kiện thì cuộn tới tiêu đề sự kiện (nếu có) để thấy tên sự kiện.
		const el = (!verseId && scroller?.querySelector<HTMLElement>(`#ev-${i}`)) || scroller?.querySelector<HTMLElement>(`#${id}`);
		const section = el?.closest<HTMLElement>('.chapter');
		if (!el || !section) return;
		const target = () => el.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop - 16;
		programmaticUntil = performance.now() + 1500;
		// Chương ngoài màn hình chưa được dựng (content-visibility), nên tới chương trước
		// rồi mới đo vị trí câu.
		if (Math.abs(section.offsetTop - scroller.scrollTop) > scroller.clientHeight * 2) {
			scroller.scrollTop = section.offsetTop;
			await frames(2);
			if (mine !== revealToken) return;
		}
		scroller.scrollTo({ top: target(), behavior: smooth && !prefersReducedMotion() ? 'smooth' : 'auto' });
		// Các chương vừa dựng xong có thể cao khác ước lượng, làm câu lệch khỏi đích: chỉnh lại vài lần
		// cho tới khi đứng yên (đổi bản dịch làm mọi chương đổi chiều cao cùng lúc).
		await wait(smooth ? 700 : 50);
		for (let k = 0; k < 4; k++) {
			if (mine !== revealToken || current !== i) return;
			const off = target() - scroller.scrollTop;
			if (Math.abs(off) <= 4) return;
			programmaticUntil = performance.now() + 300;
			scroller.scrollTop += off;
			await frames(2);
		}
	}

	// Đổi bản dịch: giữ nguyên khung đọc, cuộn lại tới đầu sự kiện đang đọc.
	// svelte-ignore state_referenced_locally
	let lastText = text;
	$effect(() => {
		if (text === lastText || !ready) return;
		lastText = text;
		focusKey = '';
		fromScroll = -1;
		reveal(untrack(() => current), false);
	});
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

	/** Câu cần mở (từ ô tìm kiếm): đi tới sự kiện chứa nó, cuộn tới câu và nhấn mạnh. */
	let wanted: Pin | null = null;
	export function revealVerse(c: number, v: number) {
		const i = table[c - 1]?.[v - 1] ?? -1;
		if (i < 0) return;
		wanted = { c, a: v, b: v };
		fromScroll = -1;
		clickTarget = -1;
		if (i !== journey.index) journey.goto(i);
		else showWanted(i);
	}
	function showWanted(i: number) {
		if (!wanted) return;
		const w = wanted;
		wanted = null;
		pinShown = w;
		setTimeout(() => pinShown === w && (pinShown = null), 4000);
		reveal(i, true, `c${w.c}v${w.a}`);
	}

	// Sự kiện đổi → cuộn văn bản tới câu đầu tiên của sự kiện.
	$effect(() => {
		if (!ready) return;
		if (wanted && table[wanted.c - 1]?.[wanted.a - 1] === current) return showWanted(current);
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
	function onScroll() {
		if (eventOnly) {
			onprogress?.(Math.min(1, scroller.scrollTop / Math.max(1, scroller.scrollHeight - scroller.clientHeight)));
			if (bar) placeBar();
			return;
		}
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
			const at = document.elementFromPoint(r.left + 40, r.top + 24);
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
		const W = Math.min(390, innerWidth - 16);
		const H = 44;
		const view = scroller.getBoundingClientRect();
		const [minY, maxY] = [view.top + 4, view.bottom - H - 6];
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
		`\n— ${translation.title}`;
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
		say((await toClipboard(quote(bar))) ? t('copied', { r: refText(bar) }) : t('copyFailed'));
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
		} else say((await toClipboard(url)) ? t('linkCopied') : t('linkFailed'));
		bar = null;
	}
	function doMark() {
		if (!bar) return;
		const on = marks.toggle(bar.c, bar.a, bar.b);
		say(on ? t('marked', { r: refText(bar) }) : t('unmarked', { r: refText(bar) }));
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
	aria-label={t('bibleText')}
	tabindex="0"
>
	{@render intro?.()}
	{#each text as verses, ci (ci)}
		{#if !eventOnly || segments[ci].some((seg) => seg.ei === current)}
		<section class="chapter" data-ch={ci + 1} aria-label={t('chapter', { n: ci + 1 })}>
			{#each segments[ci].filter((seg) => !eventOnly || seg.ei === current) as seg, si (seg.from)}
				{#if seg.header && !eventOnly}
					{@const e = bundle.events[seg.ei]}
					{@const pl = placeOf(bundle, e, journey.hypothesis)}
					<header class="event-head" id="ev-{seg.ei}" class:current={seg.ei === current}>
						<span class="eyebrow">{t('event', { n: seg.ei + 1 })}{#if actOf(seg.ei)} · {actOf(seg.ei)}{/if}</span>
						<h2>{e.title}</h2>
						<span class="where">{refLabel(bundle.meta.abbr, e.refs)}{#if pl} · {pl.name}{/if}</span>
					</header>
				{/if}
				{#if si === 0}<h3>{t('chapter', { n: ci + 1 })}</h3>{/if}
			<p>
				{#each verses.slice(seg.from, seg.to + 1) as verse, k (k)}
					{@const vi = seg.from + k}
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
						role="button"
						tabindex={rover === `${ci + 1}:${vi + 1}` ? 0 : -1}
						aria-label={marks.has(ci + 1, vi + 1) ? t('markedVerse') : undefined}
						onclick={() => pick(ci + 1, vi + 1)}
						onfocus={() => (focusKey = `${ci + 1}:${vi + 1}`)}
						onkeydown={(e) => onVerseKey(e, ci + 1, vi + 1)}
						><sup>{vi + 1}</sup>{verse}
					</span>
				{/each}
			</p>
			{/each}
		</section>
		{/if}
	{/each}
	<footer class="source">
		<strong>{translation.title}</strong>
		{#if translation.copyright}
			<span>{translation.copyright}</span>
		{:else}
			<span>{t('publicDomain')}</span>
		{/if}
		{#if translation.online}
			<span>
				{#if translation.publisherUrl}<a href={translation.publisherUrl} target="_blank" rel="noopener">{translation.publisherUrl.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')}</a> · {/if}
				<a href="https://www.youversion.com" target="_blank" rel="noopener">YouVersion</a>
			</span>
		{/if}
	</footer>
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
		padding: 0.5rem 1.5rem 4rem;
		overscroll-behavior: contain;
		scroll-padding-top: 0.5rem;
		scrollbar-width: thin;
		scrollbar-color: var(--border-strong) transparent;
	}
	.reader:focus:not(:focus-visible) {
		outline: none;
	}
	.chapter {
		/* Trình duyệt bỏ qua dựng hình các chương ngoài màn hình. */
		content-visibility: auto;
		contain-intrinsic-size: auto 1200px;
		max-width: 38em;
		margin: 0 auto;
	}
	/* Nhãn chương: chữ nhỏ viết hoa, một vạch mảnh kéo dài. */
	h3 {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		margin: 2rem 0 0.75rem;
		font: 600 0.75rem/1 var(--font-ui);
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--text-3);
	}
	h3::after {
		content: '';
		flex: 1;
		height: 1px;
		background: var(--border);
	}
	/* Tiêu đề sự kiện ngay trong bài: vạch đậm phía trên, tên sự kiện, nơi chốn. */
	.event-head {
		display: flex;
		flex-direction: column;
		gap: 6px;
		margin: 2.25rem 0 0.5rem;
		padding-top: 1rem;
		border-top: 2px solid var(--text);
		scroll-margin-top: 0.5rem;
	}
	.event-head .eyebrow {
		font: 600 0.8125rem/1.3 var(--font-ui);
		color: var(--accent-text);
	}
	.event-head h2 {
		margin: 0;
		font: 700 1.75rem/1.2 var(--font-serif);
		letter-spacing: -0.01em;
		text-wrap: balance;
	}
	.event-head .where {
		font: 400 0.875rem/1.4 var(--font-ui);
		color: var(--text-2);
	}
	.chapter > p + p {
		margin-top: 0.75rem;
	}
	p {
		margin: 0;
		font: 400 var(--reading-size) / 1.8 var(--font-reading);
		color: var(--text);
		text-wrap: pretty;
	}
	.verse {
		border-radius: 4px;
		box-decoration-break: clone;
		-webkit-box-decoration-break: clone;
		transition: background-color 0.25s;
	}
	.verse.linked {
		cursor: pointer;
	}
	.verse.linked:hover {
		background: var(--surface-2);
	}
	.verse.marked {
		background-image: linear-gradient(var(--mark), var(--mark));
		background-repeat: no-repeat;
		background-size: 100% 100%;
		box-shadow: inset 0 -2px 0 var(--mark-line);
	}
	.verse.pinned {
		animation: pin 1.4s ease-out 2;
		outline: 2px solid var(--fire);
		outline-offset: 1px;
	}
	@keyframes pin {
		50% {
			outline-color: transparent;
		}
	}
	.verse:focus-visible {
		outline: 2px solid var(--accent);
	}
	sup {
		margin: 0 0.2em 0 0.25em;
		font: 600 0.6875em var(--font-ui);
		color: var(--accent-text);
		vertical-align: 0.45em;
		opacity: 0.85;
	}
	.source {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
		max-width: 38em;
		margin: 3rem auto 0;
		padding-top: 1.25rem;
		border-top: 1px solid var(--border);
		font: 0.8125rem/1.5 var(--font-ui);
		color: var(--text-3);
		text-align: center;
	}
	.source strong {
		color: var(--text-2);
		font-weight: 600;
	}
	.source a {
		color: inherit;
	}
	.toast {
		position: fixed;
		left: 50%;
		bottom: calc(6rem + env(safe-area-inset-bottom, 0px));
		z-index: 60;
		max-width: calc(100vw - 2rem);
		padding: 0.625rem 1rem;
		border-radius: 999px;
		background: var(--text);
		color: var(--bg);
		font: 500 0.8125rem/1.3 var(--font-ui);
		box-shadow: var(--shadow-lg);
		transform: translate(-50%, 8px);
		opacity: 0;
		pointer-events: none;
		transition:
			opacity 0.2s,
			transform 0.2s var(--ease);
	}
	.toast.show {
		opacity: 1;
		transform: translate(-50%, 0);
	}
	@media (max-width: 767px) {
		.reader {
			padding-inline: 1.125rem;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.verse.pinned {
			animation: none;
		}
	}
</style>
