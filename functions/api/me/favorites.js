// POST /api/me/favorites {id, on}         — добавить (on: true) или убрать (on: false) профессию из избранного
// POST /api/me/favorites {ids: [...]}     — добавить сразу несколько (перенос избранного из браузера в аккаунт)
import { json, readJson, currentUser, logEvent } from "../../../server/auth.js";
import { sheetsPush } from "../../../server/sheets.js";

const ID = /^[a-z0-9-]{2,60}$/;
const MAX = 100;

export async function onRequestPost(context) {
  const user = await currentUser(context);
  if (!user) return json({ error: "Не выполнен вход", code: "auth" }, 401);
  const d = await readJson(context.request);
  if (!d) return json({ error: "Некорректный запрос" }, 400);
  const DB = context.env.DB;

  if (Array.isArray(d.ids)) {
    const ids = [...new Set(d.ids.map(String))].filter(x => ID.test(x)).slice(0, MAX);
    if (ids.length) await DB.batch(ids.map(id => DB.prepare("INSERT OR IGNORE INTO favorites (user_id, profession_id) VALUES (?, ?)").bind(user.id, id)));
  } else {
    const id = String(d.id || "");
    if (!ID.test(id)) return json({ error: "Некорректный id профессии" }, 400);
    if (d.on) {
      const n = await DB.prepare("SELECT COUNT(*) AS n FROM favorites WHERE user_id = ?").bind(user.id).first();
      if ((n?.n || 0) >= MAX) return json({ error: `В избранном может быть до ${MAX} профессий`, code: "fav_limit" }, 400);
      const r = await DB.prepare("INSERT OR IGNORE INTO favorites (user_id, profession_id) VALUES (?, ?)").bind(user.id, id).run();
      if (r.meta.changes) {
        await logEvent(context.env, { type: "favorite_add", userId: user.id, payload: id });
        sheetsPush(context, "event", { type: "favorite_add", user_id: user.id, email: user.email, payload: id });
      }
    } else {
      await DB.prepare("DELETE FROM favorites WHERE user_id = ? AND profession_id = ?").bind(user.id, id).run();
    }
  }
  const { results } = await DB.prepare("SELECT profession_id FROM favorites WHERE user_id = ? ORDER BY created_at").bind(user.id).all();
  return json({ ok: true, favorites: results.map(x => x.profession_id) });
}
