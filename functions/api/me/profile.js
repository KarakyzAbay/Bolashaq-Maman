// GET /api/me/profile — всё для личного кабинета: аккаунт, избранное, результаты тестов, заявки, активность.
import { json, currentUser } from "../../../server/auth.js";

export async function onRequestGet(context) {
  const user = await currentUser(context);
  if (!user) return json({ error: "Не выполнен вход", code: "auth" }, 401);
  const DB = context.env.DB;
  const [acc, favs, res, leads, act] = await DB.batch([
    DB.prepare("SELECT name, email, role, created_at, last_login_at FROM users WHERE id = ?").bind(user.id),
    DB.prepare("SELECT profession_id FROM favorites WHERE user_id = ? ORDER BY created_at").bind(user.id),
    DB.prepare("SELECT psy, career, code, updated_at FROM user_results WHERE user_id = ?").bind(user.id),
    DB.prepare("SELECT id, created_at, plan, extra, status FROM leads WHERE user_id = ? ORDER BY id DESC LIMIT 50").bind(user.id),
    DB.prepare(`SELECT
        SUM(type = 'profession_view') AS views,
        COUNT(DISTINCT CASE WHEN type = 'profession_view' THEN payload END) AS uniqueViews,
        SUM(type = 'comparison') AS comparisons
      FROM events WHERE user_id = ?`).bind(user.id)
  ]);
  const r = res.results[0];
  const parse = s => { try { return s ? JSON.parse(s) : null; } catch { return null; } };
  const a = act.results[0] || {};
  return json({
    user: acc.results[0],
    favorites: favs.results.map(x => x.profession_id),
    results: r ? { psy: parse(r.psy), career: parse(r.career), code: r.code, updated_at: r.updated_at } : null,
    leads: leads.results,
    activity: { views: a.views || 0, uniqueViews: a.uniqueViews || 0, comparisons: a.comparisons || 0 }
  });
}
