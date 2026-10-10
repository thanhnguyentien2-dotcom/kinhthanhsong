<script lang="ts">
	import BookView from '#lib/components/BookView.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<BookView bundle={data.bundle} text={data.text} event={data.event} />
