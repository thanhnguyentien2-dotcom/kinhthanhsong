<script lang="ts">
	import { onMount } from 'svelte';
	import TopBar from '#lib/features/shell/TopBar.svelte';
	import LibraryBrowser from '#lib/features/library/LibraryBrowser.svelte';
	import Sketch from '#lib/scene/Sketch.svelte';
	import Icon from '#lib/ui/Icon.svelte';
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
		for (const b of data.featured) {
			const i = b.events.findIndex((e) => e.id === savedEvent(b.id));
			if (i > 0) p[b.id] = i + 1;
		}
		progress = p;
		const last = lastRead();
		const book = last && data.featured.find((b) => b.id === last.book);
		const ev = book && book.events.find((e) => e.id === last!.e);
		if (book && ev) resume = { href: `/${book.id}/${ev.id}`, book: book.id, event: ev.id };
	});

	const first = $derived(data.featured[0]);
	const resumeBook = $derived(resume ? data.featured.find((b) => b.id === resume!.book) : undefined);
	const resumeAt = $derived(resumeBook ? resumeBook.events.findIndex((e) => e.id === resume!.event) + 1 : 0);
	const resumeTitle = $derived(resumeBook?.events[resumeAt - 1]?.title[settings.locale] ?? '');
	const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
	const TILT = [-1.4, 0.9, -0.6, 1.2];
	// Số cột của hàng tranh theo số sách: 1 sách = một tấm lớn nằm ngang; 2 và 4 = hai cột; còn lại ba cột.
	const count = $derived(data.featured.length);
	const cols = $derived(count === 1 ? 1 : count === 2 || count === 4 ? 2 : 3);
</script>

<svelte:head>
	<title>{t('appName')}</title>
	<meta name="description" content={t('tagline')} />
</svelte:head>

