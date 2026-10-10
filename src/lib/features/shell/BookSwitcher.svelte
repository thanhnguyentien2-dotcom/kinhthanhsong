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

<Popover align="start" width={280}>
	{#snippet trigger({ open, toggle, id })}
		<button type="button" class="trigger" aria-expanded={open} aria-controls={id} aria-haspopup="true" onclick={toggle}>
			<span class="title">{title}</span>
			<Icon name="chevron-down" size={16} />
		</button>
	{/snippet}
	{#snippet children({ close })}
		<p class="label">{t('booksReadyTitle')}</p>
		<ul>
			{#each ready as b (b.id)}
				<li>
					<a href="/{b.id}" class:on={b.id === current} aria-current={b.id === current ? 'page' : undefined} onclick={close}>
						<Icon name="book" size={16} />
						<span>{bookName(b.id, b.name)}</span>
						{#if b.id === current}<Icon name="check" size={16} />{/if}
					</a>
				</li>
			{/each}
		</ul>
		<a class="all" href="/" onclick={close}>
			<span>{t('allBooks')}</span>
			<small>{t('nSoon', { n: soon })}</small>
			<Icon name="arrow-right" size={16} />
		</a>
	{/snippet}
</Popover>

<style>
	.trigger {
		display: inline-flex;
		align-items: center;
		gap: 0.375rem;
		max-width: 100%;
		height: 36px;
		padding: 0 0.625rem 0 0.75rem;
		border: 0;
		border-radius: 999px;
		background: transparent;
		color: var(--text);
		cursor: pointer;
	}
	.trigger:hover,
	.trigger[aria-expanded='true'] {
		background: var(--surface-2);
	}
	.title {
		overflow: hidden;
		font: 650 1rem/1.2 var(--font-serif);
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.trigger :global(.icon) {
		color: var(--text-3);
	}
	.label {
		margin: 0.375rem 0.625rem 0.375rem;
		font: 600 0.75rem/1.3 var(--font-ui);
		color: var(--text-3);
	}
	ul {
		margin: 0;
		padding: 0;
		list-style: none;
	}
	a {
		display: flex;
		align-items: center;
		gap: 0.625rem;
		padding: 0.5rem 0.625rem;
		border-radius: var(--radius);
		color: var(--text);
		font: 500 0.875rem/1.3 var(--font-ui);
		text-decoration: none;
	}
	a:hover {
		background: var(--surface-2);
	}
	a.on {
		color: var(--accent-text);
	}
	a span {
		flex: 1;
	}
	.all {
		margin-top: 0.375rem;
		border-top: 1px solid var(--border);
		border-radius: 0 0 var(--radius) var(--radius);
		padding-top: 0.75rem;
	}
	.all small {
		font: 400 0.75rem/1 var(--font-ui);
		color: var(--text-3);
	}
</style>
