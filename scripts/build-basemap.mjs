// Tạo bản đồ nền offline từ Natural Earth (public domain), cắt theo vùng Kinh Thánh.
// Chạy: npm run build:basemap  → static/basemap/*.geojson
// Sau này có thể thay bằng PMTiles (vector tiles) khi cần độ chi tiết cao hơn.
import fs from 'node:fs/promises';
import bboxClip from '@turf/bbox-clip';

const BBOX = [24, 22, 42, 38.5]; // lon/lat: Ai Cập → Lưỡng Hà → Tiểu Á (đủ cho Ngũ Thư + Tin Mừng)
const BASE = 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson';
const LAYERS = {
  land: 'ne_10m_land.geojson',
  lakes: 'ne_10m_lakes.geojson',
  rivers: 'ne_10m_rivers_lake_centerlines.geojson'
};

const round = (c) => (typeof c[0] === 'number' ? c.map((n) => Math.round(n * 1000) / 1000) : c.map(round));

// bboxClip giữ lại các đa giác/vòng rỗng nằm ngoài khung; MapLibre bỏ qua cả đối tượng nếu gặp chúng.
const cleanRing = (r) => r.length >= 4;
const cleanPolygon = (rings) => (rings.length && cleanRing(rings[0]) ? [rings[0], ...rings.slice(1).filter(cleanRing)] : null);
function clean(g) {
  switch (g.type) {
    case 'Polygon': {
      const p = cleanPolygon(g.coordinates);
      return p && { type: 'Polygon', coordinates: p };
    }
    case 'MultiPolygon': {
      const ps = g.coordinates.map(cleanPolygon).filter(Boolean);
      return ps.length ? { type: 'MultiPolygon', coordinates: ps } : null;
    }
    case 'LineString':
      return g.coordinates.length >= 2 ? g : null;
    case 'MultiLineString': {
      const ls = g.coordinates.filter((l) => l.length >= 2);
      return ls.length ? { type: 'MultiLineString', coordinates: ls } : null;
    }
    default:
      return g;
  }
}

for (const [name, file] of Object.entries(LAYERS)) {
  console.log('Tải', file);
  const res = await fetch(`${BASE}/${file}`);
  if (!res.ok) throw new Error(`${file}: HTTP ${res.status}`);
  const fc = await res.json();
  const features = [];
  for (const f of fc.features) {
    if (!f.geometry) continue;
    const raw = bboxClip(f, BBOX).geometry;
    const g = clean({ type: raw.type, coordinates: round(raw.coordinates) });
    if (!g) continue;
    features.push({ type: 'Feature', properties: { name: f.properties?.name ?? null }, geometry: g });
  }
  await fs.writeFile(`static/basemap/${name}.geojson`, JSON.stringify({ type: 'FeatureCollection', features }));
  console.log(`  → ${name}: ${features.length} đối tượng`);
}
