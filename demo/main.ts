import { mount } from 'svelte';
import Explorer from '#lib/components/Explorer.svelte';
import { loadBook, checkRefs } from '#lib/content/loader.ts';
import text from '../static/text/vi1925/Exod.json';
import land from '../static/basemap/land.geojson?raw';
import lakes from '../static/basemap/lakes.geojson?raw';
import rivers from '../static/basemap/rivers.geojson?raw';
import workerSource from './.cache/maplibre-worker.js?raw';
import '../src/app.css';

const bundle = await loadBook('Exod');
if (!bundle) throw new Error('Thiếu nội dung Exod');
checkRefs(bundle, text);

// Worker chạy từ Blob URL vì trang demo không có file nào khác để tải.
const workerUrl = URL.createObjectURL(new Blob([workerSource], { type: 'text/javascript' }));

mount(Explorer, {
	target: document.getElementById('app')!,
	props: {
		bundle,
		text,
		backHref: null,
		basemap: { land: JSON.parse(land), lakes: JSON.parse(lakes), rivers: JSON.parse(rivers) },
		workerUrl: async () => workerUrl
	}
});
