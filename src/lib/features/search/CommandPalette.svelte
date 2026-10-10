<script lang="ts">
	import Sheet from '#lib/ui/Sheet.svelte';
	import Icon, { type IconName } from '#lib/ui/Icon.svelte';
	import { search, type SearchHit, type SearchIndex } from './search.ts';
	import { t } from '#lib/app/i18n.svelte.ts';

	/** Tìm nhanh (⌘K / Ctrl K): sự kiện, địa danh, nhân vật, câu Kinh Thánh, sách. */
	let {
		open = $bindable(false),
		index,
		onselect
	}: {
		open?: boolean;
		index: SearchIndex;
		onselect: (hit: SearchHit) => void;
	} = $props();

	let query = $state('');
	let active = $state(0);
	const hits = $derived(search(index, query));
	const GROUPS = $derived<{ kind: SearchHit['kind']; label: string; icon: IconName }[]>([
		{ kind: 'verse', label: t('groupVerse'), icon: 'book-open' },
		{ kind: 'event', label: t('groupEvent'), icon: 'sparkle' },
		{ kind: 'place', label: t('groupPlace'), icon: 'pin' },
		{ kind: 'person', label: t('groupPerson'), icon: 'user' },
		{ kind: 'book', label: t('groupBook'), icon: 'book' }
	]);
	// Thứ tự hiển thị theo nhóm; phím mũi tên đi theo đúng thứ tự này.
	const ordered = $derived(GROUPS.flatMap((g) => hits.filter((h) => h.kind === g.kind)));
	$effect(() => {
		void query;
		active = 0;
	});
	$effect(() => {
		if (!open) query = '';
	});

	const SUGGEST = $derived(t('searchSuggestions').split('|'));

	function choose(h: SearchHit | undefined) {
		if (!h) return;
		open = false;
		onselect(h);
	}
	function key(e: KeyboardEvent) {
		if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
			e.preventDefault();
			const n = ordered.length;
			if (!n) return;
			active = (active + (e.key === 'ArrowDown' ? 1 : -1) + n) % n;
			document.getElementById(`hit-${active}`)?.scrollIntoView({ block: 'nearest' });
		} else if (e.key === 'Enter') {
			e.preventDefault();
			choose(ordered[active]);
		}
	}
</script>

