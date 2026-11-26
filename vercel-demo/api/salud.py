"""Minimal independent Vercel Python health function."""
from http.server import BaseHTTPRequestHandler

BODY = b'{"estado":"ok","base":"f10578b913cae87f957747c671d4e704ba1d7377"}'


class handler(BaseHTTPRequestHandler):
    def do_GET(self):
        self.send_response(200)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(BODY)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.end_headers()
        self.wfile.write(BODY)
