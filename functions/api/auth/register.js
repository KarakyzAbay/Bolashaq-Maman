// POST /api/auth/register {name, email, password, consent} — регистрация и автоматический вход.
import {
  json, readJson, normEmail, EMAIL_RE, hashPassword, createSession, sessionCookie,
  clientKey, attemptsCount, addAttempt, adminEmail, logEvent
} from "../../../server/auth.js";
import { sheetsPush } from "../../../server/sheets.js";

const TAKEN = "Этот email уже зарегистрирован. Войдите в аккаунт.";

export async function onRequestPost(context) {
  const { request, env } = context;
  if (!env.DB) return json({ error: "База данных не подключена. Попробуйте позже." }, 503);
  const d = await readJson(request);
  if (!d) return json({ error: "Некорректный запрос" }, 400);

  const name = String(d.name ?? "").replace(/[<>]/g, "").replace(/\s+/g, " ").trim().slice(0, 60);
  const email = normEmail(d.email);
  const password = String(d.password ?? "");

  const fields = {};
  if (name.length < 2) fields.name = "Введите имя — минимум 2 символа";
  if (!EMAIL_RE.test(email) || email.length > 254) fields.email = "Введите корректный email, например aruzhan@mail.kz";
  if (password.length < 8) fields.password = "Пароль должен быть не короче 8 символов";
  else if (password.length > 128) fields.password = "Пароль слишком длинный — максимум 128 символов";
  if (d.consent !== true) fields.consent = "Нужно согласие с политикой конфиденциальности";
  if (Object.keys(fields).length) return json({ error: Object.values(fields)[0], fields }, 400);

  const key = "reg:" + await clientKey(request);
  if (await attemptsCount(env, key, 3600) >= 10) {
    return json({ error: "Слишком много регистраций с этого устройства. Попробуйте через час." }, 429);
  }

  // Email администратора нельзя занять через публичную регистрацию.
  if (email === adminEmail(env)) return json({ error: TAKEN, fields: { email: TAKEN } }, 409);
  if (await env.DB.prepare("SELECT 1 FROM users WHERE email = ?").bind(email).first()) {
    return json({ error: TAKEN, fields: { email: TAKEN } }, 409);
  }

  const { hash, salt } = await hashPassword(password);
  let userId;
  try {
    const r = await env.DB.prepare(
      "INSERT INTO users (email, name, password_hash, salt, role, last_login_at) VALUES (?, ?, ?, ?, 'user', datetime('now'))"
    ).bind(email, name, hash, salt).run();
    userId = r.meta.last_row_id;
  } catch (e) {
    if (/UNIQUE/i.test(String(e && e.message))) return json({ error: TAKEN, fields: { email: TAKEN } }, 409);
    throw e;
  }

  await addAttempt(env, key);
  const token = await createSession(env, userId);
  const src = ["home", "school", "parents", "students"].includes(d.src) ? d.src : null; // с какого лендинга пришёл
  await logEvent(env, { type: "register", userId, payload: src });
  const now = new Date().toISOString();
  sheetsPush(context, "user", { id: userId, name, email, role: "user", created_at: now, last_login_at: now });
  sheetsPush(context, "event", { type: "register", user_id: userId, email, payload: src || "" });
  return json({ ok: true, user: { id: userId, name, email, role: "user" }, redirect: "/app" }, 201, { "Set-Cookie": sessionCookie(token) });
}