<div class="home">
	<div class="bar"><TopBar home /></div>

	<main id="main" tabindex="-1">
		<section class="title-page">
			<p class="kicker">{t('heroKicker')}</p>
			<h1>{#each t('heroTitle').split('\n') as line, i (i)}<span>{line}</span>{/each}</h1>
			<span class="orn" aria-hidden="true"></span>
			<p class="lede">{t('tagline')}</p>
			<div class="ctas">
				{#if resume && resumeBook}
					<a class="ink" href={resume.href}>
						<small>{t('continue')}<i>{bookName(resumeBook.id, resumeBook.name)}</i></small>
						<strong>{resumeTitle}<Icon name="arrow-right" size={18} /></strong>
						<span class="at">
							<span class="track" aria-hidden="true"><span style:width="{(resumeAt / resumeBook.events.length) * 100}%"></span></span>
							<span class="n">{t('eventOf', { i: resumeAt, n: resumeBook.events.length })}</span>
						</span>
					</a>
				{:else if first}
					<a class="ink" href="/{first.id}">
						<small>{t('nEvents', { n: first.events.length })}</small>
						<strong>{t('startWith', { b: bookName(first.id, first.name) })}<Icon name="arrow-right" size={18} /></strong>
					</a>
				{/if}
				<a class="quiet" href="#contents">{t('contents')}<Icon name="chevron-down" size={16} /></a>
			</div>
		</section>

		{#if count}
			<section class="plates" aria-labelledby="ready">
				<h2 id="ready" class="rule"><span>{t('readyTitle')}</span></h2>
				<ul style:--cols={cols} class:solo={count === 1} class:pair={cols === 2} class:odd={count > 1 && count % 2 === 1}>
					{#each data.featured as b, i (b.id)}
						{@const at = progress[b.id] ?? 0}
						<li style:--tilt="{TILT[i % TILT.length]}deg">
							<a href="/{b.id}">
								<figure>
									<div class="plate">
										{#if b.cover}<Sketch scene={b.cover.scene} id={b.cover.id} boilFps={0} />{/if}
									</div>
									<figcaption>
										<span class="fig">{t('plateN', { n: ROMAN[i] ?? i + 1 })}<i>{b.testament === 'OT' ? t('ot') : t('nt')}</i></span>
										<h3>{bookName(b.id, b.name)}</h3>
										<p>{b.intro[settings.locale]}</p>
										<span class="walk" class:going={at > 0} role="progressbar" aria-label={t('journeyTitle')} aria-valuemin={0} aria-valuemax={b.events.length} aria-valuenow={at}>
											<span class="line"><span style:width="{(at / b.events.length) * 100}%"></span></span>
											<span class="n">{at ? t('nowReadingN', { i: at, n: b.events.length }) : t('nEvents', { n: b.events.length })}</span>
										</span>
									</figcaption>
								</figure>
							</a>
						</li>
					{/each}
				</ul>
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

<style>
	.home { min-height:100dvh; background:linear-gradient(180deg,color-mix(in srgb,var(--surface) 96%,var(--accent) 4%),var(--surface)); }
	.bar { position:sticky; top:0; z-index:20; background:color-mix(in srgb,var(--surface) 82%,transparent); backdrop-filter:blur(18px) saturate(1.2); border-bottom:1px solid color-mix(in srgb,var(--border) 75%,transparent); }
	main { max-width:1200px; margin:0 auto; padding:0 clamp(1.125rem,4vw,2.75rem) 5rem; outline:none; }
	a:focus-visible { outline:2px solid var(--text); outline-offset:4px; }

	/* Trang tựa: như trang đầu của một cuốn sách in. Khoảng cách tính theo chiều cao cửa sổ để nút chính luôn nằm trong màn hình đầu. */
	.title-page { position:relative; display:flex; flex-direction:column; align-items:center; padding:clamp(3.5rem,11vh,8rem) 0 clamp(4rem,10vh,7rem); text-align:center; isolation:isolate; }
	.title-page::before { content:''; position:absolute; z-index:-1; width:min(680px,90vw); height:680px; top:-220px; border:1px solid color-mix(in srgb,var(--border-strong) 42%,transparent); border-radius:50%; background:radial-gradient(circle,color-mix(in srgb,var(--fire-soft) 72%,transparent),transparent 68%); opacity:.72; }
	.kicker { margin:0; font:700 0.7rem/1.5 var(--font-ui); letter-spacing:0.22em; text-transform:uppercase; color:var(--rubric); }
	h1 { margin:clamp(1rem,2.5vh,1.5rem) 0 0; max-width:11ch; font:650 clamp(3.25rem,min(8.8vw,14vh),7.2rem)/0.94 var(--font-serif); letter-spacing:-0.045em; text-wrap:balance; }
	h1 span { display:block; }
	h1 span:last-child { font-style:italic; font-weight:500; letter-spacing:-0.03em; }
	.orn { display:block; width:9px; height:9px; margin:clamp(1.25rem,3.4vh,2rem) auto; background:var(--rubric); rotate:45deg; box-shadow:22px -22px 0 -2.5px var(--border-strong), -22px 22px 0 -2.5px var(--border-strong); }
	.lede { max-width:38rem; margin:0; font:italic 400 clamp(1.0625rem,1.6vw,1.22rem)/1.65 var(--font-serif); color:var(--text-2); text-wrap:balance; }
	.ctas { display:flex; flex-direction:column; align-items:center; gap:0.625rem; width:100%; margin-top:clamp(1.5rem,4vh,2.5rem); }
	/* Nút mực. Chiều cao giữ nguyên ở cả hai trạng thái (bắt đầu / đọc tiếp) để trang không giật khi nhận ra người đọc cũ. */
	.ink { display:flex; flex-direction:column; justify-content:center; gap:3px; width:min(100%,27rem); min-height:6.75rem; padding:1rem 1.5rem 1.1rem; border:1px solid color-mix(in srgb,var(--text) 88%,transparent); border-radius:14px; background:var(--text); color:var(--surface); text-align:left; text-decoration:none; box-shadow:0 12px 34px -18px color-mix(in srgb,var(--text) 80%,transparent); transition:translate .22s var(--ease), box-shadow .22s var(--ease), background-color .22s; }
	.ink::after { content:''; position:absolute; inset:6px; border:1px solid color-mix(in srgb,var(--surface) 16%,transparent); border-radius:9px; pointer-events:none; }
	.ink { position:relative; }
	.ink:hover { translate:0 -4px; background:color-mix(in srgb,var(--text) 94%,var(--accent) 6%); box-shadow:0 20px 40px -18px color-mix(in srgb,var(--text) 85%,transparent); }
	.ink:active { translate:0 0; }
	.ink:focus-visible { outline-offset:9px; }
	.ink small { overflow:hidden; white-space:nowrap; text-overflow:ellipsis; font:600 0.6875rem/1.5 var(--font-ui); letter-spacing:0.14em; text-transform:uppercase; opacity:0.75; }
	.ink small i { font-style:normal; }
	.ink small i::before { content:'·'; margin:0 0.6em; }
	.ink strong { display:flex; align-items:center; justify-content:space-between; gap:1rem; font:600 1.25rem/1.3 var(--font-serif); }
	.ink strong :global(svg) { transition:translate 0.2s var(--ease); }
	.ink:hover strong :global(svg) { translate:4px 0; }
	/* Đọc tiếp: đường đã đi của cuốn đang đọc, vẽ bằng mực giấy trên nền mực, đốm lửa ở chỗ đang dừng. */
	.at { display:flex; align-items:center; gap:0.875rem; margin-top:0.5rem; }
	.track { position:relative; flex:1; border-top:1.5px dashed color-mix(in srgb,var(--surface) 45%,transparent); }
	.track span { position:absolute; left:0; top:-2px; height:2.5px; background:var(--surface); }
	.track span::after { content:''; position:absolute; right:-5px; top:-3.75px; width:10px; height:10px; border-radius:50%; background:var(--fire); box-shadow:0 0 0 2.5px var(--text); }
	.at .n { flex:none; font:600 0.6875rem/1.5 var(--font-ui); letter-spacing:0.08em; color:inherit; opacity:0.75; }
	.quiet { display:inline-flex; align-items:center; gap:6px; min-height:44px; padding:0 0.5rem; color:var(--text-2); font:600 0.8125rem var(--font-ui); letter-spacing:0.12em; text-transform:uppercase; text-decoration:none; }
	.quiet:hover { color:var(--rubric); }

	.rule { display:flex; align-items:center; gap:1.25rem; margin:0 0 2.75rem; font:700 0.7rem/1.5 var(--font-ui); letter-spacing:0.22em; text-transform:uppercase; color:var(--rubric); }
	.rule::before, .rule::after { content:''; flex:1; height:1px; background:var(--border-strong); }

	/* Các hành trình: những tấm tranh dán vào trang, hơi lệch như dán tay. */
	.plates ul { display:grid; grid-template-columns:repeat(var(--cols),minmax(0,1fr)); gap:clamp(2.5rem,5vw,3.75rem) clamp(1.75rem,3.5vw,3rem); margin:0 auto; padding:0; list-style:none; }
	.plates .pair { max-width:54rem; }
	.plates a { display:block; height:100%; color:inherit; text-decoration:none; }
	.plates a:focus-visible { outline-offset:12px; border-radius:14px; }
	/* Lời dẫn dài ngắn khác nhau, nhưng đường tiến độ của các tấm cùng hàng luôn ngang nhau. */
	figure { display:flex; flex-direction:column; height:100%; margin:0; }
	figcaption { flex:1; }
	.walk { margin-top:auto; padding-top:1rem; }
	.plate { position:relative; aspect-ratio:16 / 11; overflow:hidden; border:1px solid color-mix(in srgb,var(--border-strong) 74%,transparent); border-radius:14px; background-color:var(--paper); box-shadow:0 14px 32px -22px rgb(35 32 23 / .55); transition:translate .35s var(--ease), box-shadow .35s var(--ease), border-color .35s; }
	.plate::before { content:''; position:absolute; z-index:2; inset:8px; border:1px solid color-mix(in srgb,var(--surface) 50%,transparent); border-radius:8px; pointer-events:none; }
	.plates a:hover .plate, .plates a:focus-visible .plate { translate:0 -8px; border-color:var(--text); box-shadow:0 26px 52px -26px rgb(35 32 23 / .65); }
	figcaption { display:flex; flex-direction:column; padding-top:1.75rem; }
	.fig { display:flex; align-items:baseline; gap:0.75rem; font:600 0.6875rem/1.5 var(--font-ui); letter-spacing:0.16em; text-transform:uppercase; color:var(--rubric); }
	.fig i { font-style:normal; color:var(--text-2); }
	h3 { margin:0.25rem 0 0; font:650 clamp(1.75rem,2.6vw,2.15rem)/1.12 var(--font-serif); letter-spacing:-0.025em; }
	.plates a:hover h3 { text-decoration:underline; text-decoration-thickness:1.5px; text-underline-offset:6px; text-decoration-color:var(--rubric); }
	figcaption p { margin:0.5rem 0 0; font:italic 400 1rem/1.55 var(--font-serif); color:var(--text-2); }
	.walk { display:flex; align-items:center; gap:0.875rem; }
	.line { position:relative; flex:1; border-top:1px solid var(--border-strong); }
	.line span { position:absolute; left:0; top:-2px; height:2.5px; background:var(--text); }
	.going .line span::after { content:''; position:absolute; right:-5px; top:-3.75px; width:10px; height:10px; border-radius:50%; background:var(--fire); box-shadow:0 0 0 2.5px var(--surface); }
	.walk .n { flex:none; font:600 0.6875rem/1.5 var(--font-ui); letter-spacing:0.08em; text-transform:uppercase; color:var(--text-2); }
	.going .n { color:var(--text); }

	/* Một sách duy nhất: tấm tranh lớn, lời dẫn nằm bên cạnh. */
	@media (min-width:640px) {
		.solo { max-width:58rem; }
		.solo figure { display:grid; grid-template-columns:minmax(0,1.2fr) minmax(0,1fr); align-items:center; gap:clamp(2rem,5vw,3.5rem); }
		.solo figcaption { padding-top:0; }
	}
	/* Bề rộng vừa (hai cột): số sách lẻ thì tấm đầu chiếm cả hàng, nằm ngang, để không tấm nào đứng lẻ. */
	@media (min-width:640px) and (max-width:959px) {
		.plates ul:not(.solo) { grid-template-columns:repeat(2,minmax(0,1fr)); }
		.odd li:first-child { grid-column:1 / -1; }
		.odd li:first-child figure { display:grid; grid-template-columns:minmax(0,1.15fr) minmax(0,1fr); align-items:center; gap:clamp(1.75rem,4vw,3rem); }
		.odd li:first-child figcaption { padding-top:0; }
	}

	.contents { margin-top:clamp(5rem,13vh,8rem); padding:clamp(1.75rem,4vw,3rem); border:1px solid var(--border); border-radius:18px; background:color-mix(in srgb,var(--surface-2) 60%,transparent); scroll-margin-top:5rem; }
	.contents .rule { margin-bottom:0.75rem; }
	.sub { margin:0 0 2.5rem; font:italic 400 1rem/1.5 var(--font-serif); color:var(--text-2); text-align:center; }

	footer { padding:0 1.5rem calc(2.5rem + env(safe-area-inset-bottom,0px)); text-align:center; }
	footer .orn { margin:0 auto 1.75rem; }
	footer p { margin:0; font:400 0.8125rem/1.5 var(--font-ui); color:var(--text-2); }

	@media (max-width:639px) {
		.plates ul { grid-template-columns:minmax(0,1fr); gap:3rem; }
		.plate { rotate:calc(var(--tilt) * 0.5); }
		figcaption { padding-top:1.5rem; }
		.rule { margin-bottom:2.25rem; }
		.ink { padding-inline:1.25rem; }
		.ink strong { font-size:1.125rem; text-wrap:balance; }
	}
	/* Điện thoại nằm ngang (cửa sổ rất thấp): nút chính lên trước lời dẫn để vẫn nằm trong màn hình đầu. */
	@media (max-height:480px) and (orientation:landscape) {
		.title-page { padding-top:1.25rem; }
		.orn { margin:0.875rem auto; }
		.ctas { order:1; margin-top:0; }
		.lede { order:2; margin-top:1.25rem; }
	}
	@media (prefers-reduced-motion:reduce) { .plate, .ink, .ink strong :global(svg) { transition:none; } }
</style>
