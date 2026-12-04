# Security test matrix

| Acceptance area | Isolated verification | Evidence required |
|---|---|---|
| Registration, login, invalid credentials and logout | Synthetic accounts, password login, Google test client, duplicate and failure cases | Assert response codes, generic login failure, and expected logout semantics |
| JWT and anonymous access | Real signed synthetic tokens, malformed/expired/wrong signature and required claims; anonymous financial routes | HTTP rejection and successful owner access |
| Tenant isolation and normal ledger flows | Two users against isolated DB; manual CRUD, ownership mismatch, report details/PDF, account/transaction listing and CSV | Foreign IDs return no data or mutation; owner paths succeed |
| Validation and query handling | Use malformed JSON and inert special-character ledger fields on isolated DB | Stable validation responses and exact parameterized storage |
| AI boundary and logs | Mock provider with synthetic context, inspect outbound allowed fields and capture failed-provider logs | No transaction rows, credentials or uncontrolled provider errors in request/logs |
| OAuth, CORS and browser | Allowed and denied preflights; Google redirect, headers and browser checks across themes and mobile | Expected allow headers, no exposure of credentials, complete happy paths |
| Webhook, Plaid and future Stripe | Provider sandbox with approved test setup | Plaid webhook is a placeholder; future signed events, freshness, replay and deduplication tests pending |
| Dependencies and builds | npm ci/build/audit, Python advisories, secret/history scan | Capture tool results with reachability and no secret values |
| Financial accuracy and backup | Existing cent-rounding regressions, isolated restore exercise | Totals and ownership match known fixtures; recovery measured |

Local execution on the branch from 572d2ab: five ASGI/model regression cases, two financial arithmetic tests and five manual mutation tests passed. The ASGI tests use a synthetic datastore and the model test uses a stub provider. npm audit --omit=dev exited 1 with 34 findings, detailed in the audit. Python advisory scan, full history secret scan, isolated database and live browser/provider validation remain pending. Run the ASGI cases with the backend requirements and HTTPX available in the test environment. From the repository root, set PYTHONPATH to include backend and run python -m unittest discover -s backend/tests -p test_security_foundation.py.

Record command, checkout SHA, environment, results and limitations with each execution. A mocked datastore verifies route behavior and authorization predicates. A separate integration gate covers actual SQL, schema, privileges and deployment.
