<script lang="ts">
	import Segmented from '#lib/ui/Segmented.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import { t, bookName, groupName } from '#lib/app/i18n.svelte.ts';
	import { normalize } from '#lib/features/search/search.ts';

	type Book = { id: string; name: string; ready: boolean };
	type Group = { id: string; name: string; testament: 'OT' | 'NT'; books: Book[] };

	/** Toàn bộ 66 sách theo nhóm, lọc theo Cựu/Tân Ước và theo tên (không phân biệt dấu). */
	let { groups }: { groups: Group[] } = $props();

	let filter = $state<'all' | 'OT' | 'NT'>('all');
	let query = $state('');
	let input = $state<HTMLInputElement>();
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
	/** Xóa ô tìm (và bộ lọc, khi không còn gì để xem) rồi trả focus về ô tìm. */
	function reset(all = false) {
		query = '';
		if (all) filter = 'all';
		input?.focus();
	}
</script>

<div class="browser">
	<div class="controls">
		<label class="find">
			<Icon name="search" size={17} />
			<input
				bind:this={input}
				bind:value={query}
				placeholder={t('findBook')}
				aria-label={t('findBook')}
				autocomplete="off"
				autocapitalize="off"
				spellcheck="false"
				enterkeyhint="search"
				onkeydown={(e) => e.key === 'Escape' && query && (e.preventDefault(), reset())}
			/>
			{#if query}
				<button type="button" class="clear" onclick={() => reset()} aria-label={t('clearSearch')} title={t('clearSearch')}><Icon name="x" size={16} /></button>
			{/if}
		</label>
		<Segmented label={t('filterBooks')} options={filters} value={filter} onchange={(v) => (filter = v)} />
	</div>

	<div role="status">
		{#if !shown.length}
			<div class="none">
				<span class="orn" aria-hidden="true"></span>
				<p>{t('noBook', { q: query })}</p>
				<button type="button" onclick={() => reset(true)}>{t('showAllBooks')}</button>
			</div>
		{/if}
	</div>
	{#each testaments as tm (tm.id)}
		<section class="testament" aria-labelledby="lib-{tm.id}">
			<h3 id="lib-{tm.id}">{tm.name}</h3>
			{#each tm.groups as g (g.id)}
				<section class="group" aria-labelledby="lib-{g.id}">
					<h4 id="lib-{g.id}">{groupName(g.id, g.name)}</h4>
					<ul>
						{#each g.books as b (b.id)}
							<li>
								{#if b.ready}
									<a class="book ready" href="/{b.id}" title={t('bookReady')}>
										<span class="name">{bookName(b.id, b.name)}</span>
										<span class="dots" aria-hidden="true"></span>
										<Icon name="arrow-right" size={15} />
									</a>
								{:else}
									<span class="book" title={t('bookSoon')}>
										<span class="name">{bookName(b.id, b.name)}</span>
										<span class="sr-only">({t('bookSoon')})</span>
									</span>
								{/if}
							</li>
						{/each}
					</ul>
				</section>
			{/each}
		</section>
	{/each}
</div>

<style>
	/*
	 * Mục lục in: mỗi nhóm sách là một dải ngang, tên nhóm bằng mực son ở lề trái, các sách xếp thành cột bên phải.
	 * Sách đã có tranh in đậm, có dấu chấm dẫn và mũi tên; sách đang soạn in mực nhạt hơn nhưng vẫn là chữ in
	 * tử tế (đọc rõ, không gạch, không mờ), như các mục "sẽ in" trong một cuốn sách ra từng tập.
	 */
	.controls { display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:1rem 2rem; margin-bottom:2.75rem; }
	.find { display:flex; align-items:center; gap:0.75rem; flex:1 1 18rem; max-width:27rem; height:48px; padding:0 0.9rem; border:1px solid var(--border); border-radius:10px; background:var(--surface); color:var(--text-2); box-shadow:var(--shadow-sm); transition:border-color .18s, box-shadow .18s; }
	.find:focus-within { border-color:var(--accent); box-shadow:0 0 0 3px color-mix(in srgb,var(--accent) 13%,transparent); color:var(--text); }
	input { flex:1; min-width:0; height:100%; padding:0; border:0; outline:0; background:transparent; color:var(--text); font:italic 400 1.0625rem/1.4 var(--font-serif); }
	input::placeholder { color:var(--text-3); opacity:1; }
	.clear { display:grid; place-items:center; flex:none; width:44px; height:44px; margin-right:-10px; padding:0; border:0; border-radius:50%; background:none; color:var(--text-2); cursor:pointer; }
	.clear:hover { color:var(--text); }

	.none { display:flex; flex-direction:column; align-items:center; gap:1rem; padding:2.5rem 1rem 3rem; border-top:1px solid var(--border-strong); border-bottom:1px solid var(--border-strong); text-align:center; }
	.orn { width:8px; height:8px; margin-bottom:0.25rem; background:var(--rubric); rotate:45deg; }
	.none p { max-width:28rem; margin:0; font:italic 400 1.125rem/1.5 var(--font-serif); color:var(--text-2); overflow-wrap:anywhere; }
	.none button { min-height:44px; padding:0 1.25rem; border:1px solid var(--text); border-radius:3px; background:none; color:var(--text); font:600 0.8125rem var(--font-ui); letter-spacing:0.04em; cursor:pointer; transition:background-color 0.15s, color 0.15s; }
	.none button:hover { background:var(--text); color:var(--surface); }

	.testament { margin-bottom:3rem; }
	.testament:last-child { margin-bottom:0; }
	h3 { display:flex; align-items:center; gap:1rem; margin:0; font:700 1.625rem/1.3 var(--font-serif); letter-spacing:-0.01em; }
	h3::after { content:''; flex:1; height:1px; background:var(--border-strong); }
	.group { display:grid; grid-template-columns:10.5rem minmax(0,1fr); gap:0 2rem; padding:1.35rem 0; border-bottom:1px solid var(--border); }
	.group:last-child { border-bottom:0; }
	h4 { margin:0; padding-top:0.6rem; font:600 0.6875rem/1.5 var(--font-ui); letter-spacing:0.14em; text-transform:uppercase; color:var(--rubric); }
	ul { margin:0; padding:0; list-style:none; columns:3; column-gap:2.5rem; }
	li { break-inside:avoid; }
	.book { position:relative; display:flex; align-items:baseline; gap:0.5rem; min-height:40px; padding:8px 0; font:400 1rem/1.5 var(--font-serif); color:var(--text-2); border-radius:6px; }
	.book.ready { color:var(--text); font-weight:700; text-decoration:none; }
	/* Vùng chạm của dòng có liên kết nới ra 44px mà không làm lệch nhịp dòng. */
	.book.ready::before { content:''; position:absolute; inset:-4px 0; }
	.dots { flex:1; min-width:1rem; border-bottom:1.5px dotted var(--border-strong); translate:0 -4px; }
	.book.ready :global(svg) { flex:none; align-self:center; color:var(--rubric); transition:translate 0.2s var(--ease); }
	.book.ready:hover .name { text-decoration:underline; text-decoration-thickness:1px; text-underline-offset:4px; }
	.book.ready:hover { padding-left:6px; padding-right:6px; background:color-mix(in srgb,var(--accent-soft) 55%,transparent); }
	.book.ready:hover .dots { border-color:var(--text-2); }
	.book.ready:hover :global(svg) { translate:4px 0; }

	@media (max-width:999px) {
		.group { grid-template-columns:8.5rem minmax(0,1fr); gap:0 1.5rem; }
		ul { columns:2; column-gap:2rem; }
	}
	@media (max-width:639px) {
		.controls { margin-bottom:1.75rem; }
		.find { flex-basis:100%; max-width:none; }
		.group { display:block; padding:1rem 0 1.125rem; }
		h4 { padding:0 0 0.25rem; }
		ul { column-gap:1.25rem; }
		.book { gap:0.375rem; font-size:0.9375rem; }
		.dots { min-width:0; }
	}
	@media (prefers-reduced-motion:reduce) {
		.book.ready :global(svg) { transition:none; }
	}
</style>
