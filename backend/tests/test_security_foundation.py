"""Isolated ASGI security regression tests using synthetic datastore records."""
import importlib
import os
from types import SimpleNamespace
import unittest
from unittest.mock import AsyncMock, MagicMock, patch

from fastapi.testclient import TestClient
from jose import jwt

ORIGIN = "https://frontend.example.test"
with patch.dict(os.environ, {
    "DATABASE_URL": "postgresql://unused.invalid/isolated",
    "JWT_SECRET": "synthetic-phase-four-test-secret-only",
    "JWT_ALGORITHM": "HS256",
    "TOKEN_EXPIRY_MINUTES": "15",
    "CORS_ORIGINS": ORIGIN + ",*",
}):
    server = importlib.import_module("server")


class SecurityFoundationTests(unittest.TestCase):
    def setUp(self):
        self.alice = {"id": "alice", "email": "alice@example.test"}
        self.bob = {"id": "bob", "email": "bob@example.test"}
        users = {user["id"]: user for user in (self.alice, self.bob)}
        report = {"id": "bob-report", "user_id": "bob", "title": "Test", "content": "Synthetic"}
        transaction = {"id": "bob-transaction", "user_id": "bob", "source": "manual"}

        def matches(record, query):
            return all(record.get(key) == value for key, value in query.items())

        self.db = SimpleNamespace(
            users=SimpleNamespace(find_one=AsyncMock(side_effect=lambda query, *_: users.get(query["id"]))),
            reports=SimpleNamespace(find_one=AsyncMock(side_effect=lambda query, *_: report if matches(report, query) else None)),
            transactions=SimpleNamespace(
                find_one=AsyncMock(side_effect=lambda query: transaction if matches(transaction, query) else None),
                delete_one=AsyncMock(side_effect=lambda query: SimpleNamespace(deleted_count=int(matches(transaction, query)))),
                update_and_return=AsyncMock(),
            ),
        )
        database_patch = patch.object(server, "db", self.db)
        database_patch.start()
        self.addCleanup(database_patch.stop)
        self.client = TestClient(server.app)
        self.addCleanup(self.client.close)

    def headers(self, user):
        return {"Authorization": "Bearer " + server.create_token(user["id"], user["email"])}

    def test_token_validation(self):
        headers = self.headers(self.alice)
        self.assertEqual(self.client.get("/api/auth/me", headers=headers).status_code, 200)
        for claims in ({"sub": "alice"}, {"sub": "alice", "exp": 1}):
            token = jwt.encode(claims, server.jwt_secret, algorithm=server.jwt_algorithm)
            result = self.client.get("/api/auth/me", headers={"Authorization": "Bearer " + token})
            self.assertEqual(result.status_code, 401)
        self.assertEqual(self.client.get("/api/auth/me", headers={"Authorization": "Bearer malformed"}).status_code, 401)
        self.assertIn(self.client.get("/api/reports").status_code, (401, 403))

    def test_cross_user_report_access_and_export_are_denied(self):
        for suffix in ("", "/pdf"):
            url = "/api/reports/bob-report" + suffix
            self.assertEqual(self.client.get(url, headers=self.headers(self.alice)).status_code, 404)
            self.assertEqual(self.client.get(url, headers=self.headers(self.bob)).status_code, 200)

    def test_cross_user_transaction_mutations_are_denied(self):
        url = "/api/transactions/manual/bob-transaction"
        payload = {"provider": "bank", "amount": 10, "direction": "income",
                   "category": "test", "description": "Test payment", "transaction_date": "2026-11-28"}
        self.assertEqual(self.client.put(url, json=payload, headers=self.headers(self.alice)).status_code, 404)
        self.db.transactions.update_and_return.assert_not_awaited()
        self.assertEqual(self.client.delete(url, headers=self.headers(self.alice)).status_code, 404)
        self.assertEqual(self.client.delete(url, headers=self.headers(self.bob)).status_code, 200)

    def test_cors_allows_only_explicit_origin(self):
        for origin, status in ((ORIGIN, 200), ("https://other.example.test", 400)):
            result = self.client.options("/api/transactions", headers={
                "Origin": origin, "Access-Control-Request-Method": "GET",
                "Access-Control-Request-Headers": "authorization",
            })
            self.assertEqual(result.status_code, status)
            self.assertEqual(result.headers.get("access-control-allow-origin"), origin if status == 200 else None)

    def test_report_model_receives_only_allowlisted_financial_totals(self):
        response = SimpleNamespace(text="Synthetic model output")
        model = MagicMock()
        model.models.generate_content.return_value = response
        google = SimpleNamespace(genai=SimpleNamespace(Client=lambda **_: model))
        summary = {"income": 15, "expenses": 10, "net": 5, "transaction_count": 2,
                   "top_categories": [("SYNTHETIC_UNTRUSTED_CATEGORY", 10)]}
        with patch.dict("sys.modules", {"google": google}), \
                patch.object(server, "gemini_api_key", "test-only"), \
                patch.object(server, "gemini_model", "test-model"):
            import asyncio
            result = asyncio.run(server.generate_ai_section("Summarize the totals", summary))
        self.assertEqual(result, response.text)
        arguments = model.models.generate_content.call_args.kwargs
        self.assertNotIn("SYNTHETIC_UNTRUSTED_CATEGORY", arguments["contents"])
        self.assertIn("'net': 5", arguments["contents"])
        self.assertEqual(set(arguments), {"model", "contents"})
