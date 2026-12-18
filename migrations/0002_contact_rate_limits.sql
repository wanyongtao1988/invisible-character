DROP TABLE IF EXISTS limits;
CREATE TABLE IF NOT EXISTS contact_rate_limits (source_digest TEXT PRIMARY KEY NOT NULL, request_count INTEGER NOT NULL CHECK(request_count >= 1), expires_at INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS idx_contact_rate_limits_expiry ON contact_rate_limits(expires_at);
