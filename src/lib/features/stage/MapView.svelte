<script lang="ts">
	import { onMount, untrack } from 'svelte';
	import type { Map as MLMap, GeoJSONSource, Marker, LngLatBoundsLike } from 'maplibre-gl';
	import along from '@turf/along';
	import length from '@turf/length';
	import type { BookBundle, Place } from '#lib/content/schema.ts';
	import { placeOf, routeOf } from '#lib/content/resolve.ts';
	import { Journey, prefersReducedMotion } from '#lib/engine/journey.svelte.ts';
	import { MAP } from '#lib/app/theme.ts';
	import { t } from '#lib/app/i18n.svelte.ts';
	import { attachOnline, setTerrain, ONLINE_MAP, type OnlineMap } from '#lib/map/online.ts';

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
		online = ONLINE_MAP,
		// Ô nhỏ ở góc trang: ẩn điều khiển, chỉ để xem.
		compact = false,
		active = true,
		terrain = false,
		pitch = 0,
		overview = false,
		onpick
	}: {
		bundle: BookBundle;
		journey: Journey;
		basemap?: Basemap;
		workerUrl?: () => Promise<string>;
		online?: OnlineMap | null;
		compact?: boolean;
		active?: boolean;
		/** Địa hình 3D (cần lớp trực tuyến). */
		terrain?: boolean;
		/** Góc nghiêng camera khi theo sự kiện, độ. */
		pitch?: number;
		overview?: boolean;
		onpick?: (index: number) => void;
	} = $props();

	let container: HTMLDivElement;
	let map: MLMap | undefined = $state();
	let ready = $state(false);
	let failed = $state(false);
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
		let instance: MLMap | undefined;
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
				attributionControl: { compact: true, customAttribution: 'Natural Earth' },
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
						planned: { type: 'geojson', data: EMPTY },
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
						{ id: 'planned', type: 'line', source: 'planned', paint: { 'line-color': MAP.route, 'line-width': 3, 'line-opacity': .4, 'line-dasharray': [2, 2] } },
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
			instance = m;
			m.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'bottom-left');
			m.on('load', () => {
				if (cancelled) return;
				detach = attachOnline(m, online);
				map = m;
				ready = true;
				frame();
			});
			m.on('move', scheduleDeclutter);
		})().catch(() => { if (!cancelled) failed = true; });
		// Khung đổi cỡ (ô nhỏ ↔ cả trang, xoay máy) → vẽ lại và đóng khung lại sự kiện khi đã ổn định.
		let settle = 0;
		const ro = new ResizeObserver(() => {
			map?.resize();
			clearTimeout(settle);
			settle = window.setTimeout(frame, 180);
		});
		ro.observe(container);
		return () => {
			cancelled = true;
			cancelAnimationFrame(declutterFrame);
			ro.disconnect();
			clearTimeout(settle);
			detach();
			instance?.remove();
		};
	});

	// Nhãn địa danh dùng DOM (ít đối tượng) để hiển thị tiếng Việt bằng font của app mà không cần glyph server.
	function buildLabels(ml: typeof import('maplibre-gl')) {
		for (const l of labels.values()) l.remove();
		labels.clear();
		for (const p of visiblePlaces.values()) {
			const el = document.createElement(onpick || overview ? 'button' : 'div');
			el.className = p.id === currentPlace?.id ? 'place-label active' : 'place-label';
			el.dataset.certainty = p.certainty;
			const events = bundle.events.map((e, i) => ({ e, i })).filter(({e}) => placeOf(bundle, e, h)?.id === p.id);
			el.textContent = overview ? `${events[0]?.i !== undefined ? events[0].i + 1 : ''} · ${p.name}` : p.name;
			if (el instanceof HTMLButtonElement) {
				el.type = 'button';
				el.setAttribute('aria-label', `${p.name}: ${events.length} ${t('modeStory')}`);
				el.onclick = () => { const at = events.find(({i}) => i === journey.index)?.i ?? events[0]?.i; if (at !== undefined) onpick ? onpick(at) : journey.goto(at); };
			}
			el.title = p.note ?? '';
			labels.set(p.id, new ml.Marker({ element: el, ...(overview ? { anchor: 'bottom' as const, offset: [0,-8] as [number,number] } : p.labelSide === 'left' ? { anchor: 'right' as const, offset: [-9, 0] as [number, number] } : { anchor: 'left' as const, offset: [9, 0] as [number, number] }) }).setLngLat(p.coords).addTo(map!));
		}
		scheduleDeclutter();
	}

	/**
	 * Nhãn là phần tử DOM nên MapLibre không tự tránh chồng chữ. Ẩn nhãn đè lên nhãn quan trọng hơn:
	 * nơi đang xảy ra sự kiện trước, rồi các nơi gần đó (vd cụm địa danh quanh biển Ga-li-lê).
	 */
	let declutterFrame = 0;
	function scheduleDeclutter() {
		if (declutterFrame || typeof requestAnimationFrame === 'undefined') return;
		declutterFrame = requestAnimationFrame(() => {
			declutterFrame = 0;
			declutter();
		});
	}
	function declutter() {
		const here = currentPlace?.coords;
		const dist = (id: string) => {
			const c = visiblePlaces.get(id)?.coords;
			return here && c ? (c[0] - here[0]) ** 2 + (c[1] - here[1]) ** 2 : Infinity;
		};
		const order = [...labels.entries()].sort(([a], [b]) =>
			a === currentPlace?.id ? -1 : b === currentPlace?.id ? 1 : dist(a) - dist(b)
		);
		const kept: DOMRect[] = [];
		for (const [, m] of order) {
			const el = m.getElement();
			const r = el.getBoundingClientRect();
			const hit = kept.some((k) => r.left < k.right + 4 && r.right > k.left - 4 && r.top < k.bottom + 2 && r.bottom > k.top - 2);
			el.classList.toggle('hidden', hit);
			if (!hit && r.width) kept.push(r);
		}
	}

	// Đổi giả thuyết → dựng lại nhãn và điểm.
	$effect(() => {
		if (!ready || !map || !active) return;
		void visiblePlaces;
		void overview;
		let cancelled = false;
		import('maplibre-gl').then((ml) => {
			if (!cancelled) buildLabels(ml);
		});
		return () => { cancelled = true; };
	});

	// Đổi sự kiện → cập nhật các đoạn đã đi, đoạn hiện tại, điểm, camera.
	$effect(() => {
		if (!ready || !map || !active) return;
		(map.getSource('planned') as GeoJSONSource).setData({ type: 'FeatureCollection', features: bundle.events.map((e) => routeOf(bundle,e,h)).filter((r) => r !== undefined) });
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
		scheduleDeclutter();
		untrack(frame);
	});

	// Bật/tắt địa hình 3D theo mức đồ họa; về góc nhìn thẳng khi tắt.
	$effect(() => {
		if (!ready || !map || !active) return;
		setTerrain(map, terrain);
		void overview;
		untrack(frame);
	});

	function frame() {
		if (!map || !container || !active) return;
		const duration = prefersReducedMotion() ? 0 : 1400;
		const w = container.clientWidth;
		const h = container.clientHeight;
		if (!w || !h) return;
		// Lề tỉ lệ theo khung để ô bản đồ nhỏ vẫn đóng khung được.
		const v = Math.min(70, h * 0.14);
		const s = Math.min(60, w * 0.12);
		const tilt = compact ? 0 : pitch;
		if (overview) {
			map.fitBounds(bundle.meta.view.bounds as LngLatBoundsLike, { padding: { top: Math.min(160,h*.35), bottom: 70, left: s, right: s }, duration, maxZoom: 7 });
		} else if (currentRoute) {
			const cs = currentRoute.geometry.coordinates;
			const lons = cs.map((c) => c[0]);
			const lats = cs.map((c) => c[1]);
			const cam = map.cameraForBounds([[Math.min(...lons), Math.min(...lats)], [Math.max(...lons), Math.max(...lats)]], {
				padding: { top: v, bottom: v, left: s, right: s },
				// Đoạn đường ngắn (vd băng qua biển Ga-li-lê) được phóng sâu hơn.
				maxZoom: 9
			});
			if (cam) map.easeTo({ ...cam, zoom: (cam.zoom ?? 6) - (tilt ? 0.4 : 0), pitch: tilt, bearing: 0, duration });
		} else if (currentPlace) {
			map.easeTo({ center: currentPlace.coords, zoom: compact ? 5.6 : 6.3, pitch: tilt, bearing: 0, duration });
		}
	}

	// Mỗi khung hình: chỉ cập nhật đầu đường đang vẽ và vị trí trụ lửa (rẻ, không tạo layer mới).
	$effect(() => {
		if (!ready || !map || !active) return;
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

<div class="map" class:compact class:overview bind:this={container} role="region" aria-label={t('journeyMap')}>
	{#if failed}<div class="map-status" role="status">{t('map')}<small>Không thể mở bản đồ 3D. Bạn vẫn có thể chọn câu chuyện trong danh sách các trạm.</small></div>{:else if !ready}<div class="map-status" role="status">{t('map')}<small>Đang mở bản đồ…</small></div>{/if}
</div>

<style>
	.map {
		position: absolute;
		inset: 0;
		background: #2e5266;
	}
	.map :global(.place-label) {
		font:700 12px/1.2 var(--ui); color:#342f55; white-space:nowrap; pointer-events:auto;
		border:2px solid #47406b; border-radius:14px; padding:8px 11px; background:linear-gradient(#ffffff,#f3edff);
		box-shadow:0 3px 0 #47406b; cursor:pointer;
	}
	.map.overview :global(.place-label) { min-height:44px; }
	.map :global(.place-label:focus-visible) { outline:3px solid #ffcc35; outline-offset:4px; }
	.map-status { position:absolute; inset:0; display:flex; flex-direction:column; justify-content:center; align-items:center; gap:8px; background:var(--accent-soft); color:var(--accent-text); font:800 24px var(--f-display); padding:32px; text-align:center; }
	.map-status small { font:500 14px/1.5 var(--font-ui); max-width:300px; }
	.map :global(.place-label[data-certainty='low']) {
		font-style: italic;
	}
	.map :global(.place-label.hidden) {
		visibility: hidden;
	}
	.map :global(.place-label.active) {
		font-weight: 700;
		font-size: 0.9375rem;
		z-index: 2;
	}
	/* Ô nhỏ: thu ghi nguồn về nút (i); ghi nguồn đầy đủ hiện khi bản đồ ở cả trang. */
	.map.compact :global(.maplibregl-ctrl-attrib-inner),
	.map.compact :global(.maplibregl-ctrl-bottom-left),
	.map.compact :global(.place-label:not(.active)) {
		display: none;
	}
	.map :global(.maplibregl-ctrl-attrib) {
		font: 0.6875rem var(--ui);
	}
</style>
