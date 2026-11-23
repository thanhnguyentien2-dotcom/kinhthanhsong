<script lang="ts">
	import { onMount, type ComponentProps } from 'svelte';
	import Workspace from '#lib/features/workspace/Workspace.svelte';
	import JourneyHome from '#lib/features/journey/JourneyHome.svelte';
	import { settings } from '#lib/app/settings.svelte.ts';
	import type { BookBundle } from '#lib/content/schema.ts';
	import type { HomeData } from '#lib/content/home.ts';
	let { data, bundles, texts, basemap, workerUrl }: {
		data:HomeData; bundles:Record<string,BookBundle>; texts:Record<string,string[][]>;
		basemap:ComponentProps<typeof Workspace>['basemap']; workerUrl:ComponentProps<typeof Workspace>['workerUrl'];
	} = $props();
	let path=$state('/');
	const parts=$derived(path.split('?')[0].split('/').filter(Boolean));
	const book=$derived(parts[0] && bundles[parts[0]]);
	const library=$derived(data.groups.flatMap(g=>g.books));
	function navigate(url:string) { location.hash=url; path=url; }
	onMount(()=>{settings.init();const sync=()=>path=location.hash.slice(1)||'/';sync();window.addEventListener('hashchange',sync);return()=>window.removeEventListener('hashchange',sync);});
</script>
{#if book}
	{#key book.meta.id}<Workspace bundle={book} text={texts[book.meta.id]} {library} {basemap} {workerUrl} initialEvent={parts[1]} {navigate} syncUrl={(url)=>{history.replaceState(null,'',`#${url}`);}} />{/key}
{:else}
	<JourneyHome {data} {navigate} {basemap} {workerUrl}/>
{/if}
