"""Loopback-only development proxy for the same static files and Vercel functions."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from json import loads
from pathlib import Path

from api.salud import handler as health_handler
from api.simular import handler as simulation_handler

ROOT = Path(__file__).resolve().parent
PUBLIC = ROOT / "public"
STATIC_HEADERS = loads((ROOT / "vercel.json").read_text())["headers"][0]["headers"]
ROUTES = {"/api/simular": simulation_handler, "/api/salud": health_handler}


class LocalHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(PUBLIC), **kwargs)

    def parse_request(self):
        if not super().parse_request():
            return False
        route = ROUTES.get(self.path.partition("?")[0])
        if route:
            self.__class__ = route
        return True

    def end_headers(self):
        for header in STATIC_HEADERS:
            self.send_header(header["key"], header["value"])
        super().end_headers()


def make_server(port=8174):
    return ThreadingHTTPServer(("127.0.0.1", port), LocalHandler)


if __name__ == "__main__":
    with make_server() as server:
        print("Skynet Quant: http://127.0.0.1:8174", flush=True)
        server.serve_forever()
