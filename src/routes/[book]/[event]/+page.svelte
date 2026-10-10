<script lang="ts">
	import BookView from '#lib/features/workspace/BookView.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<BookView bundle={data.bundle} text={data.text} library={data.library} event={data.event} />
