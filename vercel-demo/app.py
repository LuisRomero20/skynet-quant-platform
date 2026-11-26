"""Stateless WSGI portfolio demo; no Streamlit runtime, database, or egress."""
from json import dumps
from math import exp, fsum, isfinite
from pathlib import Path
from urllib.parse import parse_qs

REPO = "f10578b913cae87f957747c671d4e704ba1d7377"
LIMIT = 32
ASSETS = {
    "/": ("index.html", "text/html; charset=utf-8"),
    "/app.js": ("app.js", "text/javascript; charset=utf-8"),
    "/styles.css": ("styles.css", "text/css; charset=utf-8"),
}
BASE = Path(__file__).resolve().parent / "static"
CSP = ("default-src 'none'; script-src 'self'; style-src 'self'; "
       "connect-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'")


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


def respond(start_response, status, body, mime, *, allow=None):
    headers = [
        ("Content-Type", mime),
        ("Content-Length", str(len(body))),
        ("Cache-Control", "no-store"),
        ("X-Content-Type-Options", "nosniff"),
        ("Content-Security-Policy", CSP),
    ]
    if allow:
        headers.append(("Allow", allow))
    start_response(status, headers)
    return [body]


def json_response(start_response, status, payload, *, allow=None):
    return respond(start_response, status, dumps(payload, allow_nan=False).encode(),
                   "application/json; charset=utf-8", allow=allow)


def app(environ, start_response):
    path = environ.get("PATH_INFO", "/")
    method = environ.get("REQUEST_METHOD", "GET")
    if method != "GET":
        return json_response(start_response, "405 Method Not Allowed", {"error": "Solo GET."}, allow="GET")
    if path == "/api/simular":
        try:
            query = environ.get("QUERY_STRING", "")
            if len(query) > 100:
                raise ValueError("Invalid query")
            args = parse_qs(query, strict_parsing=True, keep_blank_values=True, max_num_fields=2)
            if args.keys() != {"local", "visitante"} or any(len(v) != 1 for v in args.values()):
                raise ValueError("Invalid query")
            output = forecast(float(args["local"][0]), float(args["visitante"][0]))
        except ValueError:
            return json_response(start_response, "400 Bad Request",
                                 {"error": "Indica una tasa finita de goles entre 0 y 5 para cada equipo."})
        return json_response(start_response, "200 OK", output)
    if path == "/api/salud":
        return json_response(start_response, "200 OK", {"estado": "ok", "base": REPO})
    if path in ASSETS:
        name, mime = ASSETS[path]
        return respond(start_response, "200 OK", (BASE / name).read_bytes(), mime)
    return json_response(start_response, "404 Not Found", {"error": "Ruta no encontrada."})


if __name__ == "__main__":
    from wsgiref.simple_server import make_server

    with make_server("127.0.0.1", 8174, app) as server:
        print("Skynet Quant: http://127.0.0.1:8174", flush=True)
        server.serve_forever()
