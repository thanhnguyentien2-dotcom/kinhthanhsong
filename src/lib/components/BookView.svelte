<script lang="ts">
	import { goto } from '$app/navigation';
	import Explorer from './Explorer.svelte';
	import type { BookBundle } from '#lib/content/schema.ts';

	let { bundle, text, event }: { bundle: BookBundle; text: string[][]; event?: string } = $props();
</script>

{#key bundle.meta.id}
	<Explorer
		{bundle}
		{text}
		initialEvent={event}
		syncUrl={(url) => goto(url, { state: {}, shallow: true, replace: true })}
	/>
{/key}
