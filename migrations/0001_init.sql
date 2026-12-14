-- 0001: исходная схема сайта (заявки и анонимные события воронки).
-- Идемпотентно: на базе, где таблицы уже есть, ничего не меняет.
CREATE TABLE IF NOT EXISTS leads (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  plan TEXT, extra TEXT, name TEXT, phone TEXT, grade TEXT, comment TEXT, code TEXT,
  status TEXT NOT NULL DEFAULT 'new'   -- new / contacted / paid / done / rejected
);

CREATE TABLE IF NOT EXISTS events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  type TEXT NOT NULL,
  sid TEXT
);
CREATE INDEX IF NOT EXISTS idx_events_type_date ON events(type, created_at);
