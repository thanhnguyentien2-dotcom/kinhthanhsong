<script lang="ts">
	import { onMount } from 'svelte';
	import TopBar from '#lib/features/shell/TopBar.svelte';
	import LibraryBrowser from '#lib/features/library/LibraryBrowser.svelte';
	import Sketch from '#lib/scene/Sketch.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import CommandPalette from '#lib/features/search/CommandPalette.svelte';
	import { buildIndex, type SearchHit } from '#lib/features/search/search.ts';
	import type { BookBundle } from '#lib/content/schema.ts';
	import { goto } from '$app/navigation';
	import { t, bookName } from '#lib/app/i18n.svelte.ts';
	import { settings } from '#lib/app/settings.svelte.ts';
	import { lastRead, savedEvent } from '#lib/engine/persist.ts';
	import type { PageProps } from './$types';

	/**
	 * Trang chủ = trang tựa của cả bộ sách: tựa lớn, một nút mực để bắt đầu (hoặc đọc tiếp chỗ đang dở),
	 * các hành trình đã có tranh dán vào trang như ảnh dán băng keo, rồi mục lục 66 sách.
	 */
	let { data }: PageProps = $props();

	// Tiến độ và "đọc tiếp" lấy từ bộ nhớ cục bộ sau khi hydrate, để HTML prerender khớp.
	let progress = $state<Record<string, number>>({});
	let resume = $state<{ href: string; book: string; event: string } | null>(null);
	onMount(() => {
		const p: Record<string, number> = {};
		const last = lastRead();
		for (const b of data.featured) {
			// Dự phòng bằng "đọc gần nhất" để đường đi của hành trình khớp thẻ Đọc tiếp.
			const id = savedEvent(b.id) ?? (last?.book === b.id ? last.e : undefined);
			const i = b.events.findIndex((e) => e.id === id);
			if (i >= 0) p[b.id] = i + 1;
		}
		progress = p;
		const book = last && data.featured.find((b) => b.id === last.book);
		const ev = book && book.events.find((e) => e.id === last!.e);
		if (book && ev) resume = { href: `/${book.id}/${ev.id}`, book: book.id, event: ev.id };
	});

	const first = $derived(data.featured[0]);
	const resumeBook = $derived(resume ? data.featured.find((b) => b.id === resume!.book) : undefined);
	const resumeAt = $derived(resumeBook ? resumeBook.events.findIndex((e) => e.id === resume!.event) + 1 : 0);
	const resumeTitle = $derived(resumeBook?.events[resumeAt - 1]?.title[settings.locale] ?? '');
	const count = $derived(data.featured.length);

	// Ô tìm ở màn đầu dùng lại bảng tìm của trang đọc. Trang chủ chưa mở sách nào nên chỉ tra tên sách và câu ("Giăng 3:16").
	let paletteOpen = $state(false);
	const emptyBook = { meta: { id: '', abbr: '', title: '', shortTitle: '' }, events: [], places: {}, characters: {} } as unknown as BookBundle;
	const searchIndex = $derived(
		buildIndex(emptyBook, data.groups.flatMap((g) => g.books), undefined, {
			events: (n) => t('nEvents', { n }),
			ready: t('bookReady'),
			soon: t('bookSoon'),
			goTo: t('searchGoTo'),
			bookName
		})
	);
	function onSearch(hit: SearchHit) {
		if (hit.kind === 'reference') goto(`/${hit.book}?v=${hit.c}:${hit.v}`);
		else if (hit.kind === 'book') goto(`/${hit.book}`);
	}
	function shortcuts(e: KeyboardEvent) {
		if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
			e.preventDefault();
			paletteOpen = !paletteOpen;
		}
	}
</script>

<svelte:window onkeydown={shortcuts} />

<svelte:head>
	<title>{t('appName')}</title>
	<meta name="description" content={t('tagline')} />
</svelte:head>

