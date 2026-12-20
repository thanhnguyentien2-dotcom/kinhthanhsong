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

<Popover align="end" width={336} menu>
	{#snippet trigger({ open, toggle, id })}
		<button
			type="button"
			class="edition"
			class:busy={!!text.loading}
			aria-expanded={open}
			aria-controls={id}
			aria-haspopup="menu"
			aria-busy={text.loading ? true : undefined}
			aria-label="{t('translation')}: {current?.abbr ?? 'TT1925'}"
			title={t('translation')}
			onclick={() => {
				catalog.load();
				toggle();
			}}
		>
			<span class="mark">{current?.abbr ?? 'TT1925'}</span>
			<Icon name="chevron-down" size={14} />
		</button>
	{/snippet}
	{#snippet children({ close })}
		<div class="editions" role="menu" aria-label={t('translation')}>
			<p class="head">{t('translation')}</p>
			{#each groups as g (g.lang)}
				{@const name = isLocale(g.lang) ? LOCALE_NAMES[g.lang] : g.lang}
				<div role="group" aria-label={name}>
					<p class="lang" aria-hidden="true"><span>{name}</span></p>
					{#each g.items as o (o.id)}
						<button type="button" class="opt" role="menuitemradio" aria-checked={text.shown === o.id} onclick={() => pick(o, close)}>
							<span class="abbr">{o.abbr}</span>
							<span class="text">
								<strong>{o.title}</strong>
								<small>
									{#if text.loading?.id === o.id}{t('translationFetching')}{:else}{o.online ? t('translationOnline') : t('translationBuiltIn')}{/if}
								</small>
							</span>
							{#if text.shown === o.id}<Icon name="check" size={17} stroke={2} />{/if}
						</button>
					{/each}
				</div>
			{/each}
			{#if catalog.status === 'loading'}
				<p class="note wait" role="status">{t('translationListLoading')}</p>
			{:else if catalog.status === 'error'}
				<p class="note" role="status">{t('translationListError')}</p>
			{:else if catalog.enabled && catalog.status === 'ready' && options.length === 1}
				<p class="note">{t('translationNone')}</p>
			{/if}
		</div>
	{/snippet}
</Popover>

<style>
	/* Nút: ký hiệu ấn bản in nhỏ, gạch chân mảnh; không khung, không viên thuốc. */
	.edition {
		display: inline-flex;
		align-items: center;
		gap: 0.25rem;
		min-height: 44px;
		padding: 0 0.5rem;
		border: 0;
		border-radius: 2px;
		background: transparent;
		color: var(--text-2);
		cursor: pointer;
		transition: color 0.15s;
	}
	.mark {
		position: relative;
		padding-bottom: 4px;
		font: 600 0.75rem/1.4 var(--font-ui);
		letter-spacing: 0.12em;
		white-space: nowrap;
	}
	.mark::after {
		content: '';
		position: absolute;
		inset: auto 0 0;
		border-top: 1px solid var(--border-strong);
		transition: border-color 0.15s;
	}
	.edition:hover,
	.edition[aria-expanded='true'] {
		color: var(--text);
	}
	.edition:hover .mark::after,
	.edition[aria-expanded='true'] .mark::after {
		border-color: var(--text);
	}
	.edition:focus-visible {
		outline: 2px solid var(--text);
		outline-offset: -4px;
	}
	/* Đang tải bản khác: chỉ nét gạch chân chuyển mực son và thở nhẹ, chữ vẫn rõ. */
	.busy .mark::after {
		border-top-width: 2px;
		border-color: var(--rubric);
		animation: breathe 1.4s ease-in-out infinite;
	}

	.editions {
		padding: 0 0 0.375rem;
	}
	.head {
		margin: 0;
		padding: 0.875rem 1rem 0.625rem;
		font: 600 0.6875rem/1.5 var(--font-ui);
		letter-spacing: 0.16em;
		text-transform: uppercase;
		color: var(--rubric);
	}
	/* Đầu nhóm ngôn ngữ: chữ nghiêng nhỏ, nét kẻ chạy hết dòng. */
	.lang {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		margin: 0;
		padding: 0.5rem 1rem 0.25rem;
		font: italic 400 0.875rem/1.4 var(--font-serif);
		color: var(--text-2);
	}
	.lang::after {
		content: '';
		flex: 1;
		border-top: 1px solid var(--border);
	}
	.opt {
		display: grid;
		grid-template-columns: 4.25rem minmax(0, 1fr) 17px;
		align-items: baseline;
		column-gap: 0.75rem;
		width: 100%;
		min-height: 48px;
		padding: 0.5rem 1rem;
		border: 0;
		background: transparent;
		color: var(--text);
		text-align: left;
		cursor: pointer;
	}
	.opt:hover {
		background: var(--surface-2);
	}
	.opt:hover strong {
		text-decoration: underline;
		text-decoration-thickness: 1px;
		text-underline-offset: 0.2em;
	}
	.opt:focus-visible {
		outline: 2px solid var(--text);
		outline-offset: -2px;
	}
	.abbr {
		overflow: hidden;
		font: 600 0.6875rem/1.5 var(--font-ui);
		letter-spacing: 0.08em;
		color: var(--text-2);
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.text {
		display: flex;
		flex-direction: column;
		min-width: 0;
	}
	strong {
		font: 500 0.9375rem/1.35 var(--font-serif);
	}
	small {
		font: italic 400 0.8125rem/1.4 var(--font-serif);
		color: var(--text-2);
	}
	.opt :global(.icon) {
		align-self: center;
		color: var(--rubric);
	}
	.opt[aria-checked='true'] strong {
		font-weight: 700;
	}
	.opt[aria-checked='true'] .abbr {
		color: var(--text);
	}
	.note {
		margin: 0.25rem 0 0;
		padding: 0.625rem 1rem 0.5rem;
		border-top: 1px solid var(--border);
		font: italic 400 0.875rem/1.45 var(--font-serif);
		color: var(--text-2);
	}
	.wait {
		animation: breathe 1.4s ease-in-out infinite;
	}
	@keyframes breathe {
		50% {
			opacity: 0.45;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.busy .mark::after,
		.wait {
			animation: none;
		}
	}
</style>
