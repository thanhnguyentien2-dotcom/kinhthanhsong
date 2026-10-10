<script lang="ts">
	import { onMount } from 'svelte';
	import TopBar from '#lib/features/shell/TopBar.svelte';
	import BookCard from '#lib/features/library/BookCard.svelte';
	import LibraryBrowser from '#lib/features/library/LibraryBrowser.svelte';
	import Sketch from '#lib/scene/Sketch.svelte';
	import Icon, { type IconName } from '#lib/ui/Icon.svelte';
	import { t, bookName } from '#lib/app/i18n.svelte.ts';
	import { settings } from '#lib/app/settings.svelte.ts';
	import { lastRead, savedEvent } from '#lib/engine/persist.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	// Tiến độ và "đọc tiếp" lấy từ bộ nhớ cục bộ sau khi hydrate, để HTML prerender khớp.
	let progress = $state<Record<string, number>>({});
	let resume = $state<{ href: string; book: string; event: string } | null>(null);
	onMount(() => {
		const p: Record<string, number> = {};
		for (const b of data.featured) {
			const i = b.events.findIndex((e) => e.id === savedEvent(b.id));
			if (i > 0) p[b.id] = i / Math.max(b.events.length - 1, 1);
		}
		progress = p;
		const last = lastRead();
		const book = last && data.featured.find((b) => b.id === last.book);
		const ev = book && book.events.find((e) => e.id === last!.e);
		if (book && ev) resume = { href: `/${book.id}/${ev.id}`, book: book.id, event: ev.id };
	});

	const first = $derived(data.featured[0]);
	const resumeTitle = $derived.by(() => {
		const ev = resume && data.featured.find((b) => b.id === resume!.book)?.events.find((e) => e.id === resume!.event);
		return ev ? ev.title[settings.locale] : '';
	});
	const hero = $derived(data.featured.find((b) => b.cover) ?? null);
	const FEATURES = $derived<{ icon: IconName; title: string; text: string }[]>([
		{ icon: 'image', title: t('feat1'), text: t('feat1d') },
		{ icon: 'route', title: t('feat2'), text: t('feat2d') },
		{ icon: 'search', title: t('feat3'), text: t('feat3d') }
	]);
</script>

<svelte:head>
	<title>{t('appName')}</title>
	<meta name="description" content={t('tagline')} />
</svelte:head>

