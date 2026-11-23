import { mount } from 'svelte';
import App from './App.svelte';
import { loadBook, checkRefs } from '#lib/content/loader.ts';
import { loadHome } from '#lib/content/home.ts';
import { seedLocalText } from '#lib/features/translation/translations.svelte.ts';
import land from '../static/basemap/land.geojson?raw';
import lakes from '../static/basemap/lakes.geojson?raw';
import rivers from '../static/basemap/rivers.geojson?raw';
import workerSource from './.cache/maplibre-worker.js?raw';
import '@fontsource-variable/literata/opsz.css';
import '../src/app.css';

const textFiles = import.meta.glob('../static/text/{vi1925,kjv}/{Exod,Lev,Matt}.json', {eager:true,import:'default'}) as Record<string,string[][]>;
const data = await loadHome();
const bundles:Record<string,NonNullable<Awaited<ReturnType<typeof loadBook>>>> = {};
const texts:Record<string,string[][]> = {};
for(const b of data.featured) {
	const bundle = await loadBook(b.id); if(!bundle)continue;
	const text = textFiles[`../static/text/vi1925/${b.id}.json`];
	if(!text)throw new Error(`Thiếu văn bản ${b.id}`);
	checkRefs(bundle,text); bundles[b.id]=bundle; texts[b.id]=text;
	const kjv=textFiles[`../static/text/kjv/${b.id}.json`];if(kjv)seedLocalText('kjv',b.id,kjv);
}
const workerUrl = URL.createObjectURL(new Blob([workerSource], {type:'text/javascript'}));
mount(App,{target:document.getElementById('app')!,props:{data,bundles,texts,basemap:{land:JSON.parse(land),lakes:JSON.parse(lakes),rivers:JSON.parse(rivers)},workerUrl:async()=>workerUrl}});
