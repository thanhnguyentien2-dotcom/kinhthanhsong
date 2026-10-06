<script lang="ts">
	import Explorer from '#lib/components/Explorer.svelte';
	import { APP_NAME } from '#lib/theme.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<svelte:head>
	<title>{data.bundle.meta.shortTitle}: bản đồ hành trình | {APP_NAME}</title>
	<meta name="description" content={data.bundle.meta.intro} />
</svelte:head>

{#key data.bundle.meta.id}
	<Explorer bundle={data.bundle} text={data.text} />
{/key}
