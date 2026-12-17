# Serves the world on http://localhost:8666 with caching off, so a reload always shows the latest files.
import functools, http.server, os

class NoCache(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()

handler = functools.partial(NoCache, directory=os.path.join(os.path.dirname(os.path.abspath(__file__)), 'site'))
http.server.ThreadingHTTPServer(('', 8666), handler).serve_forever()
