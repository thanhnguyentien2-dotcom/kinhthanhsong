<script lang="ts">
	import { onMount, onDestroy, tick, untrack } from 'svelte';
	import { replaceState } from '$app/navigation';
	import TranslationPicker from '#lib/features/translation/TranslationPicker.svelte';
	import SettingsMenu from '#lib/features/shell/SettingsMenu.svelte';
	import { BookText, catalog } from '#lib/features/translation/translations.svelte.ts';
	import type { LibraryBook } from '#lib/features/search/search.ts';
	import { t, bookName } from '#lib/app/i18n.svelte.ts';
	import Icon from '#lib/ui/Icon.svelte';
	import Sheet from '#lib/ui/Sheet.svelte';
	import Companion from '#lib/features/companion/Companion.svelte';
	import * as persist from '#lib/engine/persist.ts';
	import { settings } from '#lib/app/settings.svelte.ts';

	/**
	 * Sách chưa có tranh và bản đồ: chỉ đọc văn bản. Một thanh đầu trang 48px, lưới chương (cột trái ở
	 * màn hình rộng, tấm trượt ở điện thoại) và một cột chữ. Dùng chung bản dịch, cỡ chữ và giao diện với
	 * trang sách đầy đủ.
	 */
	let { book, text, library = [] }: { book: { id: string; name: string }; text: string[][]; library?: LibraryBook[] } = $props();

	// svelte-ignore state_referenced_locally
	const KEY = `plain:${book.id}`;
	let chapter = $state(1);
	let pin = $state<number | null>(null);
	let pickerOpen = $state(false);
	let restored = $state(false);
	let article = $state<HTMLElement>();

	// svelte-ignore state_referenced_locally
	const bookText = new BookText(book.id, text);
	onDestroy(() => bookText.destroy());
	const translation = $derived(catalog.info(bookText.shown));
	const retryText = () => bookText.use(bookText.wanted, chapter - 1);
	const shown = $derived(bookText.text);
	const total = $derived(shown.length);
	const verses = $derived(shown[chapter - 1] ?? []);
	const name = $derived(bookName(book.id, book.name));
	const title = $derived(`${name} ${chapter} | ${t('appName')}`);
	const minutes = (at?: number) => Math.max(1, Math.ceil(((at ?? 0) - Date.now()) / 60000));

	const clamp = (c: number) => Math.min(Math.max(Math.trunc(c) || 1, 1), text.length);

	/** Địa chỉ ghi chương (và câu được liên kết); không tải lại trang. */
	function writeUrl() {
		const q = [chapter > 1 || pin ? `c=${chapter}` : '', pin ? `v=${chapter}:${pin}` : ''].filter(Boolean).join('&');
		const s = q;
		try {
			replaceState(`${location.pathname}${s ? `?${s}` : ''}`, {});
		} catch {}
	}

	// ---- Neo theo câu: nhớ câu ở dòng đọc (một phần ba từ trên xuống) ----
	let at = 0;
	let anchorTimer: ReturnType<typeof setTimeout> | undefined;
	/** Mã của lần đặt câu đang chạy; đổi chương, cuộn tay hay đóng trang thì tăng lên để các lần đo cũ tự bỏ. */
	let placeToken = 0;
	let placing = false;
	const lineY = () => Math.min(innerHeight * 0.34, 320);
	function sampleAnchor() {
		if (!restored || placing || !article) return;
		const y = lineY();
		// Câu cuối cùng bắt đầu ở hoặc trên dòng đọc (khớp với cách đặt câu lên dòng đọc).
		const list = [...article.querySelectorAll<HTMLElement>('.verse')];
		const el = list.filter((v) => v.getBoundingClientRect().top <= y + 4).at(-1) ?? list[0];
		const n = el ? +el.id.slice(1) : 0;
		if (!n || n === at) return;
		at = n;
		persist.savePlain(book.id, { c: chapter, v: n });
	}
	function scheduleAnchor() {
		clearTimeout(anchorTimer);
		anchorTimer = setTimeout(sampleAnchor, 300);
	}
	/** Đặt câu `v` của chương hiện tại ở dòng đọc; chữ có thể còn dàn lại nên đo lại vài lần. */
	async function placeVerse(v: number) {
		const mine = ++placeToken;
		const c = chapter;
		placing = true;
		const stale = () => mine !== placeToken || c !== chapter;
		const n = persist.nearestVerse(verses.length, v);
		await tick();
		// Phông tải muộn làm chữ dàn lại: đợi phông (tối đa 1,5 giây) rồi mới đo.
		if (document.fonts?.ready) await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1500))]);
		// Cỡ chữ và bản dịch áp dụng trễ một nhịp: đo lại sau vài khoảng chờ thay vì dừng ở lần đầu.
		for (const ms of [0, 80, 250, 500]) {
			await new Promise((r) => setTimeout(r, ms));
			if (stale()) return;
			const el = n >= 1 ? article?.querySelector<HTMLElement>(`#v${n}`) : null;
			if (!el) continue;
			const off = el.getBoundingClientRect().top - lineY();
			if (Math.abs(off) > 3) scrollBy({ top: off, behavior: 'instant' });
		}
		at = n;
		placing = false;
		scheduleAnchor();
	}
	/** Hủy lần đặt câu đang dở (đổi chương, người đọc tự cuộn). */
	function cancelPlace() {
		placeToken++;
		placing = false;
	}
	onDestroy(() => {
		clearTimeout(anchorTimer);
		cancelPlace();
		stopRoot?.();
	});
	let stopRoot: (() => void) | undefined;
	// Đổi bản dịch hoặc cỡ chữ: giữ nguyên câu đang đọc.
	// svelte-ignore state_referenced_locally
	let lastShown = shown;
	// svelte-ignore state_referenced_locally
	let lastSize = settings.readingSize;
	$effect(() => {
		const [sh, size] = [shown, settings.readingSize];
		if (sh === lastShown && size === lastSize) return;
		lastShown = sh;
		lastSize = size;
		if (restored && at) untrack(() => placeVerse(at));
	});

	async function goChapter(c: number, verse: number | null = null, resume = false) {
		cancelPlace();
		chapter = clamp(c);
		pin = !resume && verse && verse <= (text[chapter - 1]?.length ?? 0) ? verse : null;
		pickerOpen = false;
		try {
			localStorage.setItem(KEY, String(chapter));
		} catch {}
		writeUrl();
		await tick();
		if (pin) {
			// SvelteKit đặt lại cuộn về đầu sau khi hydrate: cuộn lại sau đó một nhịp.
			const target = pin;
			at = target;
			const go = () => article?.querySelector(`#v${target}`)?.scrollIntoView({ block: 'center' });
			go();
			setTimeout(go, 150);
			setTimeout(() => (pin = null), 4200);
		} else if (resume && verse) {
			// Mở lại sách: đặt câu đã đọc dở ở dòng đọc (SvelteKit đặt lại cuộn sau khi hydrate nên lặp lại).
			const c = chapter;
			placeVerse(verse);
			setTimeout(() => c === chapter && placing && placeVerse(verse), 200);
		} else {
			scrollTo({ top: 0 });
			at = 0;
			scheduleAnchor();
		}
	}

	onMount(() => {
		const q = new URLSearchParams(location.search);
		const m = /^(\d+):(\d+)/.exec(q.get('v') ?? '');
		let saved = 0;
		try {
			saved = +(localStorage.getItem(KEY) ?? 0);
		} catch {}
		if (m) goChapter(+m[1], +m[2]);
		else if (q.get('c')) {
			// Địa chỉ ghi sẵn chương (do chính trang này viết ra khi tải lại): nếu trùng chương đã đọc dở thì về đúng câu.
			const a = persist.loadPlain(book.id);
			const c = clamp(+q.get('c')!);
			if (a && a.c === c && text[c - 1]?.length) goChapter(c, persist.nearestVerse(text[c - 1].length, a.v), true);
			else goChapter(c);
		}
		else if (saved > 1 || persist.loadPlain(book.id)) {
			const a = persist.loadPlain(book.id);
			if (a && a.c <= text.length) goChapter(a.c, persist.nearestVerse(text[a.c - 1].length, a.v), true);
			else if (saved > 1) goChapter(saved);
		}
		restored = true;
		// Bản dịch: tải lại khi người đọc đổi bản hoặc đổi ngôn ngữ (với lựa chọn "tự động").
		stopRoot = $effect.root(() => {
			$effect(() => {
				const want = bookText.wanted;
				if (want !== bookText.shown && want !== bookText.loading?.id && bookText.error?.id !== want) {
					if (want.startsWith('yv:')) catalog.load();
					bookText.use(want, untrack(() => chapter - 1));
				}
			});
		});
	});

	function keys(e: KeyboardEvent) {
		if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || pickerOpen) return;
		if ((e.target as HTMLElement | null)?.closest?.('input, textarea, select, [contenteditable], dialog, [role="menu"]')) return;
		if (e.key === 'ArrowRight' && chapter < total) goChapter(chapter + 1);
		else if (e.key === 'ArrowLeft' && chapter > 1) goChapter(chapter - 1);
	}
	const chapters = $derived(Array.from({ length: total }, (_, i) => i + 1));
