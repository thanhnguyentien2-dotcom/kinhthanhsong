<script lang="ts">
	import { tick, onDestroy, untrack } from 'svelte';
	import type { BookBundle } from '#lib/content/schema.ts';
	import { actRanges, placeOf, refLabel, verseIndex } from '#lib/content/resolve.ts';
	import { prefersReducedMotion, type Journey } from '#lib/engine/journey.svelte.ts';
	import type { Marks } from '#lib/engine/marks.svelte.ts';
	import { toUrl, pinLabel, type Pin, type Anchor, nearestVerse } from '#lib/engine/persist.ts';
	import { settings } from '#lib/app/settings.svelte.ts';
	import VerseBar from './VerseBar.svelte';
	import Companion from '#lib/features/companion/Companion.svelte';
	import Sketch from '#lib/scene/Sketch.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import { t } from '#lib/app/i18n.svelte.ts';
	import { builtIn, type TranslationInfo } from '#lib/features/translation/translations.svelte.ts';

	let {
		bundle,
		journey,
		text,
		marks,
		pin = null,
		anchor = null,
		onanchor,
		ready = true,
		translation = builtIn,
		boilFps = 0,
		onplate
	}: {
		bundle: BookBundle;
		journey: Journey;
		text: string[][];
		/** Câu người đọc tô màu (lưu cục bộ). */
		marks: Marks;
		/** Câu được liên kết chia sẻ trỏ tới: cuộn tới và nhấn mạnh một lúc. */
		pin?: Pin | null;
		/** Câu đã đọc dở lần trước: mở lại đặt câu này ở dòng đọc (một phần ba từ trên xuống). */
		anchor?: Anchor | null;
		/** Báo câu đang ở dòng đọc (đã chờ cuộn xong). */
		onanchor?: (a: Anchor) => void;
		ready?: boolean;
		/** Bản dịch đang hiển thị, để ghi nguồn và bản quyền. */
		translation?: TranslationInfo;
		/** Nét rung của tranh đang đọc (0 = đứng yên). */
		boilFps?: number;
		/** Bấm vào tranh đầu sự kiện: mở tranh, bản đồ và phần chi tiết ở cỡ lớn. */
		onplate?: (event: number) => void;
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
	let revealing = 0;
	/** Số lần người đọc tự cuộn (bánh xe, chạm, phím): đang khôi phục câu mà họ cuộn thì dừng. */
	let userMoves = 0;
	async function reveal(i: number, smooth: boolean, verseId?: string, atLine = false) {
		revealing++;
		try {
			await doReveal(i, smooth, verseId, atLine);
		} finally {
			revealing--;
			// Cuộn bằng code xong: lấy mẫu ngay cả khi khóa đồng bộ ngược còn hiệu lực, kẻo neo kẹt ở câu cũ.
			if (revealing === 0) scheduleAnchor(true);
		}
	}
	/** Nút ở bìa: cuộn tới sự kiện đầu tiên. */
	function startReading() {
		const el = scroller?.querySelector<HTMLElement>('#ev-0') ?? scroller?.querySelector<HTMLElement>('.chapter');
		if (!el) return;
		const top = el.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop - 8;
		scroller.scrollTo({ top, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
	}
	/** Khoảng cách từ đầu khung tới dòng đọc. */
	const lineY = () => Math.min(scroller.clientHeight * 0.34, 320);
	async function doReveal(i: number, smooth: boolean, verseId?: string, atLine = false) {
		const r = bundle.events[i].refs[0];
		const id = verseId ?? `c${r.c}v${r.v?.[0] ?? 1}`;
		// Lần cuộn mới thay thế lần cũ đang dở (đổi sự kiện liên tục, liên kết trỏ tới câu cụ thể…).
		const mine = ++revealToken;
		const moves = userMoves;
		await tick();
		if (mine !== revealToken) return;
		// Phông tải muộn làm chữ dàn lại: đợi phông (tối đa 1,5 giây) rồi mới đo.
		if (atLine && document.fonts?.ready) {
			await Promise.race([document.fonts.ready, wait(1500)]);
			if (mine !== revealToken) return;
		}
		// Đi tới đầu sự kiện thì cuộn tới tiêu đề sự kiện (nếu có) để thấy tên sự kiện.
		const el = (!verseId && scroller?.querySelector<HTMLElement>(`#ev-${i}`)) || scroller?.querySelector<HTMLElement>(`#${id}`);
		const section = el?.closest<HTMLElement>('.chapter');
		if (!el || !section) return;
		// Sự kiện đầu tiên khi mở sách: về hẳn đầu sách để thấy bìa. Đi tới nó bằng tay thì vào thẳng bài.
		const target = () => (i === 0 && !verseId && !smooth ? 0 : el.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop - (atLine ? lineY() : 16));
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
			if (mine !== revealToken || current !== i || (atLine && userMoves !== moves)) return;
			const off = target() - scroller.scrollTop;
			if (Math.abs(off) <= 4) return;
			programmaticUntil = performance.now() + 300;
			scroller.scrollTop += off;
			await frames(2);
		}
	}

	// ---- Neo theo câu: nhớ câu ở dòng đọc, đổi bản dịch hay cỡ chữ thì đặt lại đúng câu đó ----
	let at: Anchor | null = null;
	/** Sự kiện vừa được mở lại đúng câu đã neo. */
	let anchorEvent = -1;
	let anchorTimer: ReturnType<typeof setTimeout> | undefined;
	function sampleAnchor(force = false) {
		if (!scroller || revealing > 0) return;
		const wait = programmaticUntil - performance.now();
		if (!force && wait > 0) {
			// Đang trong khoảng khóa sau lần cuộn bằng code: hẹn lại thay vì bỏ mẫu.
			clearTimeout(anchorTimer);
			anchorTimer = setTimeout(sampleAnchor, wait + 10);
			return;
		}
		const r = scroller.getBoundingClientRect();
		const y = r.top + lineY();
		const probe = document.elementFromPoint(r.left + r.width / 2, y);
		// Câu ở dòng đọc = câu cuối cùng bắt đầu ở hoặc trên dòng đó (khớp với cách đặt câu lên dòng đọc).
		const ch = probe?.closest<HTMLElement>('.chapter');
		const list = ch ? [...ch.querySelectorAll<HTMLElement>('.verse')] : [];
		const above = list.filter((v) => v.getBoundingClientRect().top <= y + 4);
		const el = above.at(-1) ?? list[0] ?? null;
		if (!el) return;
		const a = { c: +el.dataset.c!, v: +el.dataset.v! };
		if (at && at.c === a.c && at.v === a.v) return;
		at = a;
		onanchor?.(a);
	}
	/** Đặt neo từ nơi đã biết chắc (liên kết, tìm kiếm, khôi phục) và báo ngay để lưu. */
	function setAnchor(a: Anchor) {
		at = a;
		onanchor?.(a);
	}
	function scheduleAnchor(force = false) {
		clearTimeout(anchorTimer);
		anchorTimer = setTimeout(() => sampleAnchor(force), 150);
	}
	/** Đặt lại câu đã neo sau khi chữ dàn lại (bản dịch hoặc cỡ chữ đổi). */
	function reanchor() {
		focusKey = '';
		fromScroll = -1;
		const a = at ?? (untrack(() => anchor));
		const v = a && text[a.c - 1] ? { c: a.c, v: nearestVerse(text[a.c - 1].length, a.v) } : null;
		// Chỉ dùng lại neo nếu câu đó vẫn thuộc sự kiện đang đọc.
		if (v && v.v >= 1 && table[v.c - 1]?.[v.v - 1] === untrack(() => current)) reveal(untrack(() => current), false, `c${v.c}v${v.v}`, true);
		else reveal(untrack(() => current), false);
	}
	// svelte-ignore state_referenced_locally
	let lastText = text;
	$effect(() => {
		if (text === lastText || !ready) return;
		lastText = text;
		reanchor();
	});
	// svelte-ignore state_referenced_locally
	let lastSize = settings.readingSize;
	$effect(() => {
		const size = settings.readingSize;
		if (size === lastSize) return;
		lastSize = size;
		if (ready) untrack(reanchor);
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
	/** Về đúng câu đã neo (Back/Forward của trình duyệt): đặt câu ở dòng đọc, không nhấn mạnh như kết quả tìm kiếm. */
	export function restoreAnchor(c: number, v: number): boolean {
		const i = table[c - 1]?.[v - 1] ?? -1;
		if (i < 0) return false;
		wanted = null;
		fromScroll = -1;
		clickTarget = -1;
		setAnchor({ c, v });
		anchorEvent = i;
		if (i !== journey.index) journey.goto(i);
		else reveal(i, false, `c${c}v${v}`, true);
		return true;
	}
	function showWanted(i: number) {
		if (!wanted) return;
		const w = wanted;
		wanted = null;
		setAnchor({ c: w.c, v: w.a });
		anchorEvent = i;
		pinShown = w;
		setTimeout(() => pinShown === w && (pinShown = null), 4000);
		reveal(i, true, `c${w.c}v${w.a}`, true);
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
		// Lần mở đầu: về đúng câu đã đọc dở (nếu còn thuộc sự kiện này), đặt ở dòng đọc.
		// Dữ liệu dựng lại (chữ tải xong…) mà vẫn đang ở sự kiện đã khôi phục: giữ câu đang neo, không nhảy về đầu sự kiện.
		const back =
			current === anchorEvent && at && table[at.c - 1]?.[at.v - 1] === current
				? at
				: !revealed && !pin && anchor && table[anchor.c - 1]?.[anchor.v - 1] === current
					? anchor
					: null;
		anchorEvent = back ? current : -1;
		if (back) setAnchor(back);
		if (hit && pin) {
			setAnchor({ c: pin.c, v: pin.a });
			anchorEvent = current;
		}
		focusKey = '';
		const smooth = revealed && !hit;
		revealed = true;
		if (back) reveal(current, false, `c${back.c}v${back.v}`, true);
		else reveal(current, smooth, hit && pin ? `c${pin.c}v${pin.a}` : undefined);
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
		scheduleAnchor();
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
			// Điểm dò nằm giữa cột chữ, khoảng một phần ba từ trên xuống: tranh và tiêu đề của sự kiện
			// vừa lên tới đó là hành trình chuyển sang sự kiện ấy.
			const at = document.elementFromPoint(r.left + r.width / 2, r.top + Math.min(r.height * 0.34, 320));
			const hit = at?.closest<HTMLElement>('[data-c], [data-ei]');
			let i: number | undefined;
			if (hit?.dataset.ei) i = +hit.dataset.ei;
			else if (hit) i = table[+hit.dataset.c! - 1]?.[+hit.dataset.v! - 1];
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
	const markUser = () => {
		userScrolled = true;
		userMoves++;
	};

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
		clearTimeout(anchorTimer);
		clearTimeout(noticeTimer);
	});
</script>

{#snippet evnav(ei: number)}
	<nav class="evnav" aria-label={t('turnLabel')}>
		{#if ei > 0}
			<button type="button" class="ev-prev" onclick={() => journey.goto(ei - 1, true)} aria-label={t('prevEvent', { t: bundle.events[ei - 1].title })}>
				<Icon name="chevron-left" size={18} />
			</button>
		{/if}
		{#if ei < bundle.events.length - 1}
			<button type="button" class="ev-next" onclick={() => journey.goto(ei + 1, true)} aria-label={t('nextEvent', { t: bundle.events[ei + 1].title })}>
				<small>{t('nextShort')}</small>
				<strong><b>{ei + 2}</b>{bundle.events[ei + 1].title}</strong>
				<Icon name="arrow-right" size={18} />
			</button>
		{/if}
	</nav>
{/snippet}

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
	<header class="frontis">
		<span class="kicker">{t('nEvents', { n: bundle.events.length })} · {text.length} {t('chapters')}</span>
		<h1>{bundle.meta.title}</h1>
		<span class="orn" aria-hidden="true"></span>
		<p>{bundle.meta.intro}</p>
		<button type="button" class="start" onclick={startReading}>{t('startReading')}<Icon name="chevron-down" size={18} /></button>
	</header>
	{#each text as verses, ci (ci)}
		<section class="chapter" data-ch={ci + 1} aria-label={t('chapter', { n: ci + 1 })}>
			{#each segments[ci] as seg, si (seg.from)}
				{#if seg.header}
					{#if seg.ei > 0}{@render evnav(seg.ei - 1)}{/if}
					{@const e = bundle.events[seg.ei]}
					{@const pl = placeOf(bundle, e, journey.hypothesis)}
					{@const sc = e.scene ? bundle.scenes[e.scene] : undefined}
					{@const who = e.characters.map((id) => bundle.characters[id]?.name).filter(Boolean).join(', ')}
					<header class="event-head" id="ev-{seg.ei}" data-ei={seg.ei} class:current={seg.ei === current}>
						{#if sc && e.scene}
							<button type="button" class="plate" onclick={() => onplate?.(seg.ei)} aria-label="{t('bigScene')}: {e.title}">
								<!-- Chỉ dựng tranh quanh chỗ đang đọc; tranh tự vẽ ra khi người đọc cuộn tới. -->
								{#if Math.abs(seg.ei - current) <= 1}
									<Sketch scene={sc} id={e.scene} boilFps={seg.ei === current ? boilFps : 0} />
								{/if}
								<span class="zoom"><Icon name="layers" size={15} />{t('plateOpen')}</span>
							</button>
							<span class="cap" aria-hidden="true">{t('plateOpen')}</span>
						{/if}
						<span class="eyebrow"><b>{seg.ei + 1}</b>{#if actOf(seg.ei)}{actOf(seg.ei)}{/if}</span>
						<h2>{e.title}</h2>
						<p class="lead">{e.summary}</p>
						<span class="where"><span>{refLabel(bundle.meta.abbr, e.refs)}</span>{#if pl}<span>{pl.name}</span>{/if}{#if who}<span>{who}</span>{/if}</span>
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
	{/each}
	{@render evnav(bundle.events.length - 1)}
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

<Companion host={() => scroller} scroller book={bundle.meta.id} rev={text} />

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
		padding: 0 clamp(1.25rem,4vw,3.5rem) 30vh;
		background: var(--surface);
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
		max-width: 42em;
		margin: 0 auto;
	}
	/* Trang tựa của sách: tên sách thật lớn, một hoa văn nhỏ, rồi lời dẫn. */
	.frontis {
		display: flex;
		flex-direction: column;
		align-items: center;
		max-width: 42rem;
		justify-content: center;
		/* Bìa là một trang riêng: chiếm trọn khung nhìn, phần đọc bắt đầu ở trang kế. */
		min-height: calc(100dvh - 48px);
		margin: 0 auto 2.5rem;
		padding: 3rem 0;
		border-bottom: 1px solid var(--border);
		text-align: center;
	}
	.frontis .kicker {
		font: 600 0.75rem/1.4 var(--font-ui);
		letter-spacing: 0.16em;
		text-transform: uppercase;
		color: var(--rubric);
	}
	.frontis h1 {
		margin: 1rem 0 0;
		font: 650 clamp(3.25rem, 7vw, 5.75rem) / .98 var(--font-serif);
		letter-spacing: -0.025em;
		text-wrap: balance;
	}
	.start {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		min-height: 48px;
		margin-top: 2.25rem;
		padding: 0 1.5rem;
		border: 1px solid var(--text);
		border-radius: 999px;
		background: none;
		color: var(--text);
		font: 600 0.875rem var(--font-ui);
		letter-spacing: 0.06em;
		cursor: pointer;
		transition: background-color 0.15s, color 0.15s;
	}
	.start:hover {
		background: var(--text);
		color: var(--surface);
	}
	.orn {
		width: 9px;
		height: 9px;
		margin: 1.75rem 0;
		background: var(--rubric);
		rotate: 45deg;
		box-shadow: 22px -22px 0 -2.5px var(--border-strong), -22px 22px 0 -2.5px var(--border-strong);
	}
	.frontis p {
		font: italic 400 1.1875rem/1.65 var(--font-serif);
		color: var(--text-2);
		text-wrap: balance;
	}
	/* Nhãn chương: chữ nhỏ viết hoa nằm giữa hai vạch mảnh. */
	h3 {
		display: flex;
		align-items: center;
		gap: 0.875rem;
		margin: 1.25rem 0 0.625rem;
		font: 600 0.6875rem/1 var(--font-ui);
		letter-spacing: 0.16em;
		text-transform: uppercase;
		color: var(--text-3);
	}
	h3::before,
	h3::after {
		content: '';
		flex: 1;
		height: 1px;
		background: var(--border);
	}
	/* Mở đầu sự kiện: tranh dán vào trang, số thứ tự son đỏ, tên sự kiện, lời dẫn in nghiêng. */
	.event-head {
		display: flex;
		flex-direction: column;
		margin: clamp(2rem, 6vh, 4rem) 0 1rem;
		scroll-margin-top: 0.5rem;
	}
	.chapter:first-of-type .event-head:first-child {
		margin-top: 0;
	}
	.plate {
		position: relative;
		display: block;
		width: min(100%, calc(44vh * 4 / 3));
		aspect-ratio: 4 / 3;
		margin: 0 auto 1.25rem;
		padding: 0;
		overflow: hidden;
		border: 1px solid color-mix(in srgb,var(--border-strong) 78%,transparent);
		border-radius: 14px;
		background-color: var(--paper);
		background-image: radial-gradient(circle, var(--paper-dot) 1px, transparent 1.3px);
		background-size: 18px 18px;
		cursor: zoom-in;
		box-shadow: 0 20px 48px -28px rgb(35 32 23 / .58);
		transition: border-color .22s, translate .22s, box-shadow .22s;
	}
	.plate:hover {
		border-color: var(--text);
		translate: 0 -3px;
		box-shadow: 0 28px 58px -28px rgb(35 32 23 / .68);
	}
	.zoom {
		position: absolute;
		right: 10px;
		bottom: 10px;
		display: inline-flex;
		align-items: center;
		gap: 6px;
		padding: 6px 10px;
		border: 1px solid color-mix(in srgb,var(--border) 70%,transparent);
		border-radius: 999px;
		background: color-mix(in srgb, var(--surface) 92%, transparent);
		backdrop-filter: blur(10px);
		color: var(--text-2);
		font: 600 0.75rem/1 var(--font-ui);
		opacity: 0;
		transition: opacity 0.2s;
	}
	/* Tranh màu nước có viền giấy xé 12px: đẩy nút vào trong để không vắt qua mép rách. */
	.plate:has(:global(svg.wc)) .zoom {
		right: 26px;
		bottom: 26px;
	}
	.plate:hover .zoom,
	.plate:focus-visible .zoom,
	.current .zoom {
		opacity: 1;
	}
	.event-head .eyebrow {
		display: flex;
		align-items: baseline;
		gap: 0.75rem;
		font: 700 0.7rem/1.3 var(--font-ui);
		letter-spacing: 0.14em;
		text-transform: uppercase;
		color: var(--rubric);
	}
	.event-head .eyebrow b {
		font: 700 1.5rem/1 var(--font-serif);
		letter-spacing: 0;
	}
	.event-head h2 {
		margin: 0.5rem 0 0;
		font: 650 clamp(2rem, 3.6vw, 2.6rem) / 1.06 var(--font-serif);
		letter-spacing: -0.02em;
		text-wrap: balance;
	}
	.event-head .lead {
		margin-top: 0.625rem;
		font: italic 400 1.15rem/1.55 var(--font-serif);
		color: var(--text-2);
	}
	.event-head .where {
		display: flex;
		flex-wrap: wrap;
		gap: .4rem .7rem;
		margin-top: 0.875rem;
		padding-top: 0.65rem;
		border-top: 1px solid var(--border);
		font: 500 0.8125rem/1.5 var(--font-ui);
		color: var(--text-3);
	}
	.event-head .where span + span::before {
		content: '';
		display: inline-block;
		width: 3px;
		height: 3px;
		margin: 0 .7em .22em 0;
		border-radius: 50%;
		background: var(--rubric);
	}
	.chapter > p + p {
		margin-top: 0.75rem;
	}
	p {
		margin: 0;
		font: 400 var(--reading-size) / var(--reading-leading) var(--font-reading);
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
		background: color-mix(in srgb,var(--accent-soft) 58%,transparent);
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
		color: var(--rubric);
		vertical-align: 0.45em;
		opacity: 0.85;
	}
	.source {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
		max-width: 42em;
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
	.cap,
	.evnav {
		display: none;
	}
	.cap {
		margin: -0.5rem 0 1.25rem;
		font: italic 400 0.8125rem/1.4 var(--font-serif);
		color: var(--text-3);
		text-align: center;
	}
	@media (max-width: 767px) {
		.zoom {
			display: none;
		}
		.cap {
			display: block;
		}
		.evnav {
			display: flex;
			align-items: stretch;
			gap: 0.5rem;
			max-width: 42em;
			margin: 2.5rem auto 0;
			padding-top: 0.75rem;
			border-top: 1px solid var(--border);
		}
		.evnav button {
			display: flex;
			align-items: center;
			min-height: 56px;
			border: 1px solid var(--border-strong);
			border-radius: 10px;
			background: none;
			color: var(--text);
			text-align: left;
			cursor: pointer;
		}
		.ev-prev {
			flex: none;
			justify-content: center;
			width: 56px;
		}
		.ev-next {
			flex: 1;
			display: grid !important;
			grid-template-columns: minmax(0, 1fr) auto;
			column-gap: 10px;
			padding: 8px 14px;
		}
		.ev-next small {
			grid-column: 1;
			font: 600 0.6875rem/1.4 var(--font-ui);
			letter-spacing: 0.14em;
			text-transform: uppercase;
			color: var(--rubric);
		}
		.ev-next strong {
			grid-column: 1;
			overflow: hidden;
			white-space: nowrap;
			text-overflow: ellipsis;
			font: 600 1rem/1.3 var(--font-serif);
		}
		.ev-next b {
			margin-right: 0.5em;
			font: 600 0.6875rem/1 var(--font-ui);
			color: var(--rubric);
		}
		.ev-next :global(svg) {
			grid-area: 1 / 2 / 3 / 3;
			color: var(--rubric);
		}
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
