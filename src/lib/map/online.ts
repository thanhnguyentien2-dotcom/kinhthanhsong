import type { Map as MLMap, LayerSpecification, SourceSpecification } from 'maplibre-gl';
import type { MapPalette } from '#lib/app/theme.ts';

/**
 * Lớp bản đồ trực tuyến, phủ lên bản đồ nền offline (Natural Earth).
 *
 * Bản nền offline luôn được vẽ trước; khi có mạng thì thêm địa hình, bờ biển, sông suối và
 * sa mạc chi tiết. Mất mạng hoặc tile lỗi thì chỗ thiếu tự lộ ra bản nền bên dưới.
 * Chỉ lấy các lớp tự nhiên, bỏ đường sá, biên giới, tên hiện đại và kênh đào (Su-ê) để không lẫn
 * với thời Kinh Thánh.
 */
export type OnlineMap = {
	/** TileJSON vector theo lược đồ OpenMapTiles. */
	vector?: string;
	/** Tile độ cao dạng ảnh PNG, mã hóa terrarium. */
	dem?: string;
};

const env = import.meta.env;

/** Mặc định: OpenFreeMap và AWS Terrain Tiles, miễn phí và không cần khóa API. */
export const ONLINE_MAP: OnlineMap | null =
	env.VITE_MAP_ONLINE === '0'
		? null
		: {
				vector: env.VITE_MAP_VECTOR_URL || 'https://tiles.openfreemap.org/planet',
				dem: env.VITE_MAP_DEM_URL || 'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'
			};

/** Lớp trực tuyến chèn ngay dưới lớp đường đi đầu tiên của bản đồ. */
const BEFORE = 'alt';
/** Lớp offline bị thay bằng bản chi tiết hơn khi có mạng. */
const REPLACED = ['land-edge', 'rivers'];

function sources(cfg: OnlineMap): Record<string, SourceSpecification> {
	const out: Record<string, SourceSpecification> = {};
	if (cfg.vector) out['ol-vector'] = { type: 'vector', url: cfg.vector };
	if (cfg.dem)
		out['ol-dem'] = {
			type: 'raster-dem',
			tiles: [cfg.dem],
			encoding: 'terrarium',
			tileSize: 256,
			maxzoom: 12,
			attribution: 'Mapzen, AWS Terrain Tiles'
		};
	return out;
}

function layers(cfg: OnlineMap, MAP: MapPalette): LayerSpecification[] {
	const out: LayerSpecification[] = [];
	if (cfg.vector)
		out.push({
			id: 'ol-landcover',
			type: 'fill',
			source: 'ol-vector',
			'source-layer': 'landcover',
			filter: ['in', ['get', 'class'], ['literal', ['sand', 'rock', 'grass', 'wetland', 'farmland', 'wood']]],
			paint: {
				'fill-color': ['match', ['get', 'class'], 'sand', MAP.sand, 'rock', MAP.rock, MAP.green],
				'fill-opacity': ['match', ['get', 'class'], 'sand', 0.6, 'rock', 0.45, 0.5],
				'fill-antialias': false
			}
		});
	if (cfg.dem)
		out.push({
			id: 'ol-hillshade',
			type: 'hillshade',
			source: 'ol-dem',
			paint: {
				'hillshade-exaggeration': 0.38,
				'hillshade-shadow-color': MAP.shade,
				'hillshade-highlight-color': MAP.light,
				'hillshade-accent-color': MAP.shade
			}
		});
	if (cfg.vector)
		out.push(
			{
				id: 'ol-water',
				type: 'fill',
				source: 'ol-vector',
				'source-layer': 'water',
				paint: { 'fill-color': MAP.sea, 'fill-antialias': true, 'fill-outline-color': MAP.landEdge }
			},
			{
				id: 'ol-waterway',
				type: 'line',
				source: 'ol-vector',
				'source-layer': 'waterway',
				// Suối và wadi chỉ hiện khi phóng to; bỏ kênh đào.
				filter: ['any', ['==', ['get', 'class'], 'river'], ['all', ['==', ['get', 'class'], 'stream'], ['>=', ['zoom'], 8]]],
				layout: { 'line-cap': 'round', 'line-join': 'round' },
				paint: {
					'line-color': MAP.river,
					'line-width': ['interpolate', ['linear'], ['zoom'], 4, 0.7, 8, 1.6, 10, 2.4],
					'line-opacity': ['match', ['get', 'intermittent'], 1, 0.5, 1]
				}
			}
		);
	return out;
}

