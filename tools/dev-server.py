#!/usr/bin/env python3
"""Local preview server for Tidepool. Serves the project folder with caching off,
and saves reference frames: PUT /__save/<name>.png (body: base64 PNG) writes docs/reference/<name>.png.
Run from the project folder:  python3 tools/dev-server.py"""
import base64, http.server, os, re, sys

class H(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()
    def do_PUT(self):
        m = re.fullmatch(r'/__save/([A-Za-z0-9_-]+)\.png', self.path)
        if not m:
            self.send_error(404); return
        data = base64.b64decode(self.rfile.read(int(self.headers['Content-Length'])))
        os.makedirs('docs/reference', exist_ok=True)
        with open(os.path.join('docs/reference', m.group(1) + '.png'), 'wb') as f:
            f.write(data)
        self.send_response(204); self.end_headers()
    def log_message(self, *a): pass

if __name__ == '__main__':
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 5173
    http.server.ThreadingHTTPServer(('127.0.0.1', port), H).serve_forever()
