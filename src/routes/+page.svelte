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
	<header>
		<h1>{APP_NAME}</h1>
		<p>Đọc Kinh Thánh cùng bản đồ: thấy sự kiện xảy ra ở đâu, ai có mặt, và đường đi qua những nơi nào.</p>
	</header>

	{#each data.groups as g (g.id)}
		<section>
			<h2>{g.name}</h2>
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
		</section>
	{/each}
</main>

<style>
	main {
		max-width: 52rem;
		margin: 0 auto;
		padding: 3rem 1.25rem 4rem;
	}
	header {
		margin-bottom: 2.5rem;
	}
	h1 {
		margin: 0 0 0.5rem;
		font: 600 clamp(2rem, 6vw, 3.25rem)/1.05 var(--serif);
		letter-spacing: -0.01em;
	}
	header p {
		max-width: 34em;
		margin: 0;
		font: 400 1.0625rem/1.6 var(--ui);
		color: var(--ink-soft);
	}
	section {
		padding: 1rem 0;
		border-top: 1px solid var(--line);
	}
	h2 {
		margin: 0 0 0.625rem;
		font: 600 0.9375rem/1.3 var(--ui);
		color: var(--muted);
	}
	ul {
		display: flex;
		flex-wrap: wrap;
		gap: 0.375rem 1.25rem;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	li {
		font: 400 1rem/1.5 var(--serif);
	}
	span {
		color: var(--muted);
		opacity: 0.6;
	}
	a {
		color: var(--tekhelet);
		font-weight: 600;
		text-decoration-thickness: 1px;
		text-underline-offset: 3px;
	}
</style>
