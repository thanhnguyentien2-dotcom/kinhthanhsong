"""Build canvas artboards from fragments.

src/_base.css          shared tokens + classes (inlined into every artboard's <helmet>)
src/<Name>.html        line 1: <!--{json meta}-->, then the markup that goes inside the root frame
project/<Name>.dc.html generated;  project/canvas.json generated from LAYOUT below

meta: title, w, h, themes (default ["light"]), page, lang
"""
import json, os, re, sys, datetime

_UP = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ROOT = _UP + '/canvas' if os.path.isdir(_UP + '/canvas/src') else _UP
SRC, OUT = ROOT + '/src', ROOT + '/project'
BLOBS = {}
for line in open(os.path.dirname(os.path.abspath(__file__)) + '/assets.txt'):
    p = line.split()
    if len(p) >= 2: BLOBS[p[0]] = p[1]

ICONS = {
 'search': '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
 'chev-l': '<path d="M14.5 5.5L8 12l6.5 6.5"/>', 'chev-r': '<path d="M9.5 5.5L16 12l-6.5 6.5"/>', 'chev-d': '<path d="M5.5 9.5L12 16l6.5-6.5"/>',
 'arrow-r': '<path d="M4 12h15M13.5 6.5L19 12l-5.5 5.5"/>', 'arrow-l': '<path d="M20 12H5M10.5 6.5L5 12l5.5 5.5"/>',
 'map': '<path d="M9 4.5L3.5 6.5v13L9 17.5l6 2 5.5-2v-13L15 6.5l-6-2z"/><path d="M9 4.5v13M15 6.5v13"/>',
 'more': '<circle cx="5" cy="12" r="1.2" fill="currentColor"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/><circle cx="19" cy="12" r="1.2" fill="currentColor"/>',
 'close': '<path d="M6 6l12 12M18 6L6 18"/>', 'play': '<path d="M8 5.5v13l10.5-6.5L8 5.5z" fill="currentColor"/>', 'pause': '<path d="M8 5.5v13M16 5.5v13" stroke-width="2.6"/>',
 'list': '<path d="M9 6.5h11M9 12h11M9 17.5h11"/><circle cx="4.5" cy="6.5" r="1" fill="currentColor"/><circle cx="4.5" cy="12" r="1" fill="currentColor"/><circle cx="4.5" cy="17.5" r="1" fill="currentColor"/>',
 'image': '<rect x="3.5" y="5" width="17" height="14" rx="1.5"/><circle cx="9" cy="10" r="1.6"/><path d="M4 17l5-4.5 3.5 3 3-2.5 4.5 4"/>',
 'cube': '<path d="M12 3.5l7.5 4.2v8.6L12 20.5l-7.5-4.2V7.7L12 3.5z"/><path d="M4.5 7.7L12 12l7.5-4.3M12 12v8.5"/>',
 'compass': '<circle cx="12" cy="12" r="8.5"/><path d="M15.5 8.5l-2 5-5 2 2-5 5-2z"/>',
 'copy': '<rect x="8.5" y="8.5" width="11" height="11" rx="1.5"/><path d="M15.5 8.5v-3a1.5 1.5 0 00-1.5-1.5H6A1.5 1.5 0 004.5 5.5V14A1.5 1.5 0 006 15.5h2.5"/>',
 'share': '<path d="M12 15V4M8 7.5l4-4 4 4M5 12v6.5A1.5 1.5 0 006.5 20h11a1.5 1.5 0 001.5-1.5V12"/>',
 'mark': '<path d="M6.5 4h11v16l-5.5-4-5.5 4V4z"/>', 'check': '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
 'wifi-off': '<path d="M3 3l18 18M5 12.5a10 10 0 014-2.6M19 12.5a10 10 0 00-5-3M8.5 16a5 5 0 017 0"/><circle cx="12" cy="19" r="1" fill="currentColor"/>',
 'refresh': '<path d="M19.5 12a7.5 7.5 0 11-2.2-5.3M19.5 4.5v4h-4"/>', 'plus': '<path d="M12 5v14M5 12h14"/>', 'minus': '<path d="M5 12h14"/>',
 'user': '<circle cx="12" cy="8.5" r="3.5"/><path d="M5 19.5c1-3.5 3.8-5 7-5s6 1.5 7 5"/>', 'pin': '<path d="M12 21s6.5-5.8 6.5-11A6.5 6.5 0 005.5 10c0 5.2 6.5 11 6.5 11z"/><circle cx="12" cy="10" r="2.2"/>',
 'book': '<path d="M4.5 5.5c2.5-1 5-1 7.5.5 2.500-1.5 5-1.5 7.5-.5v13c-2.500-1-5-1-7.500.500-2.500-1.500-5-1.500-7.500-.500v-13z"/><path d="M12 6v13"/>',
 'home': '<path d="M4 10.500L12 4l8 6.500V19.500H4v-9z"/>', 'info': '<circle cx="12" cy="12" r="8.500"/><path d="M12 11v5.500M12 7.800v.200"/>',
 'expand': '<path d="M14 4.500h5.500V10M10 19.500H4.500V14M19.500 4.500L13.500 10.500M4.500 19.500l6-6"/>',
 'rotate': '<path d="M4.500 12a7.500 7.500 0 0113-5M19.500 12a7.500 7.500 0 01-13 5M17.500 3.500v3.500H14M6.500 20.500V17H10"/>',
}

