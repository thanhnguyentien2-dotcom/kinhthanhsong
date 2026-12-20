<script lang="ts">
	import BookView from '#lib/features/workspace/BookView.svelte';
	import PlainBook from '#lib/features/reader/PlainBook.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

{#if data.bundle}
	<BookView bundle={data.bundle} text={data.text} library={data.library} />
{:else}
	{#key data.plain.id}
		<PlainBook book={data.plain} text={data.text} library={data.library} />
	{/key}
{/if}
