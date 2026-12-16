
import unittest

from app import app


class TestHealthEndpoint(unittest.TestCase):

    def setUp(self):
        self.client = app.test_client()

    def test_health_endpoint(self):
        response = self.client.get("/api/health")

        self.assertEqual(response.status_code, 200)

        data = response.get_json()

        self.assertEqual(data["status"], "healthy")
        self.assertEqual(data["database"], "healthy")
        self.assertEqual(data["version"], "1.0.0")


if __name__ == "__main__":
    unittest.main()
