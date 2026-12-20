"""Local preview of canvas artboards: serves project/*.dc.html, a support.js shim, and /_blob/<id> assets."""
import http.server, os, sys, json
ROOT = sys.argv[1]; ASSETS = sys.argv[2]; PORT = int(sys.argv[3])
BLOBS = {}
for line in open(os.path.join(os.path.dirname(__file__), 'assets.txt')):
    p = line.split()
    if len(p) >= 3: BLOBS[p[1]] = p[2] if os.path.isabs(p[2]) else os.path.join(os.path.dirname(ASSETS), p[2])
    elif len(p) == 2: BLOBS[p[1]] = os.path.join(ASSETS, 'scenes', p[0] + '.svg')
SHIM = b"""document.addEventListener('DOMContentLoaded',()=>{const x=document.querySelector('x-dc');if(!x)return;
const h=x.querySelector('helmet');if(h){[...h.children].forEach(c=>document.head.appendChild(c));h.remove();}
x.style.display='block';});"""
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(s, *a, **k): super().__init__(*a, directory=os.path.join(ROOT, 'project'), **k)
    def do_GET(s):
        path = s.path.split('?')[0]
        if path.endswith('/support.js'):
            s.send_response(200); s.send_header('Content-Type', 'text/javascript'); s.end_headers(); s.wfile.write(SHIM); return
        if path.startswith('/_blob/'):
            # reload mapping each time so new uploads work without restart
            m = {}
            for line in open(os.path.join(os.path.dirname(__file__), 'assets.txt')):
                p = line.split()
                if len(p) >= 3: m[p[1]] = p[2] if os.path.isabs(p[2]) else os.path.join(os.path.dirname(ASSETS), p[2])
                elif len(p) == 2: m[p[1]] = os.path.join(ASSETS, 'scenes', p[0] + '.svg')
            f = m.get(path[7:])
            if f and os.path.exists(f):
                s.send_response(200); s.send_header('Content-Type', 'image/svg+xml' if f.endswith('.svg') else 'application/octet-stream'); s.end_headers(); s.wfile.write(open(f, 'rb').read()); return
            s.send_error(404); return
        return super().do_GET()
    def log_message(s, *a): pass
http.server.ThreadingHTTPServer(('127.0.0.1', PORT), H).serve_forever()
