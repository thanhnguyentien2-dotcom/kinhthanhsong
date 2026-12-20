"""Stylized SVG maps from the app's real basemap + route + place data.

  build_map.py <repo> <out.svg> <light|dark> book  <Book> <cur>         one book's journey, stops, walked/ahead
  build_map.py <repo> <out.svg> <light|dark> world <Book:cur,...>        all journeys on the Bible lands
Writes <out>.json with pixel positions of places so HTML labels can be placed over the image.
"""
import json, math, os, sys
repo, out, theme, mode, arg = sys.argv[1:6]
T = {
 'light': dict(sea='#D4E1E6', land='#EAE1CE', ink='#1F1B16', river='#9DBAC2', tek='#23526B', fire='#D9822B', halo='#FAF6EE', hatch='#9DB4BB'),
 'dark': dict(sea='#16232B', land='#2A251F', ink='#EFE8DC', river='#3C5862', tek='#86BACD', fire='#E89B42', halo='#1A1714', hatch='#2C414B'),
}[theme]
BOUNDS = {'Exod': (30.2, 36.4, 27.25, 31.75), 'world': (29.4, 41.9, 27.3, 37.7), 'Ruth': (34.6, 36.3, 30.9, 32.2), 'Matt': (34.2, 36.4, 30.9, 33.4)}
places = {p['id']: p for p in json.load(open(f'{repo}/content/places.json'))['places']}

def load(book):
    ev = json.load(open(f'{repo}/content/books/{book}/events.json'))['events']
    meta = json.load(open(f'{repo}/content/books/{book}/book.json'))
    hyp = next((h['id'] for h in meta.get('hypotheses', []) if h.get('default')), None) or (meta.get('hypotheses') or [{'id': '*'}])[0]['id']
    rp = f'{repo}/content/books/{book}/routes.geojson'
    routes = json.load(open(rp))['features'] if os.path.exists(rp) else []
    return ev, hyp, routes

def place_of(e, hyp):
    return e['places'].get(hyp) or e['places'].get('*') or next(iter(e['places'].values()))

LON0, LON1, LAT0, LAT1 = BOUNDS['world' if mode == 'world' else arg]
W = 1200 if mode == 'book' else 1400
k = math.cos(math.radians((LAT0 + LAT1) / 2)); sx = W / ((LON1 - LON0) * k); H = round((LAT1 - LAT0) * sx)
def P(lon, lat): return ((lon - LON0) * k * sx, (LAT1 - lat) * sx)
def in_box(ring, pad=2):
    xs = [p[0] for p in ring]; ys = [p[1] for p in ring]
    return not (max(xs) < LON0 - pad or min(xs) > LON1 + pad or max(ys) < LAT0 - pad or min(ys) > LAT1 + pad)
def ring_path(ring): return 'M' + 'L'.join(f'{P(x,y)[0]:.1f},{P(x,y)[1]:.1f}' for x, y in ring) + 'Z'
def polys(fc):
    d = []
    for f in fc['features']:
        g = f['geometry']; ps = g['coordinates'] if g['type'] == 'MultiPolygon' else [g['coordinates']]
        for poly in ps:
            if in_box(poly[0]): d.append(' '.join(ring_path(r) for r in poly))
    return ' '.join(d)
def lines(fc):
    d = []
    for f in fc['features']:
        g = f['geometry']; ls = g['coordinates'] if g['type'] == 'MultiLineString' else [g['coordinates']]
        for l in ls:
            if in_box(l, .5): d.append('M' + 'L'.join(f'{P(x,y)[0]:.1f},{P(x,y)[1]:.1f}' for x, y in l))
    return ' '.join(d)
def smooth(coords):
    pts = [P(x, y) for x, y in coords]
    if len(pts) < 3: return 'M' + 'L'.join(f'{x:.1f},{y:.1f}' for x, y in pts)
    d = f'M{pts[0][0]:.1f},{pts[0][1]:.1f}'
    for i in range(1, len(pts) - 1):
        mx, my = (pts[i][0] + pts[i+1][0]) / 2, (pts[i][1] + pts[i+1][1]) / 2
        d += f'Q{pts[i][0]:.1f},{pts[i][1]:.1f} {mx:.1f},{my:.1f}'
    return d + f'L{pts[-1][0]:.1f},{pts[-1][1]:.1f}'

