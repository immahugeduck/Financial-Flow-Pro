# Phase 4 foundation implementation

The branch starts at uppercase Main commit 572d2ab. Application changes are in backend/server.py, frontend/src/pages/TransactionsPage.jsx, .env.example and vercel.json. Regression coverage is in backend/tests/test_security_foundation.py. Findings, evidence and release gates are in the other security documents.

JWT validation requires the expiry and subject claims that the issuer already writes. Browser CORS accepts exact configured origins and bearer/JSON request headers. Provider failure logs use status codes or exception types. Report AI receives numeric totals and count, plus the user's supplied prompt. CSV export extends its existing spreadsheet guard. Vercel adds frame, MIME, referrer and browser permissions headers.

Before staging, confirm Railway CORS_ORIGINS includes the exact deployed frontend. An explicitly configured wildcard alone permits no browser origin, so replace legacy wildcard configurations before release. No schema migrations or manifest and lockfile changes are included. HTTPX was installed only in a local isolated test directory.

To roll back, revert the Phase 4 application commit through the same reviewed deployment process and verify login, CORS and financial routes at the rollback SHA. If an origin was omitted, repair the exact allowlist first. Keep the history review, dependency triage and incident evidence open even when rolling back code.

Next milestone is an isolated PostgreSQL and provider staging exercise, followed by review of historical credentials and production-reachable advisories before any release decision.

The optimized local Vercel-style frontend build completed with npm run build. The local backend passed 12 isolated tests. The frontend advisory audit reported 34 entries and exited with findings. No live provider, database or production deployment was used.
