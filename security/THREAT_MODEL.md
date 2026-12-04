# Threat model

Protect credentials, sessions, financial accounts, ledger data, balances, reports, provider tokens, backups and signing material. Unauthenticated bots, malicious tenants, compromised users or operators, third-party scripts, dependency maintainers and untrusted provider/customer content can cross different boundaries.

| Boundary and entry points | Abuse and consequence | Existing control and residual risk |
|---|---|---|
| Browser to API via registration, login, OAuth and bearer-protected React routes | Password guessing, session theft and identity confusion | bcrypt and signed JWTs; Google state cookie; local browser token, revocation and shared-throttle gaps |
| API to tenant store via accounts, ledger, dashboard, reports, advisor and PDF | Tenant data exposure through missing object ownership | Authenticated principal and scoped predicates; prove with isolated two-user PostgreSQL cases and evaluate RLS |
| CSV and PDF to desktop viewers | Untrusted text crossing into a spreadsheet or exported document | CSV quoting and formula guards; ReportLab renders text; validate supported clients and input limits |
| API to Google, Plaid and Gemini | Credential disclosure, unintended model context or provider callback abuse | Server-side credentials and OAuth state; Plaid callback placeholder; provider token encryption and replay controls pending |
| Repository to build and cloud environments | Malicious updates, account takeover or historical secret reuse | Lockfiles; protection and scanner coverage need evidence |
| Application to PostgreSQL and backups | Privilege misuse, loss of availability or financial corruption | Numeric currency columns, foreign keys and unique provider IDs; verify TLS, least privilege and restore integrity |

Public health and OAuth configuration expose service metadata. Browser route guards provide navigation behavior. The API dependency provides the authorization boundary. No dedicated recovery, admin or billing path was identified in the route inventory. Current model requests are text generation without tool declarations or financial execution authority. Treat model output as advisory and imported text as untrusted.
