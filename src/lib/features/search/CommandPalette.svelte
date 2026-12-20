<script lang="ts">
	import Sheet from '#lib/ui/Sheet.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import { search, type SearchHit, type SearchIndex } from './search.ts';
	import { t } from '#lib/app/i18n.svelte.ts';

	/**
	 * Tìm nhanh (⌘K / Ctrl K): sự kiện, địa danh, nhân vật, câu Kinh Thánh, sách.
	 * Dàn như bảng tra cứu cuối sách: đề mục nhóm in mực son, mỗi kết quả một dòng kẻ, dòng đang chọn tô mực.
	 */
	let {
		open = $bindable(false),
		index,
		onselect,
		placeholder,
		suggestions,
		hint
	}: {
		open?: boolean;
		index: SearchIndex;
		onselect: (hit: SearchHit) => void;
		/** Mặc định dành cho trang đọc; trang chủ truyền chữ riêng (tìm sách và câu). */
		placeholder?: string;
		suggestions?: string;
		hint?: string;
	} = $props();

	let query = $state('');
	let active = $state(0);
	const hits = $derived(search(index, query));
	const GROUPS = $derived<{ kind: SearchHit['kind']; label: string }[]>([
		{ kind: 'reference', label: t('groupVerse') },
		{ kind: 'verse', label: t('groupVerse') },
		{ kind: 'event', label: t('groupEvent') },
		{ kind: 'place', label: t('groupPlace') },
		{ kind: 'person', label: t('groupPerson') },
		{ kind: 'book', label: t('groupBook') }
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

	const SUGGEST = $derived((suggestions ?? t('searchSuggestions')).split('|'));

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

<Sheet bind:open label={t('search')} width={620}>
	{#snippet children({ close })}
		<div class="palette">
			<div class="field">
				<Icon name="search" size={20} />
				<input
					bind:value={query}
					onkeydown={key}
					placeholder={placeholder ?? t('searchLong')}
					aria-label={t('search')}
					role="combobox"
					aria-expanded={ordered.length > 0}
					aria-controls="search-results"
					aria-activedescendant={ordered.length ? `hit-${active}` : undefined}
					autocomplete="off"
					spellcheck="false"
				/>
				<button type="button" class="esc" onclick={close} aria-label={t('close')}><kbd>Esc</kbd></button>
			</div>

			<div class="results" id="search-results" role="listbox" aria-label={t('searchResults')}>
				{#if !query.trim()}
					<div class="empty">
						<p class="group">{t('searchSuggest')}</p>
						<div class="suggest">
							{#each SUGGEST as s (s)}
								<button type="button" onclick={() => (query = s)}>{s}</button>
							{/each}
						</div>
						<p class="hint">{hint ?? t('searchHint')}</p>
					</div>
				{:else if !ordered.length}
					<div class="empty none">
						<p class="nothing">{t('searchNone', { q: query })}</p>
						<p class="hint">{hint ?? t('searchHint')}</p>
					</div>
				{:else}
					{#each GROUPS as g (g.kind)}
						{@const items = ordered.filter((h) => h.kind === g.kind)}
						{#if items.length}
							<p class="group"><span>{g.label}</span><i>{items.length}</i></p>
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
									<span class="t">{h.title}</span>
									<span class="s">{h.subtitle}</span>
									<span class="go" aria-hidden="true"><Icon name="arrow-right" size={16} /></span>
								</button>
							{/each}
						{/if}
					{/each}
				{/if}
			</div>
			<div class="foot" aria-hidden="true">
				<span><kbd>↑</kbd><kbd>↓</kbd>{t('kbSelect')}</span>
				<span><kbd>↵</kbd>{t('kbOpen')}</span>
				<span><kbd>esc</kbd>{t('kbClose')}</span>
			</div>
		</div>
	{/snippet}
</Sheet>

<style>
	.palette {
		display: flex;
		flex-direction: column;
		min-height: 0;
	}
	/* Ô tìm: một dòng viết tay trên phiếu tra, gạch dưới bằng nét kẻ đôi. */
	.field {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		flex: none;
		padding: 0 0.75rem 0 1.25rem;
		border-bottom: 3px double var(--border-strong);
		color: var(--text-2);
	}
	input {
		flex: 1;
		min-width: 0;
		height: 64px;
		border: 0;
		outline: 0;
		background: transparent;
		color: var(--text);
		font: 500 1.1875rem/1.3 var(--font-serif);
	}
	input::placeholder {
		color: var(--text-2);
		font-style: italic;
		font-weight: 400;
		opacity: 0.85;
	}
	.field:focus-within {
		border-bottom-color: var(--text);
	}
	.esc {
		display: grid;
		place-items: center;
		flex: none;
		min-width: 44px;
		min-height: 44px;
		padding: 0;
		border: 0;
		background: transparent;
		cursor: pointer;
	}
	.esc:hover kbd {
		border-color: var(--text);
		color: var(--text);
	}
	.esc:focus-visible {
		outline: 2px solid var(--text);
		outline-offset: -4px;
	}
	.results {
		flex: 1;
		min-height: 0;
		overflow-y: auto;
		overscroll-behavior: contain;
		padding: 0 0 0.75rem;
		scrollbar-width: thin;
	}
	/* Đề mục nhóm: nhãn mực son, số kết quả, nét kẻ chạy hết dòng. */
	.group {
		display: flex;
		align-items: center;
		gap: 0.625rem;
		margin: 0;
		padding: 1rem 1.25rem 0.375rem;
		font: 600 0.6875rem/1.6 var(--font-ui);
		letter-spacing: 0.16em;
		text-transform: uppercase;
		color: var(--rubric);
	}
	.group i {
		font-style: normal;
		letter-spacing: 0.04em;
		color: var(--text-2);
		font-variant-numeric: tabular-nums;
	}
	.group::after {
		content: '';
		flex: 1;
		border-top: 1px solid var(--border);
	}
	/* Kết quả: tên in chữ có chân, chú thích nghiêng bên phải, mỗi dòng một nét kẻ. */
	.hit {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto 16px;
		align-items: baseline;
		column-gap: 1rem;
		width: 100%;
		min-height: 46px;
		padding: 0.625rem 1.25rem;
		border: 0;
		background: transparent;
		color: var(--text);
		text-align: left;
		cursor: pointer;
		scroll-margin: 2.5rem 0 0.75rem;
	}
	.t {
		overflow: hidden;
		font: 500 1.0625rem/1.35 var(--font-serif);
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.s {
		max-width: 16rem;
		overflow: hidden;
		font: italic 400 0.875rem/1.35 var(--font-serif);
		color: var(--text-2);
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.go {
		align-self: center;
		opacity: 0;
	}
	.hit.muted .t {
		color: var(--text-2);
	}
	/* Dòng đang chọn (phím mũi tên hoặc rê chuột): tô mực, chữ màu giấy. */
	.hit.active {
		background: var(--text);
		color: var(--surface);
	}
	.hit.active .t,
	.hit.active .s {
		color: inherit;
	}
	.hit.active .s {
		opacity: 0.8;
	}
	.hit.active .go {
		opacity: 1;
	}
	.empty {
		padding: 0 0 0.75rem;
	}
	/* Gợi ý: những từ tra cứu gạch chân, cách nhau bằng dấu chấm giữa; không phải viên thuốc. */
	.suggest {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		padding: 0 0.75rem;
	}
	.suggest button {
		min-height: 44px;
		padding: 0 0.5rem;
		border: 0;
		background: transparent;
		color: var(--text);
		font: 500 1.0625rem/1.3 var(--font-serif);
		text-decoration: underline;
		text-decoration-color: var(--border-strong);
		text-decoration-thickness: 1px;
		text-underline-offset: 0.25em;
		cursor: pointer;
		transition: text-decoration-color 0.15s;
	}
	.suggest button:hover {
		text-decoration-color: var(--text);
	}
	.suggest button:focus-visible {
		outline: 2px solid var(--text);
		outline-offset: -4px;
	}
	.suggest button + button::before {
		content: '·';
		display: inline-block;
		margin: 0 1rem 0 0;
		color: var(--text-2);
		text-decoration: none;
	}
	.hint,
	.nothing {
		margin: 0;
		padding: 0.5rem 1.25rem 0;
		font: italic 400 0.9375rem/1.5 var(--font-serif);
		color: var(--text-2);
	}
	.nothing {
		padding-top: 1.5rem;
		font: 500 1.0625rem/1.4 var(--font-serif);
		color: var(--text);
		overflow-wrap: anywhere;
	}
	.foot {
		display: flex;
		gap: 1.25rem;
		flex: none;
		padding: 0.625rem 1.25rem;
		border-top: 1px solid var(--border);
		font: 600 0.6875rem/1.6 var(--font-ui);
		letter-spacing: 0.12em;
		text-transform: uppercase;
		color: var(--text-2);
	}
	.foot span {
		display: inline-flex;
		align-items: center;
	}
	kbd {
		display: inline-grid;
		place-items: center;
		min-width: 22px;
		height: 22px;
		margin-right: 0.375rem;
		padding: 0 0.3125rem;
		border: 1px solid var(--border-strong);
		border-radius: 2px;
		background: transparent;
		color: var(--text-2);
		font: 600 0.6875rem/1 var(--font-ui);
		letter-spacing: 0.04em;
		text-transform: none;
	}
	.esc kbd {
		margin: 0;
		transition:
			border-color 0.15s,
			color 0.15s;
	}
	@media (max-width: 640px) {
		.foot {
			display: none;
		}
		.field {
			padding-left: 1rem;
		}
		input {
			height: 56px;
			font-size: 1.0625rem;
		}
		.hit {
			grid-template-columns: minmax(0, 1fr) 16px;
			padding-inline: 1rem;
		}
		.hit .t {
			grid-column: 1;
			white-space: normal;
		}
		.hit .s {
			grid-column: 1;
			max-width: none;
		}
		.hit .go {
			grid-column: 2;
			grid-row: 1 / span 2;
		}
		.group,
		.hint,
		.nothing {
			padding-inline: 1rem;
		}
		.suggest {
			padding-inline: 0.5rem;
		}
	}
</style>
