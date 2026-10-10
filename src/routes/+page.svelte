<script lang="ts">
	import { APP_NAME } from '#lib/theme.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<svelte:head>
	<title>{APP_NAME}</title>
	<meta name="description" content="Đọc Kinh Thánh cùng bản đồ và dòng thời gian: thấy sự kiện xảy ra ở đâu, ai có mặt, và hành trình đi qua những nơi nào." />
</svelte:head>

<main>
	<article class="page">
		<header>
			<p class="kicker">Kinh Thánh · Bản Truyền Thống 1925</p>
			<h1>{APP_NAME}</h1>
			<div class="rule" aria-hidden="true"><span></span></div>
			<p class="lede">Đọc Kinh Thánh cùng bản đồ và tranh minh họa: thấy sự kiện xảy ra ở đâu, ai có mặt, và đường đi qua những nơi nào.</p>
		</header>

		{#if data.featured.length}
			<section class="featured" aria-labelledby="open-books">
				<h2 id="open-books">Sách đã mở</h2>
				<ul>
					{#each data.featured as b (b.id)}
						<li>
							<a href="/{b.id}">
								<span class="name">{b.name}</span>
								<span class="intro">{b.intro}</span>
								<span class="meta">
									{b.events} sự kiện{#if b.journey}<span aria-hidden="true"> · </span>có bản đồ hành trình{/if}
								</span>
								<span class="open">Mở sách<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg></span>
							</a>
						</li>
					{/each}
				</ul>
			</section>
		{/if}

		<section class="contents" aria-labelledby="toc">
			<h2 id="toc">Mục lục</h2>
			<div class="testaments">
				{#each data.testaments as t (t.id)}
					<div class="testament">
						<h3>{t.name}</h3>
						{#each t.groups as g (g.id)}
							<div class="group">
								<h4>{g.name}</h4>
								<ul>
									{#each g.books as b (b.id)}
										<li>
											{#if b.ready}
												<a href="/{b.id}">{b.name}</a>
											{:else}
												<span title="Đang soạn nội dung">{b.name}</span>
											{/if}
										</li>
									{/each}
								</ul>
							</div>
						{/each}
					</div>
				{/each}
			</div>
			<p class="note">Sách in đậm đã có bản đồ, tranh và dòng thời gian. Các sách khác đang được soạn.</p>
		</section>
	</article>
</main>

<style>
	main {
		height: 100%;
		overflow-y: auto;
		padding: clamp(0px, 3vw, 2.5rem) clamp(0px, 3vw, 2rem);
		background:
			radial-gradient(120% 90% at 50% 30%, transparent 55%, rgb(0 0 0 / 0.35)),
			var(--grain),
			var(--desk);
	}
	.page {
		max-width: 60rem;
		margin: 0 auto;
		padding: clamp(2.5rem, 7vw, 5rem) clamp(1.25rem, 6vw, 4.5rem) 3.5rem;
		border-radius: 4px;
		background:
			radial-gradient(140% 100% at 50% 40%, transparent 65%, color-mix(in srgb, var(--gold) 16%, transparent)),
			var(--grain),
			var(--panel);
		box-shadow:
			0 0 0 1px rgb(0 0 0 / 0.25),
			var(--page-shadow);
		/* Khung viền đôi màu nhũ như trang lót sách cổ. */
		outline: 1px solid var(--gold-soft);
		outline-offset: -14px;
	}
	header {
		text-align: center;
		margin-bottom: 3rem;
	}
	.kicker {
		margin: 0 0 1rem;
		font: 600 0.75rem/1.4 var(--ui);
		letter-spacing: 0.18em;
		text-transform: uppercase;
		color: var(--rubric);
	}
	h1 {
		margin: 0;
		font: 600 clamp(2.25rem, 7vw, 4rem)/1.05 var(--serif);
		font-variation-settings: 'opsz' 72;
		letter-spacing: -0.015em;
		color: var(--ink);
		text-wrap: balance;
	}
	h1::first-letter {
		color: var(--rubric);
	}
	.rule {
		position: relative;
		width: min(18rem, 70%);
		height: 14px;
		margin: 1.5rem auto;
		background:
			linear-gradient(var(--gold-soft), var(--gold-soft)) left center / calc(50% - 16px) 1px no-repeat,
			linear-gradient(var(--gold-soft), var(--gold-soft)) right center / calc(50% - 16px) 1px no-repeat;
	}
	.rule span {
		position: absolute;
		left: 50%;
		top: 50%;
		width: 9px;
		height: 9px;
		background: var(--gold);
		transform: translate(-50%, -50%) rotate(45deg);
	}
	.lede {
		max-width: 32em;
		margin: 0 auto;
		font: italic 400 clamp(1.0625rem, 2.2vw, 1.25rem)/1.6 var(--serif);
		color: var(--ink-soft);
		text-wrap: balance;
	}
	h2 {
		display: flex;
		align-items: center;
		gap: 1rem;
		margin: 0 0 1.25rem;
		font: 600 1rem/1.2 var(--serif);
		font-variant-caps: all-small-caps;
		letter-spacing: 0.16em;
		font-size: 1.125rem;
		color: var(--rubric);
	}
	h2::before,
	h2::after {
		content: '';
		flex: 1;
		height: 1px;
		background: var(--gold-soft);
	}
	ul {
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.featured {
		margin-bottom: 3.5rem;
	}
	.featured ul {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(16rem, 1fr));
		gap: 1rem;
	}
	.featured a {
		display: flex;
		flex-direction: column;
		height: 100%;
		padding: 1.375rem 1.5rem 1.25rem;
		border: 1px solid var(--line-strong);
		border-radius: 3px;
		background: color-mix(in srgb, var(--paper-edge) 55%, transparent);
		box-shadow: inset 0 0 0 3px color-mix(in srgb, var(--panel) 80%, transparent), inset 0 0 0 4px var(--line);
		color: inherit;
		text-decoration: none;
		transition:
			transform 0.2s,
			box-shadow 0.2s,
			border-color 0.2s;
	}
	.featured a:hover {
		border-color: var(--gold);
		transform: translateY(-2px);
		box-shadow:
			inset 0 0 0 3px color-mix(in srgb, var(--panel) 80%, transparent),
			inset 0 0 0 4px var(--gold-soft),
			0 12px 22px -14px rgb(30 16 6 / 0.5);
	}
	.name {
		font: 600 1.625rem/1.15 var(--serif);
		font-variation-settings: 'opsz' 48;
		color: var(--ink);
	}
	.intro {
		margin: 0.5rem 0 1rem;
		font: italic 400 1rem/1.55 var(--serif);
		color: var(--ink-soft);
	}
	.meta {
		margin-top: auto;
		font: 500 0.8125rem/1.4 var(--ui);
		color: var(--muted);
	}
	.open {
		display: inline-flex;
		align-items: center;
		gap: 0.375rem;
		margin-top: 0.875rem;
		font: 600 0.875rem/1 var(--ui);
		color: var(--rubric);
	}
	.open svg {
		width: 16px;
		height: 16px;
		fill: none;
		stroke: currentColor;
		stroke-width: 2;
		stroke-linecap: round;
		stroke-linejoin: round;
		transition: transform 0.2s;
	}
	.featured a:hover .open svg {
		transform: translateX(3px);
	}
	.testaments {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(18rem, 1fr));
		gap: 1rem 3rem;
	}
	h3 {
		margin: 0 0 0.75rem;
		font: 600 1.375rem/1.2 var(--serif);
		font-variation-settings: 'opsz' 36;
		color: var(--ink);
		text-align: center;
	}
	.group {
		padding: 0.75rem 0;
		border-top: 1px solid var(--line);
	}
	h4 {
		margin: 0 0 0.375rem;
		font: italic 400 0.9375rem/1.3 var(--serif);
		color: var(--rubric);
	}
	.group ul {
		display: flex;
		flex-wrap: wrap;
		gap: 0.125rem 1.125rem;
	}
	.group li {
		font: 400 1rem/1.6 var(--serif);
	}
	.group span {
		color: var(--muted);
	}
	.group a {
		color: var(--ink);
		font-weight: 650;
		text-decoration: underline;
		text-decoration-color: var(--gold);
		text-decoration-thickness: 1px;
		text-underline-offset: 4px;
	}
	.group a:hover {
		color: var(--rubric);
	}
	.note {
		margin: 2rem 0 0;
		font: italic 0.875rem/1.5 var(--serif);
		color: var(--muted);
		text-align: center;
	}
	@media (max-width: 640px) {
		main {
			padding: 0;
		}
		.page {
			border-radius: 0;
			min-height: 100%;
			outline-offset: -8px;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.featured a,
		.open svg {
			transition: none;
		}
	}
</style>
