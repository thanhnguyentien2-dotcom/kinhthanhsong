<script lang="ts">
	import { onMount } from 'svelte';
	import type { Map as MLMap, GeoJSONSource, Marker, LngLatBoundsLike } from 'maplibre-gl';
	import along from '@turf/along';
	import length from '@turf/length';
	import type { BookBundle, Place } from '#lib/content/schema.ts';
	import { placeOf, routeOf } from '#lib/content/resolve.ts';
	import { Journey, prefersReducedMotion } from '#lib/engine/journey.svelte.ts';
	import { MAP } from '#lib/theme.ts';
	import { attachOnline, ONLINE_MAP, type OnlineMap } from '#lib/map/online.ts';

	type Basemap = Record<'land' | 'lakes' | 'rivers', string | GeoJSON.FeatureCollection>;
	const defaultWorker = async () =>
		// MapLibre 6 chạy phần xử lý dữ liệu trong Web Worker; để Vite đóng gói worker kèm phụ thuộc.
		(await import('maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url')).default;

	let {
		bundle,
		journey,
		// Mặc định tải từ /static; bản demo một-file truyền thẳng dữ liệu vào.
		basemap = { land: '/basemap/land.geojson', lakes: '/basemap/lakes.geojson', rivers: '/basemap/rivers.geojson' },
		workerUrl = defaultWorker,
		// Lớp chi tiết tải qua mạng, phủ lên bản nền offline; null = chỉ dùng offline.
		online = ONLINE_MAP
	}: {
		bundle: BookBundle;
		journey: Journey;
		basemap?: Basemap;
		workerUrl?: () => Promise<string>;
		online?: OnlineMap | null;
	} = $props();

	let container: HTMLDivElement;
	let map: MLMap | undefined = $state();
	let ready = $state(false);
	let labels = new Map<string, Marker>();

	const EMPTY = { type: 'FeatureCollection' as const, features: [] };
	const point = (c: [number, number]) => ({
		type: 'FeatureCollection' as const,
		features: [{ type: 'Feature' as const, properties: {}, geometry: { type: 'Point' as const, coordinates: c } }]
	});

	// Dữ liệu suy ra từ trạng thái — chỉ tính lại khi sự kiện hoặc giả thuyết đổi, không phải mỗi khung hình.
	const h = $derived(journey.hypothesis);
	const idx = $derived(journey.index);
	const event = $derived(bundle.events[idx]);
	const currentRoute = $derived(routeOf(bundle, event, h));
	const currentPlace = $derived(placeOf(bundle, event, h));
	const routeKm = $derived(currentRoute ? length(currentRoute) : 0);
	const visiblePlaces = $derived.by(() => {
		const out = new Map<string, Place>();
		for (const e of bundle.events) {
			const p = placeOf(bundle, e, h);
			if (p) out.set(p.id, p);
		}
		return out;
	});

	onMount(() => {
		let cancelled = false;
		let detach = () => {};
		(async () => {
			const [maplibregl, worker] = await Promise.all([
				import('maplibre-gl'),
				workerUrl(),
				import('maplibre-gl/dist/maplibre-gl.css')
			]);
			maplibregl.setWorkerUrl(worker);
			if (cancelled) return;

			const m = new maplibregl.Map({
				container,
				bounds: bundle.meta.view.bounds as LngLatBoundsLike,
				fitBoundsOptions: { padding: 24 },
				attributionControl: { compact: true, customAttribution: 'Bản đồ nền: Natural Earth' },
				dragRotate: false,
				pitchWithRotate: false,
				touchPitch: false,
				maxZoom: 10,
				minZoom: 3,
				style: {
					version: 8,
					sources: {
						land: { type: 'geojson', data: basemap.land },
						lakes: { type: 'geojson', data: basemap.lakes },
						rivers: { type: 'geojson', data: basemap.rivers },
						traveled: { type: 'geojson', data: EMPTY },
						current: { type: 'geojson', data: EMPTY, lineMetrics: true },
						places: { type: 'geojson', data: EMPTY },
						token: { type: 'geojson', data: EMPTY }
					},
					layers: [
						{ id: 'sea', type: 'background', paint: { 'background-color': MAP.sea } },
						{ id: 'land', type: 'fill', source: 'land', paint: { 'fill-color': MAP.land } },
						{ id: 'land-edge', type: 'line', source: 'land', paint: { 'line-color': MAP.landEdge, 'line-width': 1.2 } },
						{ id: 'lakes', type: 'fill', source: 'lakes', paint: { 'fill-color': MAP.sea } },
						{ id: 'rivers', type: 'line', source: 'rivers', paint: { 'line-color': MAP.river, 'line-width': ['interpolate', ['linear'], ['zoom'], 4, 1, 8, 2.5] } },
						{ id: 'traveled', type: 'line', source: 'traveled', layout: { 'line-cap': 'round', 'line-join': 'round' },
							paint: { 'line-color': MAP.routePast, 'line-width': 3, 'line-opacity': 0.55, 'line-dasharray': [1.5, 1.5] } },
						{ id: 'current-halo', type: 'line', source: 'current', layout: { 'line-cap': 'round', 'line-join': 'round' },
							paint: { 'line-color': '#ffffff', 'line-width': 7, 'line-opacity': 0.35 } },
						{ id: 'current', type: 'line', source: 'current', layout: { 'line-cap': 'round', 'line-join': 'round' },
							paint: { 'line-width': 4, 'line-gradient': ['step', ['line-progress'], MAP.route, 1, MAP.route] } },
						{ id: 'places', type: 'circle', source: 'places',
							paint: {
								'circle-radius': ['case', ['get', 'active'], 6, 4],
								'circle-color': ['case', ['get', 'active'], MAP.fire, MAP.place],
								'circle-stroke-color': '#ffffff',
								'circle-stroke-width': 1.5,
								// Vị trí phỏng đoán vẽ mờ hơn để người xem phân biệt.
								'circle-opacity': ['match', ['get', 'certainty'], 'low', 0.65, 1]
							} },
						{ id: 'token-glow', type: 'circle', source: 'token',
							paint: { 'circle-radius': 22, 'circle-color': MAP.fire, 'circle-blur': 1, 'circle-opacity': 0.75 } },
						{ id: 'token', type: 'circle', source: 'token',
							paint: { 'circle-radius': 6, 'circle-color': MAP.fireCore, 'circle-stroke-color': MAP.fire, 'circle-stroke-width': 3 } }
					]
				}
			});
			m.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-left');
			m.on('load', () => {
				detach = attachOnline(m, online);
				map = m;
				ready = true;
			});
		})();
		return () => {
			cancelled = true;
			detach();
			map?.remove();
		};
	});

	// Nhãn địa danh dùng DOM (ít đối tượng) để hiển thị tiếng Việt bằng font của app mà không cần glyph server.
	function buildLabels(ml: typeof import('maplibre-gl')) {
		for (const l of labels.values()) l.remove();
		labels.clear();
		for (const p of visiblePlaces.values()) {
			const el = document.createElement('div');
			el.className = p.id === currentPlace?.id ? 'place-label active' : 'place-label';
			el.dataset.certainty = p.certainty;
			el.textContent = p.name;
			el.title = p.note ?? '';
			labels.set(p.id, new ml.Marker({ element: el, ...(p.labelSide === 'left' ? { anchor: 'right' as const, offset: [-9, 0] as [number, number] } : { anchor: 'left' as const, offset: [9, 0] as [number, number] }) }).setLngLat(p.coords).addTo(map!));
		}
	}

	// Đổi giả thuyết → dựng lại nhãn và điểm.
	$effect(() => {
		if (!ready || !map) return;
		void visiblePlaces;
		import('maplibre-gl').then((ml) => buildLabels(ml));
	});

	// Đổi sự kiện → cập nhật các đoạn đã đi, đoạn hiện tại, điểm, camera.
	$effect(() => {
		if (!ready || !map) return;
		const past = bundle.events
			.slice(0, idx)
			.map((e) => routeOf(bundle, e, h))
			.filter((r) => r !== undefined);
		(map.getSource('traveled') as GeoJSONSource).setData({ type: 'FeatureCollection', features: past });
		(map.getSource('current') as GeoJSONSource).setData(currentRoute ? { type: 'FeatureCollection', features: [currentRoute] } : EMPTY);
		(map.getSource('places') as GeoJSONSource).setData({
			type: 'FeatureCollection',
			features: [...visiblePlaces.values()].map((p) => ({
				type: 'Feature',
				properties: { id: p.id, certainty: p.certainty, active: p.id === currentPlace?.id },
				geometry: { type: 'Point', coordinates: p.coords }
			}))
		});
		for (const [id, m] of labels) m.getElement().classList.toggle('active', id === currentPlace?.id);
		frame();
	});

	function frame() {
		if (!map) return;
		const duration = prefersReducedMotion() ? 0 : 1400;
		if (currentRoute) {
			const cs = currentRoute.geometry.coordinates;
			const lons = cs.map((c) => c[0]);
			const lats = cs.map((c) => c[1]);
			map.fitBounds([[Math.min(...lons), Math.min(...lats)], [Math.max(...lons), Math.max(...lats)]], {
				padding: { top: 70, bottom: 70, left: 60, right: 60 },
				maxZoom: 7.5,
				duration
			});
		} else if (currentPlace) {
			map.flyTo({ center: currentPlace.coords, zoom: 6.3, duration });
		}
	}

	// Mỗi khung hình: chỉ cập nhật đầu đường đang vẽ và vị trí trụ lửa (rẻ, không tạo layer mới).
	$effect(() => {
		if (!ready || !map) return;
		const t = journey.legT;
		const stop = Math.min(Math.max(t, 0.0001), 1);
		map.setPaintProperty('current', 'line-gradient', ['step', ['line-progress'], MAP.route, stop, 'rgba(0,0,0,0)']);
		map.setPaintProperty('current-halo', 'line-opacity', t > 0.001 ? 0.35 : 0);

		let pos: [number, number] | undefined;
		if (currentRoute && t < 1) pos = along(currentRoute, routeKm * t).geometry.coordinates as [number, number];
		else if (currentRoute) pos = currentRoute.geometry.coordinates.at(-1) as [number, number];
		else pos = currentPlace?.coords;
		(map.getSource('token') as GeoJSONSource).setData(pos ? point(pos) : EMPTY);
	});
</script>

<div class="map" bind:this={container} role="region" aria-label="Bản đồ hành trình"></div>

<style>
	.map {
		position: absolute;
		inset: 0;
		background: #2e5266;
	}
	.map :global(.place-label) {
		font: 500 0.8125rem/1.2 var(--ui);
		color: #2a2119;
		text-shadow:
			0 0 3px #e8dcc4,
			0 0 3px #e8dcc4,
			0 0 6px #e8dcc4;
		white-space: nowrap;
		pointer-events: auto;
		cursor: default;
	}
	.map :global(.place-label[data-certainty='low']) {
		font-style: italic;
	}
	.map :global(.place-label.active) {
		font-weight: 700;
		font-size: 0.9375rem;
		z-index: 2;
	}
	.map :global(.maplibregl-ctrl-attrib) {
		font: 0.6875rem var(--ui);
	}
</style>
