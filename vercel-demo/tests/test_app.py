import json
import math
import unittest
from http.client import HTTPConnection
from threading import Thread

from api.simular import LIMIT, forecast
from serve_local import make_server


class ModelTest(unittest.TestCase):
    def test_distribution_sums_and_coverage(self):
        for rates in ((0, 0), (0, 5), (1.6, 1.1), (1.3, 1.3), (5, 5)):
            with self.subTest(rates=rates):
                output = forecast(*rates)
                self.assertTrue(math.isclose(sum(output["probabilidades"].values()), 1, abs_tol=1e-14))
                self.assertGreater(output["masa_cubierta_antes_de_normalizar"], 0.99999999)
                self.assertEqual(output["maximo_goles_por_equipo"], LIMIT)
                self.assertEqual(output["marcadores"], sorted(output["marcadores"], key=lambda item: -item["probabilidad"]))

    def test_zero_has_exact_draw(self):
        self.assertEqual(forecast(0, 0)["probabilidades"], {"local": 0, "empate": 1, "visitante": 0})

    def test_symmetry_and_team_swap(self):
        p = forecast(1.3, 1.3)["probabilidades"]
        self.assertAlmostEqual(p["local"], p["visitante"])
        p = forecast(1.6, 0.9)["probabilidades"]
        q = forecast(0.9, 1.6)["probabilidades"]
        self.assertGreater(p["local"], p["visitante"])
        self.assertAlmostEqual(p["local"], q["visitante"])
        self.assertAlmostEqual(p["empate"], q["empate"])

    def test_one_team_can_never_win_when_its_rate_is_zero(self):
        self.assertEqual(forecast(0, 1.2)["probabilidades"]["local"], 0)

    def test_analytic_draw_reference(self):
        rate = 1.3
        expected = math.exp(-2 * rate) * math.fsum(
            (rate**i / math.factorial(i))**2 for i in range(70)
        )
        self.assertAlmostEqual(forecast(rate, rate)["probabilidades"]["empate"], expected, places=13)


class RequestTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.server = make_server(port=0)
        cls.thread = Thread(target=cls.server.serve_forever, daemon=True)
        cls.thread.start()

    @classmethod
    def tearDownClass(cls):
        cls.server.shutdown()
        cls.thread.join()
        cls.server.server_close()

    def request(self, path, query="", method="GET"):
        conn = HTTPConnection(*self.server.server_address, timeout=3)
        try:
            conn.request(method, path + ("?" + query if query else ""))
            response = conn.getresponse()
            return str(response.status), {key.lower(): value for key, value in response.getheaders()}, response.read()
        finally:
            conn.close()

    def test_html_and_assets(self):
        for path, expected in (("/", "text/html"), ("/app.js", "javascript"), ("/styles.css", "text/css")):
            status, headers, body = self.request(path)
            self.assertTrue(status.startswith("200"))
            self.assertIn(expected, headers["content-type"])
            self.assertIn("connect-src 'self'", headers["content-security-policy"])
            self.assertTrue(body)

    def test_api_endpoint(self):
        status, headers, body = self.request("/api/simular", "local=1.60&visitante=1.1")
        self.assertTrue(status.startswith("200"))
        self.assertEqual(headers["cache-control"], "no-store")
        self.assertEqual(json.loads(body)["supuestos"], {"local": 1.6, "visitante": 1.1})

    def test_invalid_inputs_and_methods(self):
        for query in ("", "local=1", "local=NaN&visitante=1", "local=1&visitante=Infinity", "local=-1&visitante=1",
                      "local=2&visitante=6", "local=1&local=1", "local=&visitante=1", "x=1&visitante=2"):
            with self.subTest(query=query):
                self.assertTrue(self.request("/api/simular", query)[0].startswith("400"))
        self.assertTrue(self.request("/api/simular", method="POST")[0].startswith("405"))
        self.assertTrue(self.request("/api/inexistente")[0].startswith("404"))

    def test_health(self):
        status, headers, body = self.request("/api/salud")
        self.assertTrue(status.startswith("200"))
        self.assertEqual(json.loads(body)["estado"], "ok")


if __name__ == "__main__":
    unittest.main()