</script>

<svelte:window onkeydown={keys} onscroll={scheduleAnchor} onwheel={cancelPlace} ontouchstart={cancelPlace} />
<svelte:head>
	<title>{title}</title>
	<meta name="description" content={`${name}: ${verses[0] ?? ''}`.slice(0, 200)} />
</svelte:head>

<div class="plain">
	<header class="bar">
		<a href="/" class="back" aria-label={t('backShelf')}>
			<Icon name="chevron-left" size={18} />
			<span>{t('shelf')}</span>
		</a>
		<h1 class="name">{name}</h1>
		<button type="button" class="pick" onclick={() => (pickerOpen = true)} aria-haspopup="dialog">
			{t('chapter', { n: chapter })}
			<Icon name="chevron-down" size={15} />
		</button>
		<span class="grow"></span>
		<TranslationPicker book={book.id} text={bookText} onretry={retryText} />
		<SettingsMenu />
	</header>

	<div class="body">
		<nav class="rail" aria-label={t('chapters')}>
			<p class="label">{total} {t('chapters')}</p>
			{@render grid()}
		</nav>

		<main id="main" tabindex="-1">
			{#if bookText.loading}
				<p class="notice" role="status">{t('translationLoading', { t: catalog.info(bookText.loading.id)?.abbr ?? 'YouVersion', d: bookText.loading.done, n: bookText.loading.total })}</p>
			{:else if bookText.error}
				<p class="notice" role="status">
					<span>
						{bookText.error.status === 429
							? t('translationLimited', { m: minutes(bookText.error.retryAt), f: catalog.info(bookText.shown)?.abbr ?? '' })
							: t('translationError', { t: catalog.info(bookText.error.id)?.abbr ?? 'YouVersion', f: catalog.info(bookText.shown)?.abbr ?? '' })}
					</span>
					<button type="button" onclick={retryText}>{t('retry')}</button>
				</p>
			{/if}
			<article bind:this={article} aria-label={t('bibleText')}>
				<header class="head">
					<span class="kicker">{name}</span>
					<h2>{t('chapter', { n: chapter })}</h2>
				</header>
				<p class="text">
					{#each verses as verse, i (i)}
						<span id="v{i + 1}" data-c={chapter} data-v={i + 1} class="verse" class:pinned={pin === i + 1}><sup>{i + 1}</sup>{verse}{' '}</span>
					{/each}
				</p>
				<nav class="turn" aria-label={t('chapters')}>
					{#if chapter > 1}
						<button type="button" class="prev" onclick={() => goChapter(chapter - 1)}>
							<Icon name="chevron-left" size={18} />
							<span><small>{t('prevChapter')}</small>{t('chapter', { n: chapter - 1 })}</span>
						</button>
					{:else}<span></span>{/if}
					{#if chapter < total}
						<button type="button" class="next" onclick={() => goChapter(chapter + 1)}>
							<span><small>{t('nextChapter')}</small>{t('chapter', { n: chapter + 1 })}</span>
							<Icon name="chevron-right" size={18} />
						</button>
					{/if}
				</nav>
				<footer class="source">
					<strong>{translation?.title}</strong>
					<span>{translation?.copyright || t('publicDomain')}</span>
					<span class="note">{t('textOnlyNote')}</span>
				</footer>
			</article>
		</main>
	</div>
</div>

<Companion host={() => article} book={book.id} rev={`${chapter}:${shown.length}:${verses.length}:${bookText.shown}`} />

<Sheet bind:open={pickerOpen} side="bottom" label={t('pickChapter')} width={520}>
	{#snippet children({ close })}
		<div class="sheet">
			<header>
				<h2>{name}</h2>
				<button type="button" class="x" onclick={close} aria-label={t('close')}><Icon name="x" size={18} /></button>
			</header>
			{@render grid()}
		</div>
	{/snippet}
</Sheet>

{#snippet grid()}
	<ol class="grid">
		{#each chapters as c (c)}
			<li>
				<button type="button" class:on={c === chapter} aria-current={c === chapter ? 'true' : undefined} aria-label={t('chapter', { n: c })} onclick={() => goChapter(c)}>{c}</button>
			</li>
		{/each}
	</ol>
{/snippet}

<style>
	.plain { min-height: 100dvh; background: var(--surface); color: var(--text); }
	.bar { position: sticky; top: 0; z-index: 20; display: flex; align-items: center; gap: 0.25rem; height: 48px; padding: 0 clamp(8px, 2vw, 20px); background: color-mix(in srgb, var(--surface) 88%, transparent); backdrop-filter: blur(14px); border-bottom: 1px solid var(--border); }
	.grow { flex: 1; }
	.back { display: inline-flex; align-items: center; gap: 2px; min-height: 44px; padding: 0 0.5rem 0 0.25rem; color: var(--text-2); font: 600 0.8125rem var(--font-ui); text-decoration: none; border-radius: 4px; }
	.back:hover { color: var(--text); }
	.name { min-width: 0; margin: 0 0.25rem; overflow: hidden; font: 650 1rem/1.3 var(--font-serif); text-overflow: ellipsis; white-space: nowrap; }
	.pick { display: none; align-items: center; gap: 0.25rem; min-height: 44px; padding: 0 0.5rem; border: 0; background: none; color: var(--text-2); font: 600 0.8125rem var(--font-ui); cursor: pointer; }
	.pick:hover { color: var(--text); }
	.back:focus-visible, .pick:focus-visible, .grid button:focus-visible, .turn button:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }

	.body { display: grid; grid-template-columns: minmax(0, 1fr); }
	.rail { display: none; }
	main { min-width: 0; padding: 0 clamp(1.25rem, 4vw, 2rem); outline: none; }
	article { max-width: 660px; margin: 0 auto; padding: clamp(2rem, 6vh, 3.5rem) 0 6rem; }
	.head .kicker { font: 600 0.75rem/1.4 var(--font-ui); letter-spacing: 0.16em; text-transform: uppercase; color: var(--rubric); }
	.head h2 { margin: 0.4rem 0 1.5rem; font: 650 clamp(2rem, 5vw, 2.75rem)/1.05 var(--font-serif); letter-spacing: -0.02em; }
	.text { margin: 0; font: 400 var(--reading-size) / 1.88 var(--font-reading); color: var(--text); text-wrap: pretty; }
	.verse { border-radius: 4px; transition: background-color 0.25s; }
	.verse.pinned { animation: pin 1.4s ease-out 2; outline: 2px solid var(--fire); outline-offset: 1px; background: var(--fire-soft); }
	@keyframes pin { 50% { outline-color: transparent; } }
	sup { margin: 0 0.2em 0 0.25em; font: 600 0.6875em var(--font-ui); color: var(--rubric); vertical-align: 0.45em; opacity: 0.85; }
	.verse:first-child sup { margin-left: 0; }

	.turn { display: flex; justify-content: space-between; gap: 1rem; margin-top: 3rem; padding-top: 1.5rem; border-top: 1px solid var(--border); }
	.turn button { display: inline-flex; align-items: center; gap: 0.5rem; min-height: 48px; padding: 0.5rem 1rem; border: 1px solid var(--border-strong); border-radius: 8px; background: none; color: var(--text); font: 600 0.9375rem var(--font-ui); cursor: pointer; transition: background-color 0.15s; }
	.turn button:hover { background: var(--accent-soft); }
	.turn small { display: block; font: 500 0.6875rem var(--font-ui); letter-spacing: 0.06em; text-transform: uppercase; color: var(--text-3); }
	.turn .prev span { text-align: left; }
	.turn .next { margin-left: auto; }
	.turn .next span { text-align: right; }
	.source { display: flex; flex-direction: column; gap: 0.25rem; margin-top: 3rem; font: 0.8125rem/1.5 var(--font-ui); color: var(--text-3); text-align: center; }
	.source strong { color: var(--text-2); }
	.source .note { margin-top: 0.5rem; font-style: italic; }
	.notice { display: flex; gap: 0.75rem; align-items: center; justify-content: center; max-width: 660px; margin: 1rem auto 0; padding: 0.625rem 1rem; border-radius: 8px; background: var(--surface-2); font: 0.875rem/1.5 var(--font-ui); color: var(--text-2); }
	.notice button { min-height: 36px; padding: 0 0.75rem; border: 1px solid var(--border-strong); border-radius: 6px; background: none; color: var(--text); font: 600 0.8125rem var(--font-ui); cursor: pointer; }

	.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(44px, 1fr)); gap: 6px; margin: 0; padding: 0; list-style: none; }
	.grid button { width: 100%; min-height: 44px; border: 1px solid var(--border); border-radius: 8px; background: none; color: var(--text-2); font: 600 0.875rem var(--font-ui); cursor: pointer; transition: background-color 0.15s, color 0.15s; }
	.grid button:hover { background: var(--accent-soft); color: var(--text); }
	.grid button.on { border-color: var(--text); background: var(--text); color: var(--surface); }
	.sheet { padding: 1rem 1.25rem 1.5rem; max-height: 70dvh; overflow-y: auto; }
	.sheet header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 1rem; }
	.sheet h2 { margin: 0; font: 650 1.25rem var(--font-serif); }
	.x { display: grid; place-items: center; width: 44px; height: 44px; border: 0; background: none; color: var(--text-2); cursor: pointer; }

	@media (min-width: 960px) {
		.body { grid-template-columns: 248px minmax(0, 1fr); }
		.rail { display: block; position: sticky; top: 48px; align-self: start; max-height: calc(100dvh - 48px); overflow-y: auto; padding: 1.5rem 1rem 2rem 1.25rem; border-right: 1px solid var(--border); scrollbar-width: thin; }
		.rail .label { margin: 0 0 0.75rem; font: 600 0.6875rem var(--font-ui); letter-spacing: 0.14em; text-transform: uppercase; color: var(--rubric); }
		.rail .grid { grid-template-columns: repeat(4, 1fr); }
	}
	@media (max-width: 959px) {
		.pick { display: inline-flex; }
		.back span { display: none; }
	}
	@media (prefers-reduced-motion: reduce) {
		.verse.pinned { animation: none; }
	}
</style>
