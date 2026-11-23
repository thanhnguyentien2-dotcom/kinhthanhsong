<script lang="ts">
	import Segmented from '#lib/ui/Segmented.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import { t, bookName, groupName } from '#lib/app/i18n.svelte.ts';
	import { normalize } from '#lib/features/search/search.ts';

	type Book = { id: string; name: string; ready: boolean };
	type Group = { id: string; name: string; testament: 'OT' | 'NT'; books: Book[] };

	/** Toàn bộ 66 sách theo nhóm, lọc theo Cựu/Tân Ước và theo tên (không phân biệt dấu). */
	let { groups, navigate }: { groups: Group[]; navigate?: (url: string) => void } = $props();

	let filter = $state<'all' | 'OT' | 'NT'>('all');
	let query = $state('');
	const filters = $derived<{ value: 'all' | 'OT' | 'NT'; label: string }[]>([
		{ value: 'all', label: t('all') },
		{ value: 'OT', label: t('ot') },
		{ value: 'NT', label: t('nt') }
	]);
	const shown = $derived.by(() => {
		const q = normalize(query).replace(/ /g, '');
		return groups
			.filter((g) => filter === 'all' || g.testament === filter)
			.map((g) => ({
				...g,
				books: q ? g.books.filter((b) => normalize(`${b.name} ${bookName(b.id, b.name)} ${b.id}`).replace(/ /g, '').includes(q)) : g.books
			}))
			.filter((g) => g.books.length);
	});
	const testaments = $derived(
		(['OT', 'NT'] as const)
			.map((id) => ({ id, name: id === 'OT' ? t('ot') : t('nt'), groups: shown.filter((g) => g.testament === id) }))
			.filter((x) => x.groups.length)
	);
</script>

<div class="browser">
	<div class="controls">
		<Segmented label={t('filterBooks')} options={filters} value={filter} onchange={(v) => (filter = v)} />
		<label class="find">
			<Icon name="search" size={17} />
			<input bind:value={query} placeholder={t('findBook')} aria-label={t('findBook')} autocomplete="off" />
		</label>
	</div>

	{#if !shown.length}
		<p class="none">{t('noBook', { q: query })}</p>
	{/if}
	{#each testaments as tm (tm.id)}
	<h3 class="testament">{tm.name}</h3>
	<div class="groups">
		{#each tm.groups as g (g.id)}
			<section class="group">
				<h3>{groupName(g.id, g.name)} <span>{g.books.length}</span></h3>
				<ul>
					{#each g.books as b (b.id)}
						<li>
							{#if b.ready}
								<a class="book ready" href="/{b.id}" onclick={(e) => { if (navigate && !e.metaKey && !e.ctrlKey) { e.preventDefault(); navigate(`/${b.id}`); } }}>
									<span class="name">{bookName(b.id, b.name)}</span>
									<span class="dot" title={t('bookReady')}><Icon name="map" size={13} /></span>
								</a>
							{:else}
								<span class="book" title={t('bookSoon')}>{bookName(b.id, b.name)}</span>
							{/if}
						</li>
					{/each}
				</ul>
			</section>
		{/each}
	</div>
	{/each}
</div>

<style>
	.controls {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
		margin-bottom: 1.5rem;
	}
	.find {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		width: min(100%, 280px);
		height: 40px;
		padding: 0 0.875rem;
		border: 1px solid var(--border);
		border-radius: 999px;
		background: var(--surface);
		color: var(--text-3);
	}
	.find:focus-within {
		border-color: var(--accent);
		box-shadow: 0 0 0 3px var(--accent-soft);
	}
	input {
		flex: 1;
		min-width: 0;
		border: 0;
		outline: 0;
		background: transparent;
		color: var(--text);
		font: 400 0.875rem/1 var(--font-ui);
	}
	.none {
		color: var(--text-3);
	}
	.testament {
		margin: 0 0 0.75rem;
		font: 600 0.75rem/1.3 var(--font-ui);
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--text-3);
	}
	.groups {
		columns: 3 18rem;
		column-gap: 1.25rem;
		margin-bottom: 1.5rem;
	}
	.group {
		break-inside: avoid;
		margin-bottom: 1.25rem;
		padding: 1rem;
		border: 1px solid var(--border);
		border-radius: var(--radius-lg);
		background: var(--surface);
	}
	.group h3 {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin: 0 0 0.625rem;
		font: 600 0.8125rem/1.3 var(--font-ui);
		color: var(--text-2);
	}
	.group h3 span {
		min-width: 22px;
		padding: 0.125rem 0.375rem;
		border-radius: 999px;
		background: var(--surface-2);
		color: var(--text-3);
		font-size: 0.6875rem;
		text-align: center;
	}
	ul {
		display: flex;
		flex-wrap: wrap;
		gap: 0.375rem;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.book {
		display: inline-flex;
		align-items: center;
		gap: 0.375rem;
		padding: 0.375rem 0.625rem;
		border-radius: 10px;
		background: var(--surface-2);
		font: 500 0.8125rem/1.2 var(--font-ui);
		color: var(--text-3);
	}
	.book.ready {
		background: var(--accent-soft);
		color: var(--accent-text);
		font-weight: 600;
		text-decoration: none;
		transition:
			background-color 0.15s,
			transform 0.15s var(--ease);
	}
	.book.ready:hover {
		background: color-mix(in srgb, var(--accent) 18%, var(--surface));
		transform: translateY(-1px);
	}
</style>
