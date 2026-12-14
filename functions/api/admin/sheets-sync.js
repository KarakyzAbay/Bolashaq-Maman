// Google-таблица из админки.
// GET  /api/admin/sheets-sync — подключена ли таблица (заданы ли секреты)
// POST /api/admin/sheets-sync {professions: [[id, name], ...]} — полная выгрузка: пользователи, заявки,
//      последние 5000 событий и справочник профессий заменяют содержимое листов целиком.
import { json, readJson } from "../../../server/auth.js";
import { requireAdmin } from "../../../server/admin.js";
import { sheetsEnabled, sheetsReplaceAll } from "../../../server/sheets.js";

export async function onRequestGet(context) {
  const auth = await requireAdmin(context);
  if (auth.error) return auth.error;
  return json({ enabled: sheetsEnabled(context.env) });
}

export async function onRequestPost(context) {
  const auth = await requireAdmin(context);
  if (auth.error) return auth.error;
  if (!sheetsEnabled(context.env)) return json({ error: "Google-таблица не подключена: задайте секреты SHEETS_WEBHOOK_URL и SHEETS_SECRET" }, 400);
  const d = (await readJson(context.request)) || {};
  const DB = context.env.DB;
  const [users, leads, events] = await DB.batch([
    DB.prepare(`SELECT u.id, u.name, u.email, u.role, u.created_at, u.last_login_at, r.code AS interest_code
                FROM users u LEFT JOIN user_results r ON r.user_id = u.id WHERE u.role = 'user' ORDER BY u.id`),
    DB.prepare(`SELECT l.id, l.created_at, l.name, l.phone, l.grade, l.plan, l.extra, l.comment, l.code, l.status, l.user_id, u.email AS user_email
                FROM leads l LEFT JOIN users u ON u.id = l.user_id ORDER BY l.id`),
    DB.prepare(`SELECT * FROM (
                  SELECT e.id, e.created_at AS ts, e.type, e.user_id, u.email, e.payload, e.sid FROM events e
                  LEFT JOIN users u ON u.id = e.user_id
                  WHERE e.user_id IS NULL OR u.role <> 'admin'
                  ORDER BY e.id DESC LIMIT 5000) ORDER BY id`)
  ]);
  const profs = Array.isArray(d.professions)
    ? d.professions.filter(p => Array.isArray(p) && p.length === 2).slice(0, 500).map(([id, name]) => ({ id: String(id).slice(0, 60), name: String(name).slice(0, 120) }))
    : undefined;
  try {
    await sheetsReplaceAll(context.env, { users: users.results, leads: leads.results, events: events.results, profs });
  } catch (e) {
    return json({ error: "Google-таблица не ответила: " + String(e.message).slice(0, 200) }, 502);
  }
  return json({ ok: true, users: users.results.length, leads: leads.results.length, events: events.results.length });
}
