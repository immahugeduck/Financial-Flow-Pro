CREATE TABLE IF NOT EXISTS users (
 id text PRIMARY KEY, email text NOT NULL UNIQUE, full_name text NOT NULL,
 password_hash text, google_id text, created_at text NOT NULL, updated_at text NOT NULL
);
CREATE TABLE IF NOT EXISTS accounts (
 id text PRIMARY KEY, user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 provider text NOT NULL, account_name text NOT NULL, account_type text NOT NULL,
 current_balance numeric(18,2) NOT NULL, source text NOT NULL, status text NOT NULL,
 external_account_id text, plaid_item_id text, last_synced_at text, created_at text NOT NULL,
 UNIQUE(user_id, external_account_id)
);
CREATE TABLE IF NOT EXISTS transactions (
 id text PRIMARY KEY, user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 provider text NOT NULL, account_id text, external_transaction_id text,
 amount numeric(18,2) NOT NULL CHECK(amount >= 0), direction text NOT NULL CHECK(direction IN ('income','expense')),
 category text NOT NULL, description text NOT NULL, transaction_date text NOT NULL,
 source text NOT NULL, created_at text NOT NULL, updated_at text NOT NULL,
 UNIQUE(user_id, external_transaction_id)
);
CREATE TABLE IF NOT EXISTS plaid_items (
 id text PRIMARY KEY, user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 item_id text NOT NULL, access_token text NOT NULL, institution_name text NOT NULL,
 created_at text NOT NULL, last_synced_at text, UNIQUE(user_id,item_id)
);
CREATE TABLE IF NOT EXISTS oauth_codes (
 code text PRIMARY KEY, user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE, expires text NOT NULL
);
CREATE TABLE IF NOT EXISTS reports (
 id text PRIMARY KEY, user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 title text NOT NULL, content text NOT NULL, prompt text, filters jsonb NOT NULL,
 summary jsonb NOT NULL, ai_enabled boolean NOT NULL, created_at text NOT NULL
);
CREATE INDEX IF NOT EXISTS transactions_user_date ON transactions(user_id,transaction_date DESC);
CREATE INDEX IF NOT EXISTS accounts_user ON accounts(user_id);
CREATE INDEX IF NOT EXISTS reports_user_date ON reports(user_id,created_at DESC);
