<script lang="ts">
	import { onMount } from 'svelte';
	import type { HomeData } from '#lib/content/home.ts';
	import { settings } from '#lib/app/settings.svelte.ts';
	import { t, bookName } from '#lib/app/i18n.svelte.ts';
	import { lastRead, savedEvent } from '#lib/engine/persist.ts';
	import Sketch from '#lib/scene/Sketch.svelte';
	import SettingsMenu from '#lib/features/shell/SettingsMenu.svelte';
	import LibraryBrowser from '#lib/features/library/LibraryBrowser.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import Sky from '#lib/ui/Sky.svelte';
	import Sparrow from '#lib/ui/Sparrow.svelte';

	/**
	 * Trang chủ: một bầu trời, Chim Sẻ chào và mời đọc tiếp, các sách đã có hành trình đứng thành
	 * những cuốn truyện tranh, và kệ gỗ xếp đủ 66 sách.
	 */
	let { data, navigate }: { data: HomeData; navigate?: (url: string) => void } = $props();

	let progress = $state<Record<string, number>>({});
	let resume = $state<{ href: string; event: string; book: string } | null>(null);
	const en = $derived(settings.locale === 'en');

	onMount(() => {
		for (const b of data.featured) {
			const i = b.events.findIndex((e) => e.id === savedEvent(b.id));
			if (i >= 0) progress[b.id] = i + 1;
		}
		const last = lastRead();
		const b = last && data.featured.find((b) => b.id === last.book);
		const e = b && b.events.find((e) => e.id === last!.e);
		if (b && e) resume = { href: `/${b.id}/${e.id}`, event: e.id, book: b.id };
	});

	const resumeBook = $derived(resume ? data.featured.find((b) => b.id === resume!.book) : undefined);
	const resumeTitle = $derived(resumeBook?.events.find((e) => e.id === resume!.event)?.title[settings.locale] ?? '');
	const start = $derived(resume?.href ?? `/${data.featured[0]?.id ?? 'Exod'}`);
	const COVERS = ['#8fd7ff', '#cbbcff', '#ffcf9a', '#a9ecc0'];
	const TILT = [-1.6, 1.2, -0.8, 1.6];

	function follow(event: MouseEvent, url: string) {
		if (navigate && !event.metaKey && !event.ctrlKey) {
			event.preventDefault();
			navigate(url);
		}
	}
</script>

<svelte:head>
	<title>{t('appName')}</title>
	<meta name="description" content={t('tagline')} />
</svelte:head>