<Sheet bind:open label={t('search')} width={600}>
	{#snippet children({ close })}
		<div class="palette">
			<div class="field">
				<Icon name="search" size={20} />
				<input
					bind:value={query}
					onkeydown={key}
					placeholder={t('searchLong')}
					aria-label={t('search')}
					role="combobox"
					aria-expanded={ordered.length > 0}
					aria-controls="search-results"
					aria-activedescendant={ordered.length ? `hit-${active}` : undefined}
					autocomplete="off"
					spellcheck="false"
				/>
				<button type="button" class="esc" onclick={close}>Esc</button>
			</div>

			<div class="results" id="search-results" role="listbox" aria-label={t('searchResults')}>
				{#if !query.trim()}
					<div class="empty">
						<p>{t('searchSuggest')}</p>
						<div class="suggest">
							{#each SUGGEST as s (s)}
								<button type="button" onclick={() => (query = s)}>{s}</button>
							{/each}
						</div>
						<p class="hint">{t('searchHint')}</p>
					</div>
				{:else if !ordered.length}
					<div class="empty"><p>{t('searchNone', { q: query })}</p></div>
				{:else}
					{#each GROUPS as g (g.kind)}
						{@const items = ordered.filter((h) => h.kind === g.kind)}
						{#if items.length}
							<p class="group">{g.label}</p>
							{#each items as h (h.key)}
								{@const i = ordered.indexOf(h)}
								<button
									type="button"
									class="hit"
									class:active={i === active}
									class:muted={h.kind === 'book' && !h.ready}
									id="hit-{i}"
									role="option"
									aria-selected={i === active}
									onpointermove={() => (active = i)}
									onclick={() => choose(h)}
								>
									<span class="ic"><Icon name={g.icon} size={16} /></span>
									<span class="text">
										<span class="t">{h.title}</span>
										<span class="s">{h.subtitle}</span>
									</span>
									{#if i === active}<Icon name="arrow-right" size={16} />{/if}
								</button>
							{/each}
						{/if}
					{/each}
				{/if}
			</div>
			<div class="foot">
				<span><kbd>↑</kbd><kbd>↓</kbd> {t('kbSelect')}</span>
				<span><kbd>↵</kbd> {t('kbOpen')}</span>
				<span><kbd>esc</kbd> {t('kbClose')}</span>
			</div>
		</div>
	{/snippet}
</Sheet>

<style>
	.palette {
		display: flex;
		flex-direction: column;
		max-height: min(72vh, 640px);
	}
	.field {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		padding: 0 1rem 0 1.25rem;
		border-bottom: 1px solid var(--border);
		color: var(--text-3);
	}
	input {
		flex: 1;
		min-width: 0;
		height: 60px;
		border: 0;
		outline: 0;
		background: transparent;
		color: var(--text);
		font: 400 1.0625rem/1 var(--font-ui);
	}
	input::placeholder {
		color: var(--text-3);
	}
	.esc {
		padding: 0.25rem 0.5rem;
		border: 1px solid var(--border);
		border-radius: 6px;
		background: var(--surface-2);
		color: var(--text-3);
		font: 500 0.6875rem/1 var(--font-ui);
		cursor: pointer;
	}
	.results {
		flex: 1;
		overflow-y: auto;
		padding: 0.5rem;
	}
	.group {
		margin: 0.75rem 0.75rem 0.375rem;
		font: 600 0.6875rem/1.3 var(--font-ui);
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: var(--text-3);
	}
	.hit {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		width: 100%;
		padding: 0.5rem 0.75rem;
		border: 0;
		border-radius: var(--radius);
		background: transparent;
		color: var(--text-3);
		text-align: left;
		cursor: pointer;
	}
	.hit.active {
		background: var(--accent-soft);
		color: var(--accent-text);
	}
	.hit.muted .t {
		color: var(--text-3);
	}
	.ic {
		display: grid;
		place-items: center;
		flex: none;
		width: 32px;
		height: 32px;
		border-radius: 10px;
		background: var(--surface-2);
		color: var(--text-2);
	}
	.active .ic {
		background: var(--surface);
		color: var(--accent);
	}
	.text {
		display: flex;
		flex: 1;
		flex-direction: column;
		min-width: 0;
	}
	.t {
		overflow: hidden;
		font: 500 0.9375rem/1.3 var(--font-ui);
		color: var(--text);
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.s {
		overflow: hidden;
		font: 400 0.8125rem/1.35 var(--font-ui);
		color: var(--text-3);
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.empty {
		padding: 1rem 0.75rem 1.5rem;
		color: var(--text-3);
	}
	.empty p {
		margin: 0 0 0.75rem;
		font: 500 0.8125rem/1.4 var(--font-ui);
	}
	.empty .hint {
		margin: 1rem 0 0;
		font-weight: 400;
	}
	.suggest {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
	}
	.suggest button {
		padding: 0.375rem 0.875rem;
		border: 1px solid var(--border);
		border-radius: 999px;
		background: var(--surface);
		color: var(--text);
		font: 500 0.8125rem/1.3 var(--font-ui);
		cursor: pointer;
	}
	.suggest button:hover {
		border-color: var(--accent);
		color: var(--accent-text);
	}
	.foot {
		display: flex;
		gap: 1rem;
		padding: 0.625rem 1.25rem;
		border-top: 1px solid var(--border);
		background: var(--surface-2);
		font: 400 0.75rem/1 var(--font-ui);
		color: var(--text-3);
	}
	kbd {
		display: inline-grid;
		place-items: center;
		min-width: 20px;
		height: 20px;
		margin-right: 0.25rem;
		padding: 0 0.25rem;
		border: 1px solid var(--border);
		border-radius: 5px;
		background: var(--surface);
		font: 500 0.6875rem/1 var(--font-ui);
	}
	@media (max-width: 640px) {
		.foot {
			display: none;
		}
	}
</style>
