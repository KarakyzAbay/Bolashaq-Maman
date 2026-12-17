// PUT /api/me/results {psy, career, uid?} — сохранить ответы тестов в аккаунте (null — удалить).
import { json, readJson, currentUser } from "../../../server/auth.js";
import { sheetsPush } from "../../../server/sheets.js";

const okPsy = a => a === null || (Array.isArray(a) && a.length === 15 && a.every(v => Number.isInteger(v) && v >= 1 && v <= 5));
const okCareer = a => a === null || (Array.isArray(a) && a.length === 15 && a.every(v => typeof v === "string" && /^[RIASEC]$/.test(v)));

function code(career) {
  if (!career) return null;
  const cnt = { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 };
  career.forEach(t => cnt[t]++);
  return Object.keys(cnt).sort((x, y) => cnt[y] - cnt[x]).slice(0, 3).join("");
}

export async function onRequestPut(context) {
  const user = await currentUser(context);
  if (!user) return json({ error: "Не выполнен вход", code: "auth" }, 401);
  const d = await readJson(context.request);
  if (!d || !("psy" in d) || !("career" in d) || !okPsy(d.psy) || !okCareer(d.career)) return json({ error: "Некорректные ответы теста" }, 400);
  if (d.uid != null && d.uid !== user.id) return json({ error: "Открыт другой аккаунт", code: "other_user" }, 409);
  const c = code(d.career);
  await context.env.DB.prepare(
    `INSERT INTO user_results (user_id, psy, career, code, updated_at) VALUES (?, ?, ?, ?, datetime('now'))
     ON CONFLICT(user_id) DO UPDATE SET psy = excluded.psy, career = excluded.career, code = excluded.code, updated_at = excluded.updated_at`
  ).bind(user.id, d.psy ? JSON.stringify(d.psy) : null, d.career ? JSON.stringify(d.career) : null, c).run();
  if (c) sheetsPush(context, "user", { id: user.id, email: user.email, name: user.name, interest_code: c });
  return json({ ok: true, code: c });
}