<div class="page">
	<div class="bar"><TopBar home /></div>

	<main>
		<section class="hero">
			<div class="copy">
				<p class="kicker"><Icon name="flame" size={14} fill stroke={0} />{t('heroKicker')}</p>
				<h1>
					{#each t('heroTitle').split('\n') as line, i (i)}<span>{line}</span>{/each}
				</h1>
				<p class="lede">{t('tagline')}</p>
				<div class="ctas">
					{#if resume}
						<a class="btn primary" href={resume.href}>
							<Icon name="play" size={16} fill stroke={0} />
							<span>{t('continue')}: <strong>{resumeTitle}</strong></span>
						</a>
					{:else if first}
						<a class="btn primary" href="/{first.id}">
							<Icon name="play" size={16} fill stroke={0} />
							<span>{t('startWith', { b: bookName(first.id, first.name) })}</span>
						</a>
					{/if}
					<a class="btn" href="#library">{t('explore')}</a>
				</div>
			</div>
			{#if hero?.cover}
				<a class="art" href="/{hero.id}" aria-label={bookName(hero.id, hero.name)}>
					<div class="canvas"><Sketch scene={hero.cover.scene} id={hero.cover.id} boilFps={6} /></div>
					<span class="float a"><Icon name="pin" size={14} />{bookName(hero.id, hero.name)}</span>
					<span class="float b"><Icon name="sparkle" size={14} />{t('nEvents', { n: hero.events.length })}</span>
				</a>
			{/if}
		</section>

		<section class="features" aria-label={t('heroKicker')}>
			{#each FEATURES as f (f.title)}
				<div class="feature">
					<span class="ic"><Icon name={f.icon} size={20} /></span>
					<div>
						<h3>{f.title}</h3>
						<p>{f.text}</p>
					</div>
				</div>
			{/each}
		</section>

		{#if data.featured.length}
			<section class="block" aria-labelledby="ready">
				<header>
					<h2 id="ready">{t('readyTitle')}</h2>
					<p>{t('readySub')}</p>
				</header>
				<ul class="cards">
					{#each data.featured as b (b.id)}
						<li>
							<BookCard id={b.id} name={b.name} intro={b.intro[settings.locale]} events={b.events.length} journey={b.journey} cover={b.cover} progress={progress[b.id] ?? null} />
						</li>
					{/each}
				</ul>
			</section>
		{/if}

		<section class="block" id="library" aria-labelledby="lib">
			<header>
				<h2 id="lib">{t('libraryTitle')}</h2>
				<p>{t('librarySub')}</p>
			</header>
			<LibraryBrowser groups={data.groups} />
		</section>
	</main>

	<footer>
		<p>{t('footer')}</p>
	</footer>
</div>

<style>
	.page {
		min-height: 100dvh;
		background:
			radial-gradient(60rem 30rem at 85% -10%, color-mix(in srgb, var(--fire) 12%, transparent), transparent 70%),
			radial-gradient(50rem 30rem at -10% 10%, color-mix(in srgb, var(--accent) 9%, transparent), transparent 70%),
			var(--bg);
	}
	.bar {
		position: sticky;
		top: 0;
		z-index: 20;
		background: color-mix(in srgb, var(--bg) 82%, transparent);
		backdrop-filter: blur(12px);
	}
	main {
		max-width: 1180px;
		margin: 0 auto;
		padding: 0 clamp(1rem, 4vw, 2rem) 4rem;
	}
	.hero {
		display: grid;
		grid-template-columns: minmax(0, 1.05fr) minmax(0, 1fr);
		align-items: center;
		gap: clamp(2rem, 5vw, 4rem);
		padding: clamp(2rem, 6vw, 4.5rem) 0 clamp(2rem, 5vw, 3.5rem);
	}
	.kicker {
		display: inline-flex;
		align-items: center;
		gap: 0.375rem;
		margin: 0 0 1.25rem;
		padding: 0.375rem 0.75rem;
		border-radius: 999px;
		background: var(--fire-soft);
		color: color-mix(in srgb, var(--fire) 70%, var(--text));
		font: 600 0.8125rem/1 var(--font-ui);
	}
	h1 {
		margin: 0;
		font: 650 clamp(2.5rem, 6vw, 4.25rem)/1.05 var(--font-serif);
		letter-spacing: -0.03em;
		text-wrap: balance;
	}
	h1 span {
		display: block;
	}
	h1 span + span {
		color: var(--accent);
	}
	.lede {
		max-width: 34em;
		margin: 1.25rem 0 2rem;
		font: 400 clamp(1rem, 1.6vw, 1.125rem)/1.6 var(--font-ui);
		color: var(--text-2);
	}
	.ctas {
		display: flex;
		flex-wrap: wrap;
		gap: 0.75rem;
	}
	.btn {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		max-width: 100%;
		min-height: 48px;
		padding: 0 1.375rem;
		border: 1px solid var(--border);
		border-radius: 999px;
		background: var(--surface);
		color: var(--text);
		font: 600 0.9375rem/1.2 var(--font-ui);
		text-decoration: none;
		box-shadow: var(--shadow-sm);
		transition:
			transform 0.2s var(--ease),
			box-shadow 0.2s,
			background-color 0.2s;
	}
	.btn span {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.btn:hover {
		transform: translateY(-1px);
		box-shadow: var(--shadow);
	}
	.btn.primary {
		border-color: transparent;
		background: var(--accent);
		color: var(--on-accent);
		box-shadow: 0 8px 20px -8px color-mix(in srgb, var(--accent) 70%, transparent);
	}
	.btn.primary:hover {
		background: var(--accent-hover);
	}
	.btn strong {
		font-weight: 700;
	}
	.art {
		position: relative;
		display: block;
		aspect-ratio: 4 / 3;
		color: inherit;
		text-decoration: none;
	}
	.canvas {
		position: absolute;
		inset: 0;
		overflow: hidden;
		border: 1px solid var(--border);
		border-radius: 28px;
		background-color: var(--paper);
		background-image: radial-gradient(circle, var(--paper-dot) 1px, transparent 1.3px);
		background-size: 20px 20px;
		box-shadow: var(--shadow-lg);
		transform: rotate(1.5deg);
		transition: transform 0.4s var(--ease);
	}
	.art:hover .canvas {
		transform: rotate(0deg) scale(1.01);
	}
	.float {
		position: absolute;
		display: inline-flex;
		align-items: center;
		gap: 0.375rem;
		padding: 0.5rem 0.875rem;
		border: 1px solid var(--border);
		border-radius: 999px;
		background: var(--surface);
		box-shadow: var(--shadow);
		font: 600 0.8125rem/1 var(--font-ui);
	}
	.float.a {
		left: -1rem;
		bottom: 12%;
	}
	.float.a :global(.icon) {
		color: var(--fire);
	}
	.float.b {
		right: -0.5rem;
		top: 8%;
	}
	.float.b :global(.icon) {
		color: var(--accent);
	}
	.features {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 1rem;
		margin-bottom: clamp(3rem, 7vw, 5rem);
	}
	.feature {
		display: flex;
		gap: 0.875rem;
		padding: 1.25rem;
		border: 1px solid var(--border);
		border-radius: var(--radius-lg);
		background: color-mix(in srgb, var(--surface) 70%, transparent);
	}
	.ic {
		display: grid;
		place-items: center;
		flex: none;
		width: 40px;
		height: 40px;
		border-radius: 12px;
		background: var(--accent-soft);
		color: var(--accent);
	}
	.feature h3 {
		margin: 0 0 0.25rem;
		font: 600 0.9375rem/1.3 var(--font-ui);
	}
	.feature p {
		margin: 0;
		font: 400 0.875rem/1.5 var(--font-ui);
		color: var(--text-2);
	}
	.block {
		margin-bottom: clamp(3rem, 7vw, 5rem);
		scroll-margin-top: 80px;
	}
	.block header {
		margin-bottom: 1.5rem;
	}
	h2 {
		margin: 0 0 0.375rem;
		font: 650 clamp(1.5rem, 3vw, 2rem)/1.2 var(--font-serif);
		letter-spacing: -0.02em;
	}
	.block header p {
		margin: 0;
		color: var(--text-2);
	}
	.cards {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 320px), 1fr));
		gap: 1.25rem;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	footer {
		padding: 2rem clamp(1rem, 4vw, 2rem) 3rem;
		border-top: 1px solid var(--border);
		text-align: center;
	}
	footer p {
		margin: 0;
		font: 400 0.8125rem/1.5 var(--font-ui);
		color: var(--text-3);
	}
	@media (max-width: 860px) {
		.hero {
			grid-template-columns: 1fr;
		}
		.art {
			order: -1;
			max-width: 520px;
		}
		.features {
			grid-template-columns: 1fr;
		}
	}
	@media (max-width: 480px) {
		.float {
			display: none;
		}
		.btn {
			width: 100%;
			justify-content: center;
		}
	}
</style>
