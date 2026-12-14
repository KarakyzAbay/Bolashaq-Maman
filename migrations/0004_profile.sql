-- 0004: личный кабинет — избранное и результаты тестов хранятся в аккаунте (видны на любом устройстве),
-- заявки привязываются к пользователю (раздел «Мои заявки» в профиле).
CREATE TABLE IF NOT EXISTS favorites (
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  profession_id TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (user_id, profession_id)
);

CREATE TABLE IF NOT EXISTS user_results (
  user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  psy TEXT,                 -- JSON: 15 ответов психотеста (1..5)
  career TEXT,              -- JSON: 15 ответов профтеста (буквы R/I/A/S/E/C)
  code TEXT,                -- код интересов, например «IAS»
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Как и в 0003: повтор защищён журналом миграций wrangler.
ALTER TABLE leads ADD COLUMN user_id INTEGER;
CREATE INDEX IF NOT EXISTS idx_leads_user ON leads(user_id);