/** Tô lại lớp trực tuyến theo bảng màu mới (đổi giao diện sáng/tối); bỏ qua lớp chưa gắn. */
export function paintOnline(map: MLMap, cfg: OnlineMap | null, palette: MapPalette) {
	if (!cfg) return;
	for (const l of layers(cfg, palette)) {
		if (!map.getLayer(l.id)) continue;
		for (const [k, v] of Object.entries(l.paint ?? {})) map.setPaintProperty(l.id, k as Parameters<MLMap['setPaintProperty']>[1], v);
	}
	if (map.getTerrain()) map.setSky(sky(palette));
}

/**
 * Gắn lớp trực tuyến vào bản đồ; trả về hàm gỡ ra (khi mất mạng). Theo dõi online/offline.
 * `palette` là hàm để lớp gắn lại sau (có mạng trở lại) luôn lấy bảng màu đang dùng.
 */
export function attachOnline(map: MLMap, cfg: OnlineMap | null, palette: () => MapPalette): () => void {
	if (!cfg || typeof window === 'undefined') return () => {};
	const srcs = sources(cfg);
	const ids = layers(cfg, palette()).map((l) => l.id);
	let on = false;

	const add = () => {
		if (on || !navigator.onLine) return;
		on = true;
		for (const [id, s] of Object.entries(srcs)) if (!map.getSource(id)) map.addSource(id, s);
		for (const l of layers(cfg, palette())) if (!map.getLayer(l.id)) map.addLayer(l, BEFORE);
		for (const id of REPLACED) map.setLayoutProperty(id, 'visibility', 'none');
	};
	const remove = () => {
		if (!on) return;
		on = false;
		setTerrain(map, false);
		for (const id of ids) if (map.getLayer(id)) map.removeLayer(id);
		for (const id of Object.keys(srcs)) if (map.getSource(id)) map.removeSource(id);
		for (const id of REPLACED) map.setLayoutProperty(id, 'visibility', 'visible');
	};

	// Máy chủ tile không với tới được (bị chặn, mạng nội bộ…) dù trình duyệt báo đang online:
	// nếu chưa tải được tile nào thì gỡ ra để hiện lại sông và bờ biển offline.
	let gotTile = false;
	const isOnline = (id?: string) => !!id && id in srcs;
	const data = map.on('data', (e) => {
		if (e.dataType === 'source' && 'tile' in e && e.tile && isOnline((e as { sourceId?: string }).sourceId)) gotTile = true;
	});
	const error = map.on('error', (e) => {
		if (isOnline((e as { sourceId?: string }).sourceId) && !gotTile) remove();
	});

	add();
	window.addEventListener('online', add);
	window.addEventListener('offline', remove);
	return () => {
		data.unsubscribe();
		error.unsubscribe();
		window.removeEventListener('online', add);
		window.removeEventListener('offline', remove);
	};
}

const sky = (MAP: MapPalette) => ({
	'sky-color': MAP.sky,
	'horizon-color': MAP.horizon,
	'fog-color': MAP.horizon,
	'sky-horizon-blend': 0.6,
	'horizon-fog-blend': 0.7,
	'fog-ground-blend': 0.4,
	'atmosphere-blend': 0.6
});

/**
 * Địa hình 3D từ cùng nguồn độ cao (cần lớp trực tuyến đã gắn). Dùng nguồn riêng cho terrain
 * như MapLibre khuyến nghị, để hillshade và lưới 3D không tranh nhau bộ đệm tile.
 */
export function setTerrain(map: MLMap, on: boolean, palette?: MapPalette) {
	const dem = map.getSource('ol-dem') as { tiles?: string[] } | undefined;
	if (on && dem?.tiles) {
		if (!map.getSource('ol-terrain'))
			map.addSource('ol-terrain', { type: 'raster-dem', tiles: dem.tiles, encoding: 'terrarium', tileSize: 256, maxzoom: 12 });
		map.setTerrain({ source: 'ol-terrain', exaggeration: 1.8 });
		if (palette) map.setSky(sky(palette));
	} else {
		if (map.getTerrain()) map.setTerrain(null);
		if (map.getSource('ol-terrain')) map.removeSource('ol-terrain');
	}
}
