-- 0002: аккаунты, сессии и счётчик попыток входа (rate limit).
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL UNIQUE COLLATE NOCASE,      -- хранится в нижнем регистре
  name TEXT NOT NULL,
  password_hash TEXT NOT NULL,                    -- PBKDF2-SHA256, 100 000 итераций, hex
  salt TEXT NOT NULL,                             -- 16 случайных байт, hex
  role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  last_login_at TEXT
);
CREATE INDEX IF NOT EXISTS idx_users_created ON users(created_at);

CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,                    -- SHA-256 от токена; сам токен только в cookie
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at INTEGER NOT NULL,                    -- unix-время, секунды
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_sessions_expires ON sessions(expires_at);

CREATE TABLE IF NOT EXISTS auth_attempts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  key TEXT NOT NULL,                              -- 'ip:<хеш IP>', 'email:<email>', 'reg:<хеш IP>'
  created_at INTEGER NOT NULL                     -- unix-время, секунды
);
CREATE INDEX IF NOT EXISTS idx_attempts_key ON auth_attempts(key, created_at);