FONTS = ('<link rel="preconnect" href="https://fonts.googleapis.com">'
         '<link href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700&family=Literata:ital,opsz,wght@0,7..72,400;0,7..72,500;0,7..72,600;0,7..72,700;1,7..72,400;1,7..72,500&display=swap" rel="stylesheet">')

TPL = '''<!doctype html>
<html lang="vi">
<head>
<meta charset="utf-8">
<title>{title}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
{fonts}
<style>
{css}
</style>
</helmet>
<div class="kts t-{theme}" style="width: {w}px; height: {h}px">
{body}
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":{w},"height":{h}}}}}'>
class Component extends DCLogic {{
renderVals() {{
return {{}};
}}
}}
</script>
</body>
</html>
'''

def minify(css):
    css = re.sub(r'/\*.*?\*/', '', css, flags=re.S)
    css = re.sub(r'\s*\n\s*', '\n', css).strip()
    return css

def build():
    css = minify(open(SRC + '/_base.css').read())
    boards = {}
    for fn in sorted(os.listdir(SRC)):
        if not fn.endswith('.html'): continue
        raw = open(f'{SRC}/{fn}').read()
        m = re.match(r'<!--(\{.*?\})-->\n', raw, flags=re.S)
        meta = json.loads(m.group(1)); body = raw[m.end():].strip()
        # {{blob:name}} -> /_blob/<id>
        def sub(text, theme):
            def blob(mm):
                k = mm.group(1).replace('@theme', theme)
                if k not in BLOBS: raise SystemExit(f'{fn}: unknown blob {k}')
                return '/_blob/' + BLOBS[k]
            def icon(mm):
                nm = mm.group(1); sz = mm.group(2) or '20'
                if nm not in ICONS: raise SystemExit(f'{fn}: unknown icon {nm}')
                return (f'<svg aria-hidden="true" width="{sz}" height="{sz}" viewBox="0 0 24 24" fill="none" stroke="currentColor" '
                        f'stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" style="flex:none">{ICONS[nm]}</svg>')
            def inc(mm):
                return open(f'{SRC}/_inc/{mm.group(1)}.html').read().strip()
            for _ in range(3): text = re.sub(r'\[\[inc:([\w-]+)\]\]', inc, text)
            text = re.sub(r'\[\[blob:([\w.@-]+)\]\]', blob, text)
            return re.sub(r'\[\[i:([\w-]+)(?::(\d+))?\]\]', icon, text)
        name = fn[:-5]
        for theme in meta.get('themes', ['light']):
            b = sub(body, theme)
            out = name if theme == 'light' or len(meta.get('themes', ['light'])) == 1 else f'{name}-{theme}'
            title = meta['title'] + (' (tối)' if theme == 'dark' and len(meta.get('themes', [])) > 1 else '')
            html = TPL.format(title=title, fonts=FONTS, css=css, theme=theme, w=meta['w'], h=meta['h'], body=b)
            if '{{' in b or '}}' in b: raise SystemExit(f'{fn}: stray hole braces')
            open(f'{OUT}/{out}.dc.html', 'w').write(html)
            dk = theme == 'dark' and len(meta.get('themes', [])) > 1
            boards[out] = dict(w=meta['w'], h=meta['h'], title=title, page='night' if dk else meta.get('page'), row=meta.get('nightRow', 0) if dk else meta.get('row', 0), order=meta.get('order', 0) + (meta.get('row', 0) * 10 if dk else 0))
    return boards

def layout(boards, pages, titles):
    idx = {"v": 3, "createdOnFiles": {"v": 1, "at": datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ')},
           "title": "Hành Trình Kinh Thánh: thiết kế lại", "launch": {"view": "canvas"}, "pages": pages, "boards": {}, "order": [], "notes": {}, "designSystems": []}
    for pg in pages:
        rows = {}
        for n, b in boards.items():
            if b['page'] == pg['id']: rows.setdefault(b['row'], []).append((b['order'], n, b))
        y = 0
        for r in sorted(rows):
            t = titles.get((pg['id'], r))
            if t:
                idx['notes'][f"t-{pg['id']}-{r}"] = {"x": 0, "y": y, "text": t, "kind": "title1", "maxW": 2400, "page": pg['id']}
                y += 260
            x = 0; hmax = 0
            for _, n, b in sorted(rows[r]):
                e = {"x": x, "y": y, "w": b['w'], "h": b['h'], "title": b['title'], "page": pg['id']}
                idx['boards'][n + '.dc.html'] = e; idx['order'].append(n + '.dc.html')
                x += b['w'] + 80; hmax = max(hmax, b['h'])
            y += hmax + 160
    # Main first in order
    if 'Main.dc.html' in idx['order']:
        idx['order'].remove('Main.dc.html'); idx['order'].insert(0, 'Main.dc.html')
    json.dump(idx, open(OUT + '/canvas.json', 'w'), ensure_ascii=False, indent=1)
    return idx

if __name__ == '__main__':
    sys.path.insert(0, SRC)
    cfg = json.load(open(SRC + '/_layout.json'))
    boards = build()
    idx = layout(boards, cfg['pages'], {(k.split('/')[0], int(k.split('/')[1])): v for k, v in cfg.get('titles', {}).items()})
    for n, b in boards.items(): print(f"{n:34s} {b['w']}x{b['h']}  page={b['page']} row={b['row']}")