land = polys(json.load(open(f'{repo}/static/basemap/land.geojson')))
lakes = polys(json.load(open(f'{repo}/static/basemap/lakes.geojson')))
rivers = lines(json.load(open(f'{repo}/static/basemap/rivers.geojson')))
wob = 5 if mode == 'book' else 3
s = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}">',
     f'<defs><pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(-24)"><line x1="0" y1="3" x2="6" y2="3" stroke="{T["hatch"]}" stroke-width="0.6" opacity="0.55"/></pattern>'
     f'<filter id="wob" x="-2%" y="-2%" width="104%" height="104%"><feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves="2" seed="7" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="{wob}"/></filter></defs>',
     f'<rect width="{W}" height="{H}" fill="{T["sea"]}"/><rect width="{W}" height="{H}" fill="url(#hatch)"/>',
     f'<g filter="url(#wob)"><path d="{land}" fill="{T["land"]}" stroke="{T["ink"]}" stroke-opacity="0.5" stroke-width="1.5" stroke-linejoin="round" fill-rule="evenodd"/>',
     f'<path d="{lakes}" fill="{T["sea"]}" stroke="{T["ink"]}" stroke-opacity="0.35" stroke-width="1"/>',
     f'<path d="{rivers}" fill="none" stroke="{T["river"]}" stroke-width="{2.2 if mode == "book" else 1.6}" stroke-linecap="round"/></g>']
info = {'w': W, 'h': H, 'pts': {}}

if mode == 'book':
    book = arg; cur = int(sys.argv[6]); ev, hyp, routes = load(book)
    idx = {e['id']: i + 1 for i, e in enumerate(ev)}
    for f in routes:
        p = f['properties']; i = idx.get(p['event'], 0); d = smooth(f['geometry']['coordinates'])
        side = book == 'Exod' and i in (3, 5, 6)
        if p['hypothesis'] not in ('*', hyp):
            s.append(f'<path d="{d}" fill="none" stroke="{T["tek"]}" stroke-width="2" stroke-dasharray="2 9" stroke-linecap="round" opacity="0.5"/>')
        elif side:
            s.append(f'<path d="{d}" fill="none" stroke="{T["tek"]}" stroke-width="1.6" stroke-dasharray="7 6" stroke-linecap="round" opacity="0.4"/>')
        elif i <= cur:
            s.append(f'<path d="{d}" fill="none" stroke="{T["tek"]}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>')
        else:
            s.append(f'<path d="{d}" fill="none" stroke="{T["tek"]}" stroke-width="3" stroke-dasharray="1 10" stroke-linecap="round" opacity="0.85"/>')
    seen = {}
    for i, e in enumerate(ev, 1): seen.setdefault(place_of(e, hyp), []).append(i)
    for pid, nums in seen.items():
        x, y = P(*places[pid]['coords']); info['pts'][pid] = dict(x=round(x, 1), y=round(y, 1), nums=nums, name=places[pid]['name'], certainty=places[pid].get('certainty'))
else:
    for spec in arg.split(','):
        book, cur = spec.split(':'); cur = int(cur); ev, hyp, routes = load(book)
        seq = []
        for e in ev:
            pid = place_of(e, hyp)
            if not seq or seq[-1] != pid: seq.append(pid)
        if book == 'Gen':
            g = [(41.9, 34.6), (39.03, 36.86), (37.2, 36.2), (36.2, 33.6), (35.27, 32.21), (35.105, 31.535), (34.61, 31.39), (32.6, 31.0), (31.7, 30.75)]
            s.append(f'<path d="{smooth(g)}" fill="none" stroke="{T["tek"]}" stroke-width="2.6" stroke-dasharray="2 8" stroke-linecap="round" opacity="0.9"/>')
        elif routes:
            idx = {e['id']: i + 1 for i, e in enumerate(ev)}
            for f in routes:
                p = f['properties']
                if book == 'Exod' and idx.get(p['event']) in (3, 5, 6): continue
                if p['hypothesis'] in ('*', hyp):
                    s.append(f'<path d="{smooth(f["geometry"]["coordinates"])}" fill="none" stroke="{T["tek"]}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>')
        elif len(seq) > 1:
            s.append(f'<path d="{smooth([places[p]["coords"] for p in seq])}" fill="none" stroke="{T["tek"]}" stroke-width="2.4" stroke-dasharray="2 8" stroke-linecap="round" opacity="0.9"/>')
        a = places[seq[0]]; b = places[seq[-1]]; c = places[place_of(ev[max(cur, 1) - 1], hyp)]
        info['pts'][book] = dict(start=[round(v, 1) for v in P(*a['coords'])], end=[round(v, 1) for v in P(*b['coords'])], cur=[round(v, 1) for v in P(*c['coords'])],
                                 startName=a['name'], endName=b['name'], curName=c['name'], stops=len(seq))
s.append('</svg>')
open(out, 'w').write('\n'.join(s))
json.dump(info, open(out.replace('.svg', '.json'), 'w'), ensure_ascii=False, indent=1)
print(out, W, H, os.path.getsize(out))