<div class="home">
	<div class="bar"><TopBar home /></div>

	<main id="main" tabindex="-1">
		<section class="title-page">
			<div class="copy">
				<p class="kicker">{t('heroKicker')}</p>
				<h1>{#each t('heroTitle').split('\n') as line, i (i)}<span>{line}</span>{/each}</h1>
				<p class="lede">{t('tagline')}</p>
				<button type="button" class="find" onclick={() => (paletteOpen = true)} aria-keyshortcuts="Control+K Meta+K">
					<Icon name="search" size={18} />
					<span>{t('homeSearch')}</span>
				</button>
			</div>
			<div class="next">
				{#if resume && resumeBook}
					<a class="resume" href={resume.href}>
						<small>{t('continue')}<i>{bookName(resumeBook.id, resumeBook.name)}</i></small>
						<strong>{resumeTitle}<Icon name="arrow-right" size={18} /></strong>
						<span class="at">
							<span class="track" aria-hidden="true"><span style:width="{(resumeAt / resumeBook.events.length) * 100}%"></span></span>
							<span class="n">{t('eventOf', { i: resumeAt, n: resumeBook.events.length })}</span>
						</span>
					</a>
				{:else if first}
					<a class="resume" href="/{first.id}">
						<small>{t('nEvents', { n: first.events.length })}</small>
						<strong>{t('startWith', { b: bookName(first.id, first.name) })}<Icon name="arrow-right" size={18} /></strong>
					</a>
				{/if}
				<a class="all" href="#contents">{t('allBooksLink')}<Icon name="chevron-down" size={16} /></a>
			</div>
		</section>

		{#if count}
			<section class="chart" aria-labelledby="ready">
				<h2 id="ready" class="rule"><span>{t('journeysOf', { n: count })}</span></h2>
				<ol style:--n={count}>
					{#each data.featured as b (b.id)}
						{@const at = progress[b.id] ?? 0}
						<li>
							<a href="/{b.id}">
								<div class="plate">
									{#if b.cover}<Sketch scene={b.cover.scene} id={b.cover.id} boilFps={0} />{/if}
								</div>
								<div class="cap">
									<span class="testament">{b.testament === 'OT' ? t('ot') : t('nt')}</span>
									<h3>{bookName(b.id, b.name)}</h3>
									<span class="walk" class:going={at > 0} role="progressbar" aria-label={t('journeyTitle')} aria-valuemin={0} aria-valuemax={b.events.length} aria-valuenow={at}>
										<span class="line"><span style:width="{(at / b.events.length) * 100}%"></span></span>
										<span class="n">{at ? t('nowReadingN', { i: at, n: b.events.length }) : t('nEvents', { n: b.events.length })}</span>
									</span>
								</div>
							</a>
						</li>
					{/each}
				</ol>
			</section>
		{/if}

		<section class="contents" id="contents" aria-labelledby="lib">
			<h2 id="lib" class="rule"><span>{t('contents')}</span></h2>
			<p class="sub">{t('librarySub')}</p>
			<LibraryBrowser groups={data.groups} />
		</section>
	</main>

	<footer>
		<span class="orn" aria-hidden="true"></span>
		<p>{t('footer')}</p>
	</footer>
</div>

<CommandPalette bind:open={paletteOpen} index={searchIndex} onselect={onSearch} placeholder={t('homeSearchLong')} suggestions={t('homeSuggestions')} hint={t('homeSearchHint')} />

<style>
	.home { min-height:100dvh; background:linear-gradient(180deg,color-mix(in srgb,var(--surface) 96%,var(--accent) 4%),var(--surface)); }
	.bar { position:sticky; top:0; z-index:20; background:color-mix(in srgb,var(--surface) 82%,transparent); backdrop-filter:blur(18px) saturate(1.2); border-bottom:1px solid color-mix(in srgb,var(--border) 75%,transparent); }
	main { max-width:1200px; margin:0 auto; padding:0 clamp(1.125rem,4vw,2.75rem) 5rem; outline:none; }
	a:focus-visible, .find:focus-visible { outline:2px solid var(--text); outline-offset:4px; }

	/* Màn đầu: bên trái tựa và ô tìm, bên phải việc nên làm tiếp; hải đồ các hành trình nằm ngay bên dưới. */
	.title-page { display:grid; grid-template-columns:minmax(0,1.5fr) minmax(0,1fr); align-items:center; gap:2rem clamp(2rem,5vw,4rem); padding:clamp(1.75rem,5vh,3.25rem) 0 clamp(1.5rem,3.5vh,2.25rem); }
	.kicker { margin:0; font:700 0.7rem/1.5 var(--font-ui); letter-spacing:0.22em; text-transform:uppercase; color:var(--rubric); }
	h1 { margin:0.5rem 0 0; font:650 56px/1.04 var(--font-serif); letter-spacing:-0.035em; text-wrap:balance; }
	h1 span { display:block; }
	h1 span:last-child { font-style:italic; font-weight:500; letter-spacing:-0.025em; }
	.lede { max-width:34rem; margin:1rem 0 0; font:italic 400 1.0625rem/1.6 var(--font-serif); color:var(--text-2); text-wrap:balance; }
	.find { display:flex; align-items:center; gap:0.75rem; width:100%; max-width:30rem; height:52px; margin-top:1.375rem; padding:0 1rem; border:1px solid var(--border-strong); border-radius:10px; background:var(--surface); color:var(--text-2); font:italic 400 1.0625rem/1.4 var(--font-serif); text-align:left; cursor:pointer; transition:border-color .18s; }
	.find:hover { border-color:var(--text); color:var(--text); }
	.find span { min-width:0; overflow:hidden; white-space:nowrap; text-overflow:ellipsis; }

	.next { display:flex; flex-direction:column; align-items:stretch; gap:0.375rem; }
	/* Thẻ Đọc tiếp. Ban ngày giấy kem, ban đêm nền tấm tranh có viền hổ phách; không quầng sáng. */
	.resume { position:relative; display:flex; flex-direction:column; justify-content:center; gap:3px; min-height:6.75rem; padding:1rem 1.25rem 1.1rem; border:1px solid var(--text-3); border-radius:14px; background:var(--plate); box-shadow:var(--shadow-sm); color:var(--text); text-align:left; text-decoration:none; transition:translate .22s var(--ease), border-color .22s; }
	.resume:hover { translate:0 -3px; border-color:var(--text); }
	.resume:active { translate:0 0; }
	@media (prefers-color-scheme:dark) { :global(:root:not([data-theme='light'])) .resume { border-color:var(--fire); } }
	:global(:root[data-theme='dark']) .resume { border-color:var(--fire); }
	.resume small { overflow:hidden; white-space:nowrap; text-overflow:ellipsis; font:600 0.6875rem/1.5 var(--font-ui); letter-spacing:0.14em; text-transform:uppercase; color:var(--text-2); }
	.resume small i { font-style:normal; }
	.resume small i::before { content:'·'; margin:0 0.6em; }
	.resume strong { display:flex; align-items:center; justify-content:space-between; gap:1rem; font:600 1.25rem/1.3 var(--font-serif); }
	.resume strong :global(svg) { flex:none; color:var(--rubric); transition:translate 0.2s var(--ease); }
	.resume:hover strong :global(svg) { translate:4px 0; }
	.at { display:flex; align-items:center; gap:0.875rem; margin-top:0.5rem; }
	.track { position:relative; flex:1; border-top:1.5px dashed var(--border-strong); }
	.track span { position:absolute; left:0; top:-2px; height:2.5px; background:var(--text); }
	.track span::after { content:''; position:absolute; right:-5px; top:-3.75px; width:10px; height:10px; border-radius:50%; background:var(--fire); box-shadow:0 0 0 2.5px var(--plate); }
	@media (prefers-color-scheme:dark) { :global(:root:not([data-theme='light'])) .track span::after { box-shadow:0 0 0 2.5px var(--plate); } }
	:global(:root[data-theme='dark']) .track span::after { box-shadow:0 0 0 2.5px var(--plate); }
	.at .n { flex:none; font:600 0.6875rem/1.5 var(--font-ui); letter-spacing:0.08em; color:var(--text-2); }
	.all { display:inline-flex; align-items:center; justify-content:center; gap:6px; min-height:44px; padding:0 0.5rem; color:var(--text-2); font:600 0.8125rem var(--font-ui); letter-spacing:0.1em; text-transform:uppercase; text-decoration:none; }
	.all:hover { color:var(--rubric); }

	.rule { display:flex; align-items:center; gap:1.25rem; margin:0 0 1.5rem; font:700 0.7rem/1.5 var(--font-ui); letter-spacing:0.22em; text-transform:uppercase; color:var(--rubric); }
	.rule::before, .rule::after { content:''; flex:1; height:1px; background:var(--border-strong); }

	/* Hải đồ các hành trình: năm tấm tranh nhỏ trên một hàng, mỗi tấm kèm đường đã đi. */
	.chart ol { display:grid; grid-template-columns:repeat(var(--n),minmax(0,1fr)); gap:1.25rem; margin:0; padding:0; list-style:none; }
	.chart a { display:block; height:100%; color:inherit; text-decoration:none; }
	.chart a:focus-visible { outline-offset:8px; border-radius:12px; }
	.plate { position:relative; aspect-ratio:4 / 3; overflow:hidden; border:1px solid var(--border-strong); border-radius:12px; background-color:var(--paper); transition:translate .3s var(--ease), border-color .3s; }
	.plate::before { content:''; position:absolute; z-index:2; inset:6px; border:1px solid color-mix(in srgb,var(--surface) 50%,transparent); border-radius:7px; pointer-events:none; }
	.chart a:hover .plate, .chart a:focus-visible .plate { translate:0 -5px; border-color:var(--text); }
	.cap { display:flex; flex-direction:column; padding-top:0.75rem; }
	.testament { font:600 0.6875rem/1.5 var(--font-ui); letter-spacing:0.16em; text-transform:uppercase; color:var(--rubric); }
	h3 { margin:0.125rem 0 0; font:650 1.25rem/1.2 var(--font-serif); letter-spacing:-0.015em; }
	.chart a:hover h3 { text-decoration:underline; text-decoration-thickness:1.5px; text-underline-offset:5px; text-decoration-color:var(--rubric); }
	.walk { display:flex; align-items:center; gap:0.75rem; margin-top:0.5rem; }
	.line { position:relative; flex:1; min-width:1.5rem; border-top:1px solid var(--border-strong); }
	.line span { position:absolute; left:0; top:-2px; height:2.5px; background:var(--text); }
	.going .line span::after { content:''; position:absolute; right:-5px; top:-3.75px; width:10px; height:10px; border-radius:50%; background:var(--fire); box-shadow:0 0 0 2.5px var(--surface); }
	.walk .n { flex:none; font:600 0.6875rem/1.5 var(--font-ui); letter-spacing:0.06em; text-transform:uppercase; color:var(--text-2); }
	.going .n { color:var(--text); }

	.orn { display:block; width:9px; height:9px; margin:0 auto 1.75rem; background:var(--rubric); rotate:45deg; box-shadow:22px -22px 0 -2.5px var(--border-strong), -22px 22px 0 -2.5px var(--border-strong); }
	.contents { margin-top:clamp(3rem,8vh,5rem); padding:clamp(1.75rem,4vw,3rem); border:1px solid var(--border); border-radius:18px; background:color-mix(in srgb,var(--surface-2) 60%,transparent); scroll-margin-top:5rem; }
	.contents .rule { margin-bottom:0.75rem; }
	.sub { margin:0 0 2.5rem; font:italic 400 1rem/1.5 var(--font-serif); color:var(--text-2); text-align:center; }

	footer { padding:0 1.5rem calc(2.5rem + env(safe-area-inset-bottom,0px)); text-align:center; }
	footer p { margin:0; font:400 0.8125rem/1.5 var(--font-ui); color:var(--text-2); }

	@media (max-width:959px) {
		.chart ol { grid-template-columns:repeat(3,minmax(0,1fr)); }
	}
	@media (max-width:759px) {
		.title-page { grid-template-columns:minmax(0,1fr); gap:1rem; padding-top:1.25rem; }
		h1 { font-size:36px; line-height:1.08; letter-spacing:-0.03em; }
		.lede { display:none; }
		.find { max-width:none; height:48px; margin-top:1rem; }
		.resume { min-height:5.75rem; padding:0.75rem 1rem 0.875rem; }
		.resume strong { font-size:1.125rem; }
		.all { min-height:36px; margin:-0.5rem 0 -0.5rem; justify-content:flex-end; }
		.rule { margin-bottom:0.875rem; }
		/* Điện thoại: năm hành trình thành năm dòng, tranh nhỏ bên trái. */
		.chart ol { display:flex; flex-direction:column; gap:0.5rem; }
		.chart a { display:grid; grid-template-columns:5.5rem minmax(0,1fr); align-items:center; gap:0.875rem; min-height:56px; }
		.plate { aspect-ratio:4 / 3; border-radius:8px; }
		.plate::before { inset:4px; border-radius:4px; }
		.cap { padding-top:0; }
		.testament { display:none; }
		h3 { margin:0; font-size:1.0625rem; }
		.walk { margin-top:0.25rem; }
	}
	/* Điện thoại nằm ngang (cửa sổ rất thấp): bỏ lời dẫn để ô tìm và thẻ chính vẫn nằm trong màn hình đầu. */
	@media (max-height:480px) and (orientation:landscape) {
		.lede { display:none; }
	}
	@media (prefers-reduced-motion:reduce) { .plate, .resume, .resume strong :global(svg) { transition:none; } }
</style>
