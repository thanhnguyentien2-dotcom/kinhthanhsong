<script lang="ts">
	import { settings } from '#lib/app/settings.svelte.ts';
	import { t } from '#lib/app/i18n.svelte.ts';
	import Popover from '#lib/ui/Popover.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import { catalog, type BookText, type TranslationInfo } from './translations.svelte.ts';
	import { LOCALE_NAMES, isLocale } from '#lib/content/locale.ts';

	/** Chọn bản Kinh Thánh để đọc. Danh sách bản trực tuyến chỉ tải khi mở bảng chọn. */
	let { book, text, onretry }: { book: string; text: BookText; onretry?: () => void } = $props();

	const current = $derived(catalog.info(text.shown));
	const options = $derived(catalog.forBook(book));
	const groups = $derived(
		['vi', 'en']
			.map((lang) => ({ lang, items: options.filter((o) => o.lang === lang) }))
			.filter((g) => g.items.length)
	);

	function pick(o: TranslationInfo, close: () => void) {
		settings.setTranslation(o.id);
		// Chọn lại đúng bản vừa tải lỗi = thử lại.
		if (text.error?.id === o.id) onretry?.();
		close();
	}
</script>

<Popover align="end" width={320}>
	{#snippet trigger({ open, toggle, id })}
		<button
			type="button"
			class="chip"
			aria-expanded={open}
			aria-controls={id}
			aria-haspopup="true"
			title={t('translation')}
			onclick={() => {
				catalog.load();
				toggle();
			}}
		>
			<Icon name="book-open" size={15} />
			<span>{current?.abbr ?? 'TT1925'}</span>
			{#if text.loading}<span class="spin" aria-hidden="true"></span>{:else}<Icon name="chevron-down" size={13} />{/if}
		</button>
	{/snippet}
	{#snippet children({ close })}
		<p class="title">{t('translation')}</p>
		{#each groups as g (g.lang)}
			<p class="lang">{isLocale(g.lang) ? LOCALE_NAMES[g.lang] : g.lang}</p>
			{#each g.items as o (o.id)}
				<button type="button" class="opt" role="menuitemradio" aria-checked={text.shown === o.id} onclick={() => pick(o, close)}>
					<span class="abbr">{o.abbr}</span>
					<span class="text">
						<strong>{o.title}</strong>
						<small>{o.online ? t('translationOnline') : t('translationBuiltIn')}</small>
					</span>
					{#if text.shown === o.id}<Icon name="check" size={16} />{:else if text.loading?.id === o.id}<span class="spin"></span>{/if}
				</button>
			{/each}
		{/each}
		{#if catalog.status === 'loading'}
			<p class="note"><span class="spin"></span></p>
		{:else if catalog.enabled && catalog.status === 'ready' && options.length === 1}
			<p class="note">{t('translationNone')}</p>
		{/if}
	{/snippet}
</Popover>

<style>
	.chip {
		display: inline-flex;
		align-items: center;
		gap: 0.3125rem;
		height: 28px;
		padding: 0 0.5rem 0 0.625rem;
		border: 1px solid var(--border);
		border-radius: 999px;
		background: var(--surface);
		color: var(--text-2);
		font: 600 0.75rem/1 var(--font-ui);
		cursor: pointer;
	}
	.chip:hover,
	.chip[aria-expanded='true'] {
		border-color: var(--border-strong);
		color: var(--text);
	}
	.title {
		margin: 0.375rem 0.625rem 0.25rem;
		font: 600 0.75rem/1.3 var(--font-ui);
		color: var(--text-3);
	}
	.lang {
		margin: 0.625rem 0.625rem 0.25rem;
		font: 600 0.6875rem/1.3 var(--font-ui);
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: var(--text-3);
	}
	.opt {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		width: 100%;
		padding: 0.5rem 0.625rem;
		border: 0;
		border-radius: var(--radius);
		background: transparent;
		color: var(--text);
		text-align: left;
		cursor: pointer;
	}
	.opt:hover {
		background: var(--surface-2);
	}
	.opt[aria-checked='true'] {
		color: var(--accent-text);
	}
	.abbr {
		flex: none;
		min-width: 3.25rem;
		padding: 0.25rem 0.375rem;
		border-radius: 6px;
		background: var(--surface-2);
		font: 700 0.6875rem/1 var(--font-ui);
		text-align: center;
	}
	.opt[aria-checked='true'] .abbr {
		background: var(--accent-soft);
	}
	.text {
		display: flex;
		flex: 1;
		flex-direction: column;
		min-width: 0;
	}
	strong {
		overflow: hidden;
		font: 500 0.8125rem/1.3 var(--font-ui);
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	small {
		font: 400 0.75rem/1.3 var(--font-ui);
		color: var(--text-3);
	}
	.note {
		display: flex;
		justify-content: center;
		margin: 0.5rem 0.625rem;
		font: 400 0.8125rem/1.4 var(--font-ui);
		color: var(--text-3);
	}
	.spin {
		width: 13px;
		height: 13px;
		border: 2px solid var(--border-strong);
		border-top-color: var(--accent);
		border-radius: 50%;
		animation: spin 0.8s linear infinite;
	}
	@keyframes spin {
		to {
			transform: rotate(360deg);
		}
	}
</style>
