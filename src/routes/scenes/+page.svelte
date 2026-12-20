<script lang="ts">
	import Sketch from '#lib/scene/Sketch.svelte';
	import Particles from '#lib/scene/Particles.svelte';
	import { emittersOf } from '#lib/scene/emitters.ts';
	import { refLabel } from '#lib/content/resolve.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	let query = $state('');
	let width = $state(320);
	let boil = $state(true);
	let particles = $state(true);
	let onlyMissing = $state(false);
	/** Thẻ đang rê chuột: chỉ thẻ này dựng hạt WebGL (mỗi canvas là một ngữ cảnh, trình duyệt giới hạn khoảng 16). */
	let hover = $state<string | null>(null);
	/** Tăng khi bấm thẻ để vẽ lại từ đầu. */
	let replay = $state<Record<string, number>>({});

	const match = (c: { title: string; sceneId: string | null }) =>
		(!query || `${c.title} ${c.sceneId ?? ''}`.toLowerCase().includes(query.toLowerCase())) && (!onlyMissing || !c.sceneId);
</script>

<svelte:head>
	<title>Thư viện cảnh | dev</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<main id="main" tabindex="-1">
	{#if !data.books.length}
		<p class="empty">Trang này chỉ dùng khi phát triển: chạy <code>npm run dev</code> rồi mở <code>/scenes</code>.</p>
	{:else}
		<header>
			<h1>Thư viện cảnh</h1>
			<input type="search" placeholder="Tìm theo tên sự kiện hoặc id cảnh…" bind:value={query} aria-label="Tìm cảnh" />
			<label>Cỡ <input type="range" min="200" max="560" step="20" bind:value={width} /></label>
			<label><input type="checkbox" bind:checked={boil} /> Nét rung</label>
			<label><input type="checkbox" bind:checked={particles} /> Hạt (rê chuột)</label>
			<label><input type="checkbox" bind:checked={onlyMissing} /> Chỉ chưa có cảnh</label>
		</header>

		{#each data.books as b (b.id)}
			{@const shown = b.cards.filter(match)}
			<section>
				<h2>{b.title} <small>{b.cards.filter((c) => c.scene).length}/{b.cards.length} sự kiện có cảnh</small></h2>
				<div class="grid" style:--w="{width}px">
					{#each shown as c (c.eventId)}
						<figure class:missing={!c.scene}>
							<button
								class="stage"
								disabled={!c.scene}
								title="Bấm để vẽ lại từ đầu"
								onmouseenter={() => (hover = c.eventId)}
								onmouseleave={() => (hover = null)}
								onfocus={() => (hover = c.eventId)}
								onblur={() => (hover = null)}
								onclick={() => (replay[c.eventId] = (replay[c.eventId] ?? 0) + 1)}
							>
								{#if c.scene && c.sceneId}
									{#key replay[c.eventId] ?? 0}
										<Sketch scene={c.scene} id={c.sceneId} boilFps={boil ? 8 : 0} />
									{/key}
									{#if particles && hover === c.eventId}
										<Particles emitters={emittersOf(c.scene, 0)} max={6000} />
									{/if}
									{#if c.scene.time === 'night'}<span class="tag">đêm</span>{/if}
								{:else}
									<span class="none">chưa có cảnh</span>
								{/if}
							</button>
							<figcaption>
								<b>{c.n}. {c.title}</b>
								<span>{refLabel('', c.refs).trim()}{c.sceneId ? ` · ${c.sceneId}` : ''}</span>
							</figcaption>
						</figure>
					{/each}
				</div>
			</section>
		{/each}
	{/if}
</main>

<style>
	main {
		height: 100%;
		overflow-y: auto;
		padding: 1rem 1.25rem 3rem;
		background: var(--bg);
	}
	header {
		position: sticky;
		top: -1rem;
		z-index: 5;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.5rem 1rem;
		margin: -1rem -1.25rem 1rem;
		padding: 0.75rem 1.25rem;
		background: var(--surface);
		border-bottom: 1px solid var(--border-strong);
		font: 0.8125rem var(--ui);
	}
	h1 {
		margin: 0;
		font: 700 1.25rem var(--serif);
	}
	input[type='range'],
	input[type='checkbox'] {
		accent-color: var(--text);
	}
	h2 {
		margin: 1.5rem 0 0.75rem;
		font: 600 1.25rem var(--serif);
	}
	h2 small {
		margin-left: 0.5rem;
		font: 400 0.8125rem var(--ui);
		color: var(--muted);
	}
	input[type='search'] {
		flex: 1;
		min-width: 12rem;
		padding: 0.375rem 0.625rem;
		border: 1px solid var(--line-strong);
		border-radius: 3px;
		background: var(--panel);
		color: var(--ink);
		font: inherit;
	}
	label {
		display: flex;
		align-items: center;
		gap: 0.375rem;
		color: var(--ink-soft);
	}
	.grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(var(--w), 1fr));
		gap: 0.875rem;
	}
	figure {
		margin: 0;
	}
	.stage {
		display: block;
		width: 100%;
		padding: 0;
		cursor: pointer;
		position: relative;
		aspect-ratio: 4 / 3;
		overflow: hidden;
		border: 1px solid var(--line-strong);
		border-radius: 3px;
		background-color: var(--paper);
		background-image: radial-gradient(circle, var(--paper-dot) 1px, transparent 1.3px);
		background-size: 18px 18px;
	}
	.missing .stage {
		cursor: default;
		display: grid;
		place-items: center;
		border-style: dashed;
		background-image: none;
	}
	.none {
		color: var(--muted);
		font: 0.8125rem var(--ui);
	}
	.tag {
		position: absolute;
		top: 6px;
		left: 6px;
		padding: 1px 6px;
		border-radius: 2px;
		background: var(--text);
		color: var(--surface);
		font: 600 0.625rem/1.6 var(--ui);
		letter-spacing: 0.1em;
		text-transform: uppercase;
	}
	figcaption {
		display: flex;
		flex-direction: column;
		margin-top: 0.25rem;
		font: 0.75rem/1.35 var(--ui);
		color: var(--muted);
	}
	figcaption b {
		color: var(--ink);
		font-weight: 600;
	}
	.empty {
		margin: 3rem auto;
		max-width: 28rem;
		text-align: center;
		color: var(--muted);
		font: 0.9375rem/1.6 var(--ui);
	}
</style>
