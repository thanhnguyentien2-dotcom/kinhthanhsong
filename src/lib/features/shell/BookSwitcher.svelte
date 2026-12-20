<script lang="ts">
	import type { LibraryBook } from '#lib/features/search/search.ts';
	import Popover from '#lib/ui/Popover.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import { t, bookName } from '#lib/app/i18n.svelte.ts';

	/** Nút tên sách ở thanh trên: mở danh sách sách đã có nội dung để chuyển nhanh. `title` đã theo ngôn ngữ. */
	let { current, title, library }: { current: string; title: string; library: LibraryBook[] } = $props();
	const ready = $derived(library.filter((b) => b.ready));
	const soon = $derived(library.filter((b) => !b.ready).length);
</script>

<Popover align="start" width={300} menu>
	{#snippet trigger({ open, toggle, id })}
		<button type="button" class="trigger" aria-expanded={open} aria-controls={id} aria-haspopup="true" onclick={toggle}>
			<span class="title">{title}</span>
			<Icon name="chevron-down" size={15} />
		</button>
	{/snippet}
	{#snippet children({ close })}
		<p class="label">{t('booksReadyTitle')}</p>
		<ul>
			{#each ready as b (b.id)}
				<li>
					<a href="/{b.id}" class:on={b.id === current} aria-current={b.id === current ? 'page' : undefined} onclick={close}>
						<span class="mark" aria-hidden="true"></span>
						<span class="name">{bookName(b.id, b.name)}</span>
					</a>
				</li>
			{/each}
		</ul>
		<a class="all" href="/" onclick={close}>
			<span class="name">{t('allBooks')}<small>{t('nSoon', { n: soon })}</small></span>
			<Icon name="arrow-right" size={16} />
		</a>
	{/snippet}
</Popover>

<style>
	/* Nút: tên sách như đề sách ở đầu trang; rê chuột thì gạch chân, không có nền. */
	.trigger {
		display: inline-flex;
		align-items: center;
		gap: 0.375rem;
		max-width: 100%;
		min-height: 44px;
		padding: 0 0.5rem;
		border: 0;
		border-radius: 2px;
		background: transparent;
		color: var(--text);
		cursor: pointer;
	}
	.title {
		overflow: hidden;
		padding-bottom: 2px;
		border-bottom: 1px solid transparent;
		font: 650 1rem/1.3 var(--font-serif);
		text-overflow: ellipsis;
		white-space: nowrap;
		transition: border-color 0.15s;
	}
	.trigger:hover .title,
	.trigger[aria-expanded='true'] .title {
		border-color: var(--text);
	}
	.trigger :global(.icon) {
		color: var(--text-2);
	}
	.trigger:focus-visible {
		outline: 2px solid var(--text);
		outline-offset: -4px;
	}
	.label {
		margin: 0;
		padding: 0.875rem 1rem 0.625rem;
		border-bottom: 1px solid var(--border);
		font: 600 0.6875rem/1.5 var(--font-ui);
		letter-spacing: 0.16em;
		text-transform: uppercase;
		color: var(--rubric);
	}
	ul {
		margin: 0;
		padding: 0.25rem 0;
		list-style: none;
	}
	a {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		min-height: 44px;
		padding: 0.5rem 1rem;
		color: var(--text);
		font: 500 1rem/1.3 var(--font-serif);
		text-decoration: none;
	}
	a:hover {
		background: var(--surface-2);
	}
	a:hover .name {
		text-decoration: underline;
		text-decoration-thickness: 1px;
		text-underline-offset: 0.2em;
	}
	a:focus-visible {
		outline: 2px solid var(--text);
		outline-offset: -2px;
	}
	/* Dấu sách đang mở: một hình thoi mực son, như dấu hoa thị trong mục lục. */
	.mark {
		flex: none;
		width: 7px;
		height: 7px;
		rotate: 45deg;
	}
	a.on .mark {
		background: var(--rubric);
	}
	a.on {
		font-weight: 700;
	}
	.name {
		flex: 1;
		min-width: 0;
	}
	.all {
		border-top: 1px solid var(--border);
		padding-left: calc(1rem + 7px + 0.75rem);
	}
	.all small {
		display: inline-block;
		width: 100%;
		font: italic 400 0.8125rem/1.4 var(--font-serif);
		color: var(--text-2);
	}
	.all :global(.icon) {
		color: var(--text-2);
	}
</style>
