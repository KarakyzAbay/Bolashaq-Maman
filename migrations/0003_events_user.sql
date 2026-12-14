-- 0003: события привязываются к пользователю и получают полезную нагрузку
-- (id профессии, набор сравниваемых профессий, поисковый запрос, страница).
-- Существующие строки сохраняются: у них user_id и payload будут NULL.
-- SQLite не умеет «ADD COLUMN IF NOT EXISTS», поэтому повторный запуск защищён
-- журналом миграций wrangler (таблица d1_migrations). Если выполнить файл вручную
-- второй раз, он завершится ошибкой «duplicate column name» и данные не изменит.
ALTER TABLE events ADD COLUMN user_id INTEGER;
ALTER TABLE events ADD COLUMN payload TEXT;
CREATE INDEX IF NOT EXISTS idx_events_user_type ON events(user_id, type);
CREATE INDEX IF NOT EXISTS idx_events_type_payload ON events(type, payload);