<div class="home">
	<Sky />

	<header class="hud">
		<a class="brand" href="/" onclick={(e) => follow(e, '/')}>
			<span class="badge"><Sparrow size={34} still /></span>
			<span>{t('appName')}</span>
		</a>
		<span class="hud-btn"><SettingsMenu /></span>
	</header>

	<main>
		<section class="hero">
			<h1 class="title-pop">{t('appName')}</h1>
			<div class="greet">
				<div class="mascot"><Sparrow size={132} /></div>
				<div class="bubble card">
					{#if resume}
						<p class="hello">{en ? 'Welcome back!' : 'Mừng bạn trở lại!'}</p>
						<p>{en ? 'I kept your place at' : 'Mình giữ chỗ cho bạn ở trạm'} <strong>{resumeTitle}</strong>{#if resumeBook}<span class="in"> · {bookName(resumeBook.id, resumeBook.name)}</span>{/if}</p>
					{:else}
						<p class="hello">{en ? 'Hi, I am Sparrow!' : 'Chào bạn, mình là Chim Sẻ!'}</p>
						<p>{en ? 'Open the Bible with me. We will walk through it one story at a time.' : 'Cùng mình mở Kinh Thánh ra nhé. Mình sẽ dẫn bạn đi qua từng câu chuyện.'}</p>
					{/if}
					<a class="btn gold" href={start} onclick={(e) => follow(e, start)}>
						<Icon name="play" size={20} fill stroke={0} />
						{resume ? t('continue') : en ? "Let's go!" : 'Đi thôi!'}
					</a>
				</div>
			</div>
		</section>

		<section class="journeys" id="journeys" aria-labelledby="journeys-title">
			<h2 id="journeys-title"><span class="num">{data.featured.length}</span>{en ? 'storybooks ready to open' : 'cuốn đã có tranh và bản đồ'}</h2>
			<div class="books">
				{#each data.featured as b, i (b.id)}
					{@const done = progress[b.id] ?? 0}
					<a class="storybook" style:--cover={COVERS[i % COVERS.length]} style:--tilt="{TILT[i % TILT.length]}deg" href="/{b.id}" onclick={(e) => follow(e, `/${b.id}`)}>
						<div class="cover">
							{#if b.cover}<Sketch scene={b.cover.scene} id={b.cover.id} boilFps={0} />{/if}
							<span class="sticker"><b>{b.events.length}</b>{en ? 'stops' : 'trạm'}</span>
						</div>
						<div class="info">
							<span class="testament">{b.testament === 'OT' ? t('ot') : t('nt')}</span>
							<h3>{bookName(b.id, b.name)}</h3>
							<p>{b.intro[settings.locale]}</p>
							<div class="walk">
								<div class="bar" role="progressbar" aria-label={t('journeyTitle')} aria-valuenow={done} aria-valuemin={0} aria-valuemax={b.events.length}>
									<span style:width="{Math.max(done ? 8 : 0, (done / b.events.length) * 100)}%"></span>
								</div>
								<span class="count">{done}/{b.events.length}</span>
							</div>
							<span class="open">{done ? t('continue') : en ? 'Open' : 'Mở sách'}<Icon name="arrow-right" size={18} stroke={2.6} /></span>
						</div>
					</a>
				{/each}
			</div>
		</section>

		<section class="library card" id="library" aria-labelledby="library-title">
			<div class="library-head">
				<div>
					<h2 id="library-title">{en ? 'The 66-book shelf' : 'Kệ sách 66 cuốn'}</h2>
					<p>{en ? 'Bright books are ready to open. The pale ones are still being drawn.' : 'Sách màu tươi đã mở được. Sách màu nhạt đang được vẽ thêm.'}</p>
				</div>
			</div>
			<LibraryBrowser groups={data.groups} {navigate} />
		</section>
	</main>

	<footer>
		<svg class="hills" viewBox="0 0 1440 120" preserveAspectRatio="none" aria-hidden="true">
			<path d="M0 70 C200 10 380 20 560 62 S900 110 1120 50 1360 30 1440 58 V120 H0Z" fill="var(--hill-2)" />
			<path d="M0 96 C220 50 420 60 640 92 S1040 118 1240 78 1400 74 1440 84 V120 H0Z" fill="var(--hill)" />
		</svg>
		<p>{en ? 'Read slowly. Look closely. Remember the story.' : 'Đọc chậm lại. Nhìn kỹ hơn. Nhớ lấy câu chuyện.'}</p>
	</footer>
</div>

<style>
	.home { position:relative; height:100dvh; overflow-y:auto; overflow-x:hidden; color:var(--on-sky); --hill:#7ed46a; --hill-2:#a5e58d; isolation:isolate; }
	.home > :global(.sky) { position:fixed; z-index:-1; }
	:global([data-theme='dark']) .home { --hill:#2b2370; --hill-2:#3a2f8c; }
	@media (prefers-color-scheme:dark) { :global(:root:not([data-theme='light'])) .home { --hill:#2b2370; --hill-2:#3a2f8c; } }

	.hud { position:sticky; top:0; z-index:20; display:flex; align-items:center; justify-content:space-between; padding:14px clamp(14px,4vw,40px); pointer-events:none; }
	.hud > * { pointer-events:auto; }
	.brand { display:flex; align-items:center; gap:10px; color:var(--on-sky); text-decoration:none; font:800 20px/1 var(--f-display); }
	.badge, .hud-btn { display:grid; place-items:center; width:48px; height:48px; border:3px solid var(--outline); border-radius:50%; background:var(--panel); box-shadow:0 4px 0 var(--outline); }

	main { max-width:1180px; margin:0 auto; padding:0 clamp(16px,4vw,40px); }
	.hero { display:flex; flex-direction:column; align-items:center; padding:clamp(8px,3vh,36px) 0 clamp(36px,7vh,72px); text-align:center; }
	h1 { margin:0 0 clamp(20px,4vh,40px); font:800 clamp(40px,8.4vw,104px)/1 var(--f-display); letter-spacing:-.01em; text-wrap:balance; }
	.greet { display:flex; align-items:flex-end; gap:6px; max-width:680px; text-align:left; }
	.mascot { flex:none; margin-bottom:-6px; animation:arrive .8s var(--spring) both; }
	.bubble { position:relative; padding:22px 26px 26px; color:var(--ink); animation:pop .5s var(--spring) .25s both; }
	.bubble::before { content:''; position:absolute; left:-15px; bottom:38px; width:26px; height:26px; background:var(--panel); border-left:3px solid var(--outline); border-bottom:3px solid var(--outline); transform:rotate(45deg); border-bottom-left-radius:6px; }
	.bubble p { margin:0 0 6px; font:700 17px/1.5 var(--f-ui); color:var(--ink-2); }
	.bubble .hello { font:800 26px/1.2 var(--f-display); color:var(--ink); }
	.bubble strong { color:var(--ink); }
	.bubble .in { white-space:nowrap; }
	.bubble .btn { margin-top:14px; }

	h2 { margin:0; font:800 clamp(24px,3.2vw,34px)/1.15 var(--f-display); }
	.journeys > h2 { display:flex; align-items:center; gap:12px; margin-bottom:26px; }
	.num { display:grid; place-items:center; width:48px; height:48px; flex:none; border:3px solid var(--outline); border-radius:50%; background:linear-gradient(#fff27a,var(--gold) 55%,var(--gold-2)); color:#3b2600; box-shadow:0 4px 0 var(--outline); font-size:26px; }
	.books { display:grid; grid-template-columns:repeat(auto-fit,minmax(260px,1fr)); gap:clamp(18px,3vw,34px); }
	.storybook { position:relative; display:flex; flex-direction:column; color:var(--ink); text-decoration:none; background:var(--panel); border:3px solid var(--outline); border-radius:14px 28px 28px 14px; box-shadow:inset 12px 0 0 color-mix(in srgb,var(--cover) 70%,var(--outline)), inset 15px 0 0 var(--outline), 0 8px 0 var(--outline), 0 28px 40px -18px rgb(var(--sh-rgb) / .6); transform:rotate(var(--tilt)); transition:transform .35s var(--spring); overflow:hidden; }
	.storybook:hover, .storybook:focus-visible { transform:rotate(0) translateY(-10px) scale(1.02); }
	.storybook:active { transform:translateY(2px); }
	.cover { position:relative; aspect-ratio:1.45; margin-left:15px; background:var(--cover); border-bottom:3px solid var(--outline); overflow:hidden; }
	.cover :global(.sketch) { top:auto; bottom:-4px; height:108%; }
	.sticker { position:absolute; top:12px; right:12px; display:grid; place-items:center; align-content:center; width:62px; height:62px; border:3px solid var(--outline); border-radius:50%; background:linear-gradient(#ff8a6b,var(--fire)); color:#fff; font:800 10px/1 var(--f-ui); text-transform:uppercase; letter-spacing:.04em; transform:rotate(10deg); box-shadow:0 3px 0 var(--outline); }
	.sticker b { font:800 24px/.9 var(--f-display); }
	.info { display:flex; flex-direction:column; flex:1; padding:18px 20px 20px 35px; }
	.testament { font:800 11px/1 var(--f-ui); letter-spacing:.1em; text-transform:uppercase; color:var(--accent-2); }
	:global([data-theme='dark']) .testament { color:var(--accent); }
	h3 { margin:8px 0 8px; font:800 28px/1.08 var(--f-display); }
	.info p { flex:1; margin:0; font:600 14.5px/1.55 var(--f-ui); color:var(--ink-2); }
	.walk { display:flex; align-items:center; gap:10px; margin-top:16px; }
	.bar { flex:1; height:16px; border:3px solid var(--outline); border-radius:999px; background:var(--panel-2); overflow:hidden; }
	.bar span { display:block; height:100%; border-radius:999px; background:linear-gradient(#fff27a,var(--gold)); box-shadow:inset 0 -3px 0 rgb(0 0 0 / .14); }
	.count { font:800 14px/1 var(--f-display); color:var(--ink-2); }
	.open { display:inline-flex; align-items:center; gap:6px; margin-top:14px; font:800 17px/1 var(--f-display); color:var(--accent-2); }
	:global([data-theme='dark']) .open { color:var(--accent); }
	.storybook:hover .open :global(svg) { transform:translateX(5px); }
	.open :global(svg) { transition:transform .25s var(--spring); }

	.library { margin-top:clamp(44px,8vh,84px); padding:clamp(18px,3vw,34px); color:var(--ink); }
	.library-head { margin-bottom:20px; }
	.library-head p { margin:6px 0 0; font:600 15px/1.5 var(--f-ui); color:var(--ink-2); }

	footer { position:relative; margin-top:64px; text-align:center; }
	.hills { display:block; width:100%; height:clamp(70px,11vw,120px); }
	footer p { margin:0; padding:6px 20px calc(22px + env(safe-area-inset-bottom)); background:var(--hill); font:800 15px/1.4 var(--f-display); color:var(--on-sky); }

	@keyframes arrive { from { opacity:0; transform:translate(-60px,-40px) rotate(-20deg); } }
	@keyframes pop { from { opacity:0; transform:scale(.8); } }
	@media (max-width:640px) {
		.brand span:last-child { display:none; }
		.greet { flex-direction:column; align-items:center; gap:0; }
		.mascot { margin-bottom:8px; }
		.mascot :global(svg) { width:104px; height:104px; }
		.bubble { padding:18px 20px 22px; text-align:center; }
		.bubble::before { left:calc(50% - 13px); bottom:auto; top:-15px; border:0; border-left:3px solid var(--outline); border-top:3px solid var(--outline); border-radius:6px 0 0 0; }
		.bubble .btn { width:100%; }
		.storybook { transform:none; }
		h3 { font-size:25px; }
	}
	@media (prefers-reduced-motion:reduce) { .mascot, .bubble { animation:none; } .storybook { transition:none; } }
</style>
