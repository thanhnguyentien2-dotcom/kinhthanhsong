<script lang="ts">
	import { onMount, untrack } from 'svelte';
	import type { Map as MLMap, GeoJSONSource, Marker, LngLatBoundsLike, LayerSpecification } from 'maplibre-gl';
	import along from '@turf/along';
	import length from '@turf/length';
	import type { BookBundle, Place } from '#lib/content/schema.ts';
	import { placeOf, routeOf } from '#lib/content/resolve.ts';
	import { Journey, prefersReducedMotion } from '#lib/engine/journey.svelte.ts';
	import { mapPalette, isDark, watchDark, type MapPalette } from '#lib/app/theme.ts';
	import { t, type MessageKey } from '#lib/app/i18n.svelte.ts';
	import { attachOnline, paintOnline, setTerrain, ONLINE_MAP, type OnlineMap } from '#lib/map/online.ts';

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
		keepClear,
		onplace,
		readingIndex,
		overview = false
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
		/** Góc dưới bên phải đang bị che (ô tranh nhỏ dán lên bản đồ), px: đóng khung tránh ra và thu hẹp dòng ghi nguồn. */
		keepClear?: { w: number; h: number };
		/** Chạm một địa danh: báo mã nơi đó (tờ hải đồ dùng để xem trước sự kiện ở nơi ấy). */
		onplace?: (id: string) => void;
		/** Sự kiện đang đọc, nếu khác sự kiện đang xem: vẽ một vòng khuyên ở nơi đang đọc. */
		readingIndex?: number;
		/** Tờ hải đồ: đóng khung cả vùng của sách, camera đứng yên khi đổi sự kiện (chỉ dấu và đường đi đổi). */
		overview?: boolean;
	} = $props();

	let container: HTMLDivElement;
	let map: MLMap | undefined = $state();
	let ready = $state(false);
	let labels = new Map<string, Marker>();
	/** Tên biển, vịnh, sông: nhãn phụ, chỉ hiện khi đủ gần và không đè lên địa danh. */
	let waters: { marker: Marker; min: number }[] = [];

	// Bản đồ vẽ bằng WebGL nên không tự nhận biến CSS: theo dõi giao diện sáng/tối rồi tô lại.
	let dark = $state(isDark());
	const pal = $derived(mapPalette(dark));

	/**
	 * Chữ cho mặt nước, kiểu bản đồ in: nghiêng, thưa chữ. Tọa độ đặt giữa vùng nước;
	 * `min` là mức phóng nhỏ nhất còn đủ chỗ cho chữ. Chỉ dùng tên nằm gần vùng của sách.
	 */
	const WATERS: { key: MessageKey; at: [number, number]; min: number; kind: 'sea' | 'gulf' | 'river' }[] = [
		{ key: 'mapMediterranean', at: [32.9, 31.72], min: 0, kind: 'sea' },
		{ key: 'mapMediterranean', at: [34.42, 32.55], min: 0, kind: 'sea' },
		{ key: 'mapRedSea', at: [34.75, 27.3], min: 0, kind: 'sea' },
		{ key: 'mapGulfSuez', at: [33.02, 28.85], min: 6.4, kind: 'gulf' },
		{ key: 'mapGulfAqaba', at: [34.74, 28.75], min: 6.4, kind: 'gulf' },
		{ key: 'mapNile', at: [31.08, 29.45], min: 5.6, kind: 'river' },
		{ key: 'mapDeadSea', at: [35.48, 31.42], min: 7.6, kind: 'gulf' },
		{ key: 'mapGalilee', at: [35.59, 32.8], min: 9, kind: 'gulf' }
	];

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
	/** Tuyến của các giả thuyết khác: vẽ nét đứt mảnh để người đọc thấy còn cách hiểu khác. */
	const altRoutes = $derived(
		bundle.meta.hypotheses.length > 1 ? bundle.routes.filter((r) => r.properties.hypothesis !== '*' && r.properties.hypothesis !== h) : []
	);

	/**
	 * Các lớp của bản đồ nền và hành trình theo một bảng màu. Dùng lúc dựng bản đồ và lúc tô lại
	 * (đổi sáng/tối), nên màu chỉ khai báo ở một chỗ.
	 */
	function layersOf(p: MapPalette): LayerSpecification[] {
		const chart = readingIndex !== undefined;
		const round = { 'line-cap': 'round', 'line-join': 'round' } as const;
		// Vị trí phỏng đoán vẽ nhạt hơn để người xem phân biệt.
		const sure = ['match', ['get', 'certainty'], 'low', 0.72, 1] as unknown as number;
		return [
			{ id: 'sea', type: 'background', paint: { 'background-color': p.sea } },
			// Vệt mực loãng dọc bờ, nằm dưới đất liền nên chỉ lộ phần phía biển.
			{ id: 'coast', type: 'line', source: 'land',
				paint: { 'line-color': p.coast, 'line-width': ['interpolate', ['linear'], ['zoom'], 4, 6, 9, 16], 'line-blur': ['interpolate', ['linear'], ['zoom'], 4, 5, 9, 14], 'line-opacity': 0.9 } },
			{ id: 'land', type: 'fill', source: 'land', paint: { 'fill-color': p.land } },
			{ id: 'land-edge', type: 'line', source: 'land', paint: { 'line-color': p.landEdge, 'line-width': 0.9 } },
			{ id: 'lakes', type: 'fill', source: 'lakes', paint: { 'fill-color': p.sea, 'fill-outline-color': p.landEdge } },
			{ id: 'rivers', type: 'line', source: 'rivers', layout: round,
				paint: { 'line-color': p.river, 'line-width': ['interpolate', ['linear'], ['zoom'], 4, 0.8, 8, 1.8] } },
			// Lớp trực tuyến (địa hình, sa mạc, sông suối) được chèn ngay dưới 'alt'.
			{ id: 'alt', type: 'line', source: 'alt', layout: { 'line-join': 'round' },
				paint: { 'line-color': p.route, 'line-width': 1.3, 'line-opacity': 0.6, 'line-dasharray': [4, 3] } },
			{ id: 'ahead', type: 'line', source: 'ahead', layout: round,
				paint: { 'line-color': p.route, 'line-width': 1.7, 'line-opacity': 0.7, 'line-dasharray': [0.1, 2.4] } },
			{ id: 'traveled-case', type: 'line', source: 'traveled', layout: round,
				paint: { 'line-color': p.paper, 'line-width': 4.4, 'line-opacity': 0.75 } },
			{ id: 'traveled', type: 'line', source: 'traveled', layout: round,
				paint: { 'line-color': p.route, 'line-width': 2 } },
			{ id: 'current-halo', type: 'line', source: 'current', layout: round,
				paint: { 'line-width': 6.4, 'line-opacity': 0.8, 'line-gradient': ['step', ['line-progress'], p.paper, 1, p.paper] } },
			{ id: 'current', type: 'line', source: 'current', layout: round,
				paint: { 'line-width': 3.4, 'line-gradient': ['step', ['line-progress'], p.route, 1, p.route] } },
			// Đã qua: chấm mực. Sắp tới: vòng rỗng. Nơi đang đến: vòng lớn hơn, chờ chấm lửa tới.
			{ id: 'places', type: 'circle', source: 'places', filter: ['!=', ['get', 'certainty'], 'region'],
				paint: {
					'circle-radius': ['match', ['get', 'state'], 'here', 5, 'past', 3.3, 3.1],
					'circle-color': ['match', ['get', 'state'], 'past', p.ink, p.paper],
					'circle-stroke-color': ['match', ['get', 'state'], 'past', p.paper, p.ink],
					'circle-stroke-width': ['match', ['get', 'state'], 'past', 1.2, 1.4],
					'circle-opacity': sure,
					'circle-stroke-opacity': sure
				} },
			// Tờ hải đồ: ĐANG ĐỌC = chấm đặc màu lửa, ĐANG XEM = vòng xanh (khớp chú giải và thước hồi).
			// Cùng một nơi: chấm lửa nằm trong vòng xanh. Bản đồ thường chỉ có một chấm lửa (vị trí hiện tại).
			{ id: 'reading-ring', type: 'circle', source: 'reading',
				paint: { 'circle-radius': 5.6, 'circle-color': p.fire, 'circle-stroke-color': p.paper, 'circle-stroke-width': 2.2 } },
			{ id: 'token-ring', type: 'circle', source: 'token',
				paint: chart
					? { 'circle-radius': 11, 'circle-opacity': 0, 'circle-stroke-color': p.route, 'circle-stroke-width': 3, 'circle-stroke-opacity': 1 }
					: { 'circle-radius': 10.5, 'circle-opacity': 0, 'circle-stroke-color': p.fire, 'circle-stroke-width': 1.2, 'circle-stroke-opacity': 0.65 } },
			{ id: 'token', type: 'circle', source: 'token',
				paint: chart
					? { 'circle-radius': 0, 'circle-opacity': 0, 'circle-stroke-width': 0 }
					: { 'circle-radius': 5.6, 'circle-color': p.fire, 'circle-stroke-color': p.paper, 'circle-stroke-width': 2.2 } }
		];
	}
	function repaint(p: MapPalette) {
		if (!map) return;
		for (const l of layersOf(p)) {
			if (!map.getLayer(l.id)) continue;
			for (const [k, v] of Object.entries(l.paint ?? {})) map.setPaintProperty(l.id, k as Parameters<MLMap['setPaintProperty']>[1], v);
		}
		paintOnline(map, online, p);
	}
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
				// Ghi nguồn tự thêm bên dưới để đặt ở góc trái, tránh ô xem nhỏ ở góc phải.
				attributionControl: false,
				dragRotate: false,
				pitchWithRotate: false,
				touchPitch: false,
				maxZoom: 10,
				minZoom: 3,
				locale: {
					'NavigationControl.ZoomIn': t('zoomIn'),
					'NavigationControl.ZoomOut': t('zoomOut'),
					'AttributionControl.ToggleAttribution': t('mapCredits')
				},
				style: {
					version: 8,
					sources: {
						land: { type: 'geojson', data: basemap.land },
						lakes: { type: 'geojson', data: basemap.lakes },
						rivers: { type: 'geojson', data: basemap.rivers },
						alt: { type: 'geojson', data: EMPTY },
						ahead: { type: 'geojson', data: EMPTY },
						traveled: { type: 'geojson', data: EMPTY },
						current: { type: 'geojson', data: EMPTY, lineMetrics: true },
						places: { type: 'geojson', data: EMPTY },
						reading: { type: 'geojson', data: EMPTY },
						token: { type: 'geojson', data: EMPTY }
					},
					layers: layersOf(untrack(() => pal))
				}
			});
			instance = m;
			m.addControl(new maplibregl.AttributionControl({ compact: true, customAttribution: 'Natural Earth' }), 'bottom-left');
			m.addControl(new maplibregl.ScaleControl({ maxWidth: 104, unit: 'metric' }), 'bottom-left');
			m.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-left');
			m.on('load', () => {
				if (cancelled) return;
				detach = attachOnline(m, online, () => untrack(() => pal));
				map = m;
				ready = true;
				syncCredits(true);
			});
			m.on('move', scheduleDeclutter);
			// Ghim là vùng bấm thật: bấm vào chấm (bán kính 22 px, đủ 44 px cho cảm ứng) cũng chọn nơi đó,
			// kể cả khi tên địa danh đã bị ẩn vì chồng chữ.
			if (onplace) {
				m.on('click', (e) => {
					const r = 22;
					const hits = m.queryRenderedFeatures([[e.point.x - r, e.point.y - r], [e.point.x + r, e.point.y + r]], { layers: ['places'] });
					let best: { id: string; d: number } | undefined;
					for (const f of hits) {
						const c = (f.geometry as GeoJSON.Point).coordinates as [number, number];
						const q = m.project(c);
						const d = (q.x - e.point.x) ** 2 + (q.y - e.point.y) ** 2;
						if (!best || d < best.d) best = { id: String(f.properties?.id), d };
					}
					if (best) onplace(best.id);
				});
				m.on('mousemove', (e) => {
					const r = 14;
					const over = m.queryRenderedFeatures([[e.point.x - r, e.point.y - r], [e.point.x + r, e.point.y + r]], { layers: ['places'] }).length > 0;
					m.getCanvas().style.cursor = over ? 'pointer' : '';
				});
			}
		})();
		// Khung đổi cỡ (ô nhỏ ↔ cả trang, xoay máy) → vẽ lại và đóng khung lại sự kiện khi đã ổn định.
		let settle = 0;
		const ro = new ResizeObserver(() => {
			map?.resize();
			clearTimeout(settle);
			settle = window.setTimeout(() => {
				syncCredits();
				framedPlace = undefined;
				frame();
			}, 180);
		});
		ro.observe(container);
		const unwatch = watchDark((d) => (dark = d));
		return () => {
			cancelled = true;
			unwatch();
			cancelAnimationFrame(declutterFrame);
			ro.disconnect();
			clearTimeout(settle);
			detach();
			instance?.remove();
		};
	});

	/**
	 * Ghi nguồn: khung rộng thì hiện nguyên dòng chữ nhỏ; khung hẹp (điện thoại, ô nhỏ) thì thu về dấu (i),
	 * chạm mới mở. MapLibre mặc định mở sẵn rồi mới thu khi kéo bản đồ, che mất một góc khung nhỏ.
	 */
	let creditsWide: boolean | undefined;
	function syncCredits(force = false) {
		const el = container?.querySelector('.maplibregl-ctrl-attrib');
		if (!el) return;
		const wide = !compact && container.clientWidth >= 640;
		if (!force && wide === creditsWide) return;
		creditsWide = wide;
		el.classList.toggle('maplibregl-compact-show', wide);
		el.toggleAttribute('open', wide);
	}
	$effect(() => {
		void compact;
		if (ready) untrack(() => syncCredits());
	});

	// Nhãn dùng DOM (ít đối tượng) để hiển thị tiếng Việt bằng font chữ của trang sách mà không cần glyph server.
	function buildLabels(ml: typeof import('maplibre-gl')) {
		for (const l of labels.values()) l.remove();
		labels.clear();
		for (const w of waters) w.marker.remove();
		waters = [];
		const names = new Set<string>();
		for (const p of visiblePlaces.values()) {
			const el = document.createElement('div');
			el.className = p.id === currentPlace?.id ? 'place-label active' : 'place-label';
			el.dataset.certainty = p.certainty;
			el.dataset.side = p.labelSide;
			el.textContent = p.name;
			el.title = p.note ?? '';
			if (onplace) {
				el.setAttribute('role', 'button');
				el.tabIndex = 0;
				el.setAttribute('aria-label', t('chartPinOpen', { t: p.name }));
				el.addEventListener('click', () => onplace(p.id));
				el.addEventListener('keydown', (e) => {
					if (e.key === 'Enter' || e.key === ' ') {
						e.preventDefault();
						e.stopPropagation();
						onplace(p.id);
					}
				});
			}
			names.add(p.name.toLowerCase());
			labels.set(p.id, new ml.Marker({ element: el, ...(p.labelSide === 'left' ? { anchor: 'right' as const, offset: [-9, 0] as [number, number] } : { anchor: 'left' as const, offset: [9, 0] as [number, number] }) }).setLngLat(p.coords).addTo(map!));
		}
		// Tên mặt nước quanh vùng của sách (nới mỗi phía một độ); bỏ tên đã có trong địa danh.
		const [[w0, s0], [e0, n0]] = bundle.meta.view.bounds;
		for (const w of WATERS) {
			if (w.at[0] < w0 - 1 || w.at[0] > e0 + 1 || w.at[1] < s0 - 1 || w.at[1] > n0 + 1) continue;
			const name = t(w.key);
			if (names.has(name.toLowerCase())) continue;
			const el = document.createElement('div');
			el.className = `place-label water ${w.kind}`;
			el.textContent = name;
			waters.push({ marker: new ml.Marker({ element: el, anchor: 'center' }).setLngLat(w.at).addTo(map!), min: w.min });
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
		const overlaps = (r: DOMRect) => kept.some((k) => r.left < k.right + 4 && r.right > k.left - 4 && r.top < k.bottom + 2 && r.bottom > k.top - 2);
		// Chữ bị mép khung cắt ngang thì bỏ hẳn (bản đồ in không có nửa cái tên); riêng nơi đang đọc đã được chừa chỗ.
		const box = container.getBoundingClientRect();
		const cut = (r: DOMRect) => r.left < box.left + 6 || r.right > box.right - 6 || r.top < box.top + 6 || r.bottom > box.bottom - 6;
		for (const [id, m] of order) {
			const el = m.getElement();
			el.classList.remove('flip');
			let r = el.getBoundingClientRect();
			// Tên nơi đang đọc sắp bị mép khung cắt: lật sang bên kia chấm để dấu "?" phỏng đoán vẫn hiện.
			if (id === currentPlace?.id && cut(r)) {
				el.classList.add('flip');
				r = el.getBoundingClientRect();
			}
			// Ô nhỏ: tên nơi đang đọc vẫn bị cắt sau khi lật thì ẩn (tên đầy đủ đã có ở cột bên cạnh).
			const hit = overlaps(r) || ((id !== currentPlace?.id || compact) && cut(r));
			el.classList.toggle('hidden', hit);
			if (!hit && r.width) kept.push(r);
		}
		// Tên mặt nước xếp sau cùng: nhường chỗ cho địa danh, và ẩn khi nhìn quá xa.
		const zoom = map?.getZoom() ?? 0;
		for (const w of waters) {
			const el = w.marker.getElement();
			const r = el.getBoundingClientRect();
			const hit = zoom < w.min || cut(r) || overlaps(r);
			el.classList.toggle('hidden', hit);
			if (!hit && r.width) kept.push(r);
		}
	}

	// Đổi giả thuyết → dựng lại nhãn và điểm.
	$effect(() => {
		if (!ready || !map || !active) return;
		void visiblePlaces;
		// Tên mặt nước theo ngôn ngữ giao diện.
		void t('mapRedSea');
		let cancelled = false;
		import('maplibre-gl').then((ml) => {
			if (!cancelled) buildLabels(ml);
		});
		return () => { cancelled = true; };
	});

	// Đổi sự kiện → cập nhật các đoạn đã đi, đoạn hiện tại, điểm, camera.
	$effect(() => {
		if (!ready || !map || !active) return;
		const past = bundle.events
			.slice(0, idx)
			.map((e) => routeOf(bundle, e, h))
			.filter((r) => r !== undefined);
		(map.getSource('traveled') as GeoJSONSource).setData({ type: 'FeatureCollection', features: past });
		const ahead = bundle.events
			.slice(idx + 1)
			.map((e) => routeOf(bundle, e, h))
			.filter((r) => r !== undefined);
		(map.getSource('ahead') as GeoJSONSource).setData({ type: 'FeatureCollection', features: ahead });
		(map.getSource('alt') as GeoJSONSource).setData({ type: 'FeatureCollection', features: altRoutes });
		(map.getSource('current') as GeoJSONSource).setData(currentRoute ? { type: 'FeatureCollection', features: [currentRoute] } : EMPTY);
		const visited = new Set(bundle.events.slice(0, idx).map((e) => placeOf(bundle, e, h)?.id));
		(map.getSource('places') as GeoJSONSource).setData({
			type: 'FeatureCollection',
			features: [...visiblePlaces.values()].map((p) => ({
				type: 'Feature',
				properties: { id: p.id, certainty: p.certainty, state: p.id === currentPlace?.id ? 'here' : visited.has(p.id) ? 'past' : 'next' },
				geometry: { type: 'Point', coordinates: p.coords }
			}))
		});
		for (const [id, m] of labels) m.getElement().classList.toggle('active', id === currentPlace?.id);
		scheduleDeclutter();
		untrack(frame);
	});

	// Nơi đang đọc (tờ hải đồ): luôn vẽ, kể cả khi trùng nơi đang xem.
	$effect(() => {
		if (!ready || !map || !active) return;
		const here = readingIndex !== undefined ? placeOf(bundle, bundle.events[readingIndex], h) : undefined;
		(map.getSource('reading') as GeoJSONSource).setData(here ? point(here.coords) : EMPTY);
	});

	// Bật/tắt địa hình 3D theo mức đồ họa; về góc nhìn thẳng khi tắt.
	$effect(() => {
		if (!ready || !map || !active) return;
		setTerrain(map, terrain, untrack(() => pal));
		untrack(frame);
	});

	// Đổi sáng/tối → tô lại mọi lớp (kể cả lớp trực tuyến). Đặt trước effect vẽ đoạn đường để nó đặt lại gradient.
	$effect(() => {
		if (!ready || !map) return;
		const p = pal;
		untrack(() => repaint(p));
	});

	let fitted = '';
	let framedPlace: string | undefined;
	function frame() {
		if (!map || !container || !active) return;
		const duration = prefersReducedMotion() ? 0 : 1400;
		const w = container.clientWidth;
		const h = container.clientHeight;
		if (!w || !h) return;
		if (overview) {
			const key = `${w}x${h}`;
			if (key === fitted) return;
			fitted = key;
			map.fitBounds(bundle.meta.view.bounds as LngLatBoundsLike, { padding: Math.min(48, w * 0.08), pitch: 0, bearing: 0, duration: 0 });
			return;
		}
		// Lề tỉ lệ theo khung để ô bản đồ nhỏ vẫn đóng khung được.
		const v = Math.min(70, h * 0.14);
		const s = Math.min(60, w * 0.12);
		const tilt = compact ? 0 : pitch;
		// Góc bị che: né theo chiều tốn ít diện tích hơn (khung ngang thì chừa bên phải, khung dọc thì chừa bên dưới).
		const clear = compact ? undefined : keepClear;
		const clearR = clear && clear.w / w <= clear.h / h ? clear.w : 0;
		const clearB = clear && !clearR ? clear.h : 0;
		// Chừa chỗ cho tên nơi đang đọc ở phía nó được đặt, để chữ không bị cắt ở mép khung nhỏ.
		const room = currentPlace ? Math.min(currentPlace.name.length * 8.8 + 34, w * (clearR ? 0.3 : 0.5)) : 0;
		const left = currentPlace?.labelSide === 'left';
		// Cùng một nơi, không có đoạn đường mới: giữ nguyên khung hình, bản đồ không nhảy.
		if (!currentRoute && currentPlace && currentPlace.id === framedPlace) return;
		framedPlace = currentPlace?.id;
		if (currentRoute) {
			const cs = currentRoute.geometry.coordinates;
			const lons = cs.map((c) => c[0]);
			const lats = cs.map((c) => c[1]);
			const cam = map.cameraForBounds([[Math.min(...lons), Math.min(...lats)], [Math.max(...lons), Math.max(...lats)]], {
				padding: { top: v, bottom: v + clearB, left: left ? Math.max(s, room) : s, right: (left ? s : Math.max(s, room)) + clearR },
				// Đoạn đường ngắn (vd băng qua biển Ga-li-lê) được phóng sâu hơn.
				maxZoom: 9
			});
			if (cam) map.easeTo({ ...cam, zoom: (cam.zoom ?? 6) - (tilt ? 0.4 : 0), pitch: tilt, bearing: 0, duration });
		} else if (currentPlace) {
			// Ô nhỏ: lệch tâm về phía ngược với chữ để cả chấm lẫn tên nằm gọn trong khung.
			const shift = compact ? (left ? 1 : -1) * Math.min(room / 2, w * 0.2) : 0;
			map.easeTo({ center: currentPlace.coords, zoom: compact ? 5.6 : 6.3, pitch: tilt, bearing: 0, offset: [shift - clearR / 2, -clearB / 2], duration });
		}
	}

	// Mỗi khung hình: chỉ cập nhật đầu đường đang vẽ và vị trí trụ lửa (rẻ, không tạo layer mới).
	$effect(() => {
		if (!ready || !map || !active) return;
		const t = journey.legT;
		const stop = Math.min(Math.max(t, 0.0001), 1);
		map.setPaintProperty('current', 'line-gradient', ['step', ['line-progress'], pal.route, stop, 'rgba(0,0,0,0)']);
		map.setPaintProperty('current-halo', 'line-gradient', ['step', ['line-progress'], pal.paper, stop, 'rgba(0,0,0,0)']);

		let pos: [number, number] | undefined;
		if (currentRoute && t < 1) pos = along(currentRoute, routeKm * t).geometry.coordinates as [number, number];
		else if (currentRoute) pos = currentRoute.geometry.coordinates.at(-1) as [number, number];
		else pos = currentPlace?.coords;
		(map.getSource('token') as GeoJSONSource).setData(pos ? point(pos) : EMPTY);
	});
</script>

<div
	class="map"
	class:compact
	class:ready
	role="region"
	aria-label={t('journeyMap')}
	style:--map-sea={pal.sea}
	style:--map-ink={pal.label}
	style:--map-ink-soft={pal.labelSoft}
	style:--map-water={pal.labelWater}
	style:--map-halo={pal.halo}
	style:--clear-w="{compact ? 0 : (keepClear?.w ?? 0)}px"
>
	<div class="gl" bind:this={container}></div>
	{#if !compact}
		<!-- Mũi tên chỉ hướng bắc: bản đồ không xoay nên chỉ là hình in cố định. -->
		<svg class="north" viewBox="0 0 28 56" aria-hidden="true">
			<path class="halo" d="M14 20v34M14 17l-5 11.5 5-3.2 5 3.2z" />
			<path class="shaft" d="M14 20v34" />
			<path class="head" d="M14 17l-5 11.5 5-3.2 5 3.2z" />
			<text x="14" y="12" text-anchor="middle">{t('mapNorth')}</text>
		</svg>
	{/if}
</div>

<style>
	.map {
		position: absolute;
		inset: 0;
		container-type: size;
		background: var(--map-sea);
		transition: background-color 0.3s var(--ease);
	}
	.gl {
		position: absolute;
		inset: 0;
		opacity: 0;
		transition: opacity 0.4s var(--ease);
	}
	.ready .gl {
		opacity: 1;
	}
	/* Đường viền kép quanh tấm bản đồ, như khung của một trang bản đồ in. */
	.map:not(.compact)::after {
		content: '';
		position: absolute;
		inset: 8px;
		z-index: 3;
		border: 1px solid color-mix(in srgb, var(--map-ink) 62%, transparent);
		outline: 1px solid color-mix(in srgb, var(--map-ink) 30%, transparent);
		outline-offset: 2px;
		pointer-events: none;
	}
	.north {
		position: absolute;
		top: 24px;
		right: 26px;
		z-index: 2;
		width: 28px;
		height: 56px;
		pointer-events: none;
	}
	.north .halo {
		fill: none;
		stroke: var(--map-halo);
		stroke-width: 4;
		stroke-linejoin: round;
		opacity: 0.85;
	}
	.north .shaft {
		fill: none;
		stroke: var(--map-ink);
		stroke-width: 1;
	}
	.north .head {
		fill: var(--map-ink);
	}
	.north text {
		font: 600 12px/1 var(--font-serif);
		fill: var(--map-ink);
		stroke: var(--map-halo);
		stroke-width: 3.5px;
		paint-order: stroke fill;
	}

	/* ---- Chữ trên bản đồ: địa danh chữ hoa nhỏ, vùng đất và mặt nước chữ nghiêng thưa, có quầng màu giấy ---- */
	.map :global(.place-label) {
		--h: var(--map-halo);
		font: 600 0.8125rem/1.3 var(--font-serif);
		font-variant-caps: small-caps;
		letter-spacing: 0.045em;
		color: var(--map-ink);
		text-shadow:
			1px 0 0 var(--h),
			-1px 0 0 var(--h),
			0 1px 0 var(--h),
			0 -1px 0 var(--h),
			0 0 2px var(--h),
			0 0 3px var(--h),
			0 0 5px var(--h);
		white-space: nowrap;
		pointer-events: auto;
		cursor: default;
	}
	.map :global(.place-label.flip) {
		translate: calc(-100% - 18px) 0;
	}
	.map :global(.place-label.flip[data-side='left']) {
		translate: calc(100% + 18px) 0;
	}
	.map :global(.place-label[role='button']) {
		cursor: pointer;
	}
	.map :global(.place-label[role='button']:focus-visible) {
		outline: 2px solid var(--map-ink);
		outline-offset: 2px;
	}
	/* Vị trí phỏng đoán: dấu hỏi sau tên, theo lệ của bản đồ lịch sử. */
	.map :global(.place-label[data-certainty='low'])::after {
		content: '\2009?';
		font-variant-caps: normal;
		color: var(--map-ink-soft);
	}
	.map :global(.place-label[data-certainty='region']) {
		font-weight: 500;
		font-style: italic;
		font-variant-caps: normal;
		font-size: 0.875rem;
		letter-spacing: 0.16em;
		color: var(--map-ink-soft);
	}
	.map :global(.place-label.water) {
		font-weight: 400;
		font-style: italic;
		font-variant-caps: normal;
		font-size: 0.8125rem;
		letter-spacing: 0.1em;
		color: var(--map-water);
		text-shadow: none;
		pointer-events: none;
	}
	.map :global(.place-label.water.sea) {
		font-size: 1rem;
		letter-spacing: 0.3em;
	}
	.map :global(.place-label.hidden) {
		visibility: hidden;
	}
	.map :global(.place-label.active) {
		font-weight: 700;
		font-size: 0.9375rem;
		color: var(--map-ink);
		z-index: 2;
	}

	/* ---- Ô nhỏ bên lề: chỉ tên nơi đang đọc và tên biển, không nút bấm ---- */
	.map.compact :global(.place-label:not(.active):not(.sea)),
	.map.compact :global(.maplibregl-ctrl-top-left),
	.map.compact :global(.maplibregl-ctrl-scale),
	.map.compact :global(.maplibregl-ctrl-attrib-inner) {
		display: none;
	}
	.map.compact :global(.place-label.water.sea) {
		font-size: 0.75rem;
		letter-spacing: 0.22em;
	}
	.map.compact :global(.place-label.active) {
		font-size: 0.8125rem;
	}

	/* ---- Điều khiển của MapLibre, vẽ lại theo giấy mực ---- */
	.map :global(.maplibregl-ctrl-top-left) {
		top: 18px;
		left: 18px;
	}
	.map :global(.maplibregl-ctrl-bottom-left) {
		left: 18px;
		bottom: 16px;
		right: calc(18px + var(--clear-w, 0px));
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 8px;
	}
	.map :global(.maplibregl-ctrl-top-left .maplibregl-ctrl),
	.map :global(.maplibregl-ctrl-bottom-left .maplibregl-ctrl) {
		margin: 0;
		float: none;
	}
	.map :global(.maplibregl-ctrl-group) {
		border: 1px solid var(--border-strong);
		border-radius: 3px;
		background: var(--surface);
		box-shadow: none;
		overflow: hidden;
	}
	.map :global(.maplibregl-ctrl-group button) {
		position: relative;
		display: block;
		width: 36px;
		height: 36px;
		border-radius: 0;
		background: transparent;
		color: var(--text);
		transition:
			background-color 0.15s var(--ease),
			color 0.15s var(--ease);
	}
	.map :global(.maplibregl-ctrl-group button + button) {
		border-top: 1px solid var(--border);
	}
	.map :global(.maplibregl-ctrl-group button:not(:disabled):hover) {
		background: var(--text);
		color: var(--surface);
	}
	.map :global(.maplibregl-ctrl-group button:disabled) {
		color: var(--text-3);
		opacity: 0.5;
		cursor: default;
	}
	.map :global(.maplibregl-ctrl-group button:focus-visible) {
		outline: 2px solid var(--text);
		outline-offset: -3px;
		box-shadow: none;
	}
	/* Dấu cộng, trừ vẽ bằng nét mảnh theo màu chữ (biểu tượng gốc là ảnh đen, không đổi theo giao diện). */
	.map :global(.maplibregl-ctrl-group button .maplibregl-ctrl-icon) {
		background-image:
			linear-gradient(currentColor, currentColor), linear-gradient(currentColor, currentColor);
		background-repeat: no-repeat;
		background-position: center;
		background-size:
			13px 1.5px,
			1.5px 13px;
		opacity: 1;
	}
	.map :global(.maplibregl-ctrl-group button.maplibregl-ctrl-zoom-out .maplibregl-ctrl-icon) {
		background-size:
			13px 1.5px,
			0 0;
	}
	@media (pointer: coarse) {
		.map :global(.maplibregl-ctrl-group button) {
			width: 44px;
			height: 44px;
		}
	}

	/* Thước tỉ lệ: một nét kẻ có hai vạch đầu, chữ số nhỏ phía trên. */
	.map :global(.maplibregl-ctrl-scale) {
		height: auto;
		padding: 0 5px 3px;
		border: 1px solid var(--map-ink);
		border-top: 0;
		border-radius: 0;
		background: none;
		color: var(--map-ink);
		font: 600 0.625rem/1.3 var(--font-ui);
		letter-spacing: 0.08em;
		text-shadow:
			0 0 2px var(--map-halo),
			0 0 2px var(--map-halo),
			0 0 4px var(--map-halo);
	}

	/* Ghi nguồn: một dòng chữ nhỏ dưới bản đồ; khung hẹp thì thu về dấu (i). */
	.map :global(.maplibregl-ctrl-attrib),
	.map :global(.maplibregl-ctrl-attrib.maplibregl-compact),
	.map :global(.maplibregl-ctrl-bottom-left > .maplibregl-ctrl-attrib.maplibregl-compact-show) {
		position: relative;
		min-height: 0;
		margin: 0;
		padding: 0;
		border-radius: 2px;
		background: none;
		color: var(--map-ink-soft);
		font: 400 0.6875rem/1.45 var(--font-ui);
	}
	.map :global(.maplibregl-ctrl-attrib a) {
		color: inherit;
		text-decoration: underline;
		text-decoration-color: color-mix(in srgb, currentColor 45%, transparent);
		text-underline-offset: 2px;
	}
	.map :global(.maplibregl-ctrl-attrib a:hover) {
		color: var(--map-ink);
	}
	.map :global(.maplibregl-ctrl-attrib.maplibregl-compact-show .maplibregl-ctrl-attrib-inner) {
		padding: 2px 7px;
		border-radius: 2px;
		background: color-mix(in srgb, var(--map-halo) 86%, transparent);
	}
	.map :global(.maplibregl-ctrl-attrib .maplibregl-ctrl-attrib-button) {
		position: relative;
		inset: auto;
		display: grid;
		place-items: center;
		width: 26px;
		height: 26px;
		border: 1px solid var(--border-strong);
		border-radius: 50%;
		background: var(--surface);
		color: var(--text-2);
		list-style: none;
		cursor: pointer;
	}
	.map :global(.maplibregl-ctrl-attrib .maplibregl-ctrl-attrib-button::-webkit-details-marker) {
		display: none;
	}
	.map :global(.maplibregl-ctrl-attrib .maplibregl-ctrl-attrib-button::before) {
		content: 'i';
		font: italic 600 0.875rem/1 var(--font-serif);
	}
	/* Vùng chạm đủ 44px quanh dấu (i) nhỏ. */
	.map :global(.maplibregl-ctrl-attrib .maplibregl-ctrl-attrib-button::after) {
		content: '';
		position: absolute;
		inset: -9px;
	}
	.map :global(.maplibregl-ctrl-attrib .maplibregl-ctrl-attrib-button:hover) {
		border-color: var(--text);
		color: var(--text);
	}
	.map :global(.maplibregl-ctrl-attrib .maplibregl-ctrl-attrib-button:focus-visible) {
		outline: 2px solid var(--text);
		outline-offset: 2px;
	}
	.map :global(.maplibregl-ctrl-attrib.maplibregl-compact-show .maplibregl-ctrl-attrib-button) {
		background: var(--text);
		border-color: var(--text);
		color: var(--surface);
	}
	/* Khung hẹp: dòng ghi nguồn mở ra thành một mảnh giấy nhỏ cạnh dấu (i). */
	@container (max-width: 639px) {
		.map :global(.maplibregl-ctrl-attrib) {
			display: flex;
			align-items: flex-end;
			gap: 8px;
		}
		.map :global(.maplibregl-ctrl-attrib.maplibregl-compact-show .maplibregl-ctrl-attrib-inner) {
			padding: 5px 9px;
			border: 1px solid var(--border-strong);
			background: var(--surface);
		}
	}
	/* Khung rộng: dòng chữ luôn hiện, không cần nút. */
	@container (min-width: 640px) {
		.map:not(.compact) :global(.maplibregl-ctrl-attrib .maplibregl-ctrl-attrib-button) {
			display: none;
		}
	}
	/* Ô nhỏ: dòng ghi nguồn đã ẩn nên nút (i) không mở được gì; bỏ hẳn (nguồn vẫn hiện ở bản đồ lớn). */
	.map.compact :global(.maplibregl-ctrl-attrib) {
		display: none;
	}
	@media (prefers-reduced-motion: reduce) {
		.map,
		.gl {
			transition: none;
		}
	}
</style>
