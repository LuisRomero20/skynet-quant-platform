"""Stateless Vercel Python function backing the hypothetical football simulation."""
from http.server import BaseHTTPRequestHandler
from json import dumps
from math import exp, fsum, isfinite
from urllib.parse import parse_qs

LIMIT = 32
def distribution(rate):
    values = [exp(-rate)]
    for goals in range(1, LIMIT + 1):
        values.append(values[-1] * rate / goals)
    return values


def forecast(home, away):
    """Independent Poisson; renormalize after bounding negligible tails."""
    if not all(isfinite(rate) and 0 <= rate <= 5 for rate in (home, away)):
        raise ValueError("Usa valores finitos entre 0 y 5.")
    a, b = distribution(home), distribution(away)
    coverage = fsum(a) * fsum(b)
    matrix = [(i, j, x * y / coverage) for i, x in enumerate(a) for j, y in enumerate(b)]
    summary = {
        "local": fsum(p for i, j, p in matrix if i > j),
        "empate": fsum(p for i, j, p in matrix if i == j),
        "visitante": fsum(p for i, j, p in matrix if i < j),
    }
    scorelines = [
        {"local": i, "visitante": j, "probabilidad": p}
        for i, j, p in sorted(matrix, key=lambda row: -row[2])[:3] if p > 0
    ]
    return {
        "modelo": "Poisson independiente",
        "supuestos": {"local": home, "visitante": away},
        "probabilidades": summary,
        "marcadores": scorelines,
        "masa_cubierta_antes_de_normalizar": min(coverage, 1),
        "maximo_goles_por_equipo": LIMIT,
    }


class handler(BaseHTTPRequestHandler):
    def _respond(self, status, payload):
        body = dumps(payload, allow_nan=False).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        if status == 405:
            self.send_header("Allow", "GET")
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(body)

    def do_GET(self):
        try:
            query = self.path.partition("?")[2]
            if len(query) > 100:
                raise ValueError("Invalid query")
            args = parse_qs(query, strict_parsing=True, keep_blank_values=True, max_num_fields=2)
            if args.keys() != {"local", "visitante"} or any(len(v) != 1 for v in args.values()):
                raise ValueError("Invalid query")
            output = forecast(float(args["local"][0]), float(args["visitante"][0]))
        except ValueError:
            return self._respond(400, {"error": "Indica una tasa finita de goles entre 0 y 5 para cada equipo."})
        return self._respond(200, output)

    def _unsupported(self):
        return self._respond(405, {"error": "Solo GET."})

    do_POST = do_PUT = do_PATCH = do_DELETE = do_OPTIONS = do_HEAD = _unsupported
