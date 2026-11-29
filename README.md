# Financial Flow Pro
Unified personal and small-business cash management, bank links, transactions, financial reports and weekly advisor. Original goals: memory/PRD.md. Consolidation and implementation constraints: memory/REPO_ENHANCED_PROMPT.md.

## Run
Copy .env.example values into backend/.env and frontend/.env.local as appropriate. Use a dedicated test PostgreSQL database and strong JWT secret.
- Backend: from backend, install requirements.txt and run `uvicorn server:app --reload`.
- Frontend: from frontend, `npm install --legacy-peer-deps`, then `npm start`. Set REACT_APP_BACKEND_URL to the API origin (without /api).
- Vercel builds the frontend; host the Python API on Railway with DATABASE_URL set to the dedicated Neon database. Set FRONTEND_ORIGIN on backend and register the backend /api/auth/google/callback URL in Google OAuth settings. Configure CORS_ORIGINS explicitly. Plaid and Gemini require provider credentials.
- ENABLE_DEMO_ACCOUNT=true is for isolated testing only. The default disables existing demo sign-ins.
- Test: `python -m py_compile backend/server.py`, backend pytest suites against an isolated configured test server, and `npm run build` in frontend.

Remaining production gates: secret encryption/rotation, secure cookie sessions, complete Plaid cursor-based synchronization and webhook verification, historical transfer reconciliation, backend module separation, and live identity and provider tests. Never use a production database for demo tests.
