<script lang="ts">
	import JourneyHome from '#lib/features/journey/JourneyHome.svelte';
	import type { PageProps } from './$types';
	let { data }: PageProps = $props();
</script>
<JourneyHome {data} />
