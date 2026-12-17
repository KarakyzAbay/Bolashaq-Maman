// POST /api/auth/login {email, password} — вход. Админа перенаправляет на /admin.
import {
  json, readJson, normEmail, EMAIL_RE, hashPassword, verifyPassword, safeEqual, createSession, sessionCookie,
  clientKey, attemptsCount, addAttempt, clearAttempts, adminEmail, ensureAdmin, logEvent, nowSec
} from "../../../server/auth.js";
import { sheetsPush } from "../../../server/sheets.js";

const WRONG = "Неверный email или пароль";
const WINDOW = 15 * 60;            // окно rate limit — 15 минут
const MAX_PER_EMAIL = 5;           // неудачных попыток на один email
const MAX_PER_IP = 20;             // неудачных попыток с одного IP
const DUMMY_SALT = "00112233445566778899aabbccddeeff";

export async function onRequestPost(context) {
  const { request, env } = context;
  if (!env.DB) return json({ error: "База данных не подключена. Попробуйте позже." }, 503);
  const d = await readJson(request);
  if (!d) return json({ error: "Некорректный запрос" }, 400);
  const email = normEmail(d.email), password = String(d.password ?? "");
  if (!EMAIL_RE.test(email)) return json({ error: "Введите корректный email", fields: { email: "Введите корректный email" } }, 400);
  if (!password || password.length > 128) return json({ error: WRONG }, 401);

  const ipKey = "ip:" + await clientKey(request), emailKey = "email:" + email;
  if (await attemptsCount(env, emailKey, WINDOW) >= MAX_PER_EMAIL || await attemptsCount(env, ipKey, WINDOW) >= MAX_PER_IP) {
    return json({ error: "Слишком много попыток входа. Попробуйте через 15 минут." }, 429);
  }

  const isAdminEmail = email === adminEmail(env);
  if (isAdminEmail) await ensureAdmin(env);

  const u = await env.DB.prepare("SELECT id, name, email, role, password_hash, salt FROM users WHERE email = ?").bind(email).first();
  let ok = false;
  if (u) ok = await verifyPassword(password, u.password_hash, u.salt);
  else await hashPassword(password, DUMMY_SALT); // одинаковое время ответа, есть аккаунт или нет

  // Пароль админа берётся из секрета ADMIN_PASSWORD: если секрет сменили — обновляем хеш.
  if (!ok && u && u.role === "admin" && isAdminEmail && String(env.ADMIN_PASSWORD || "").length >= 8 && safeEqual(password, env.ADMIN_PASSWORD)) {
    const { hash, salt } = await hashPassword(password);
    await env.DB.prepare("UPDATE users SET password_hash = ?, salt = ? WHERE id = ?").bind(hash, salt, u.id).run();
    ok = true;
  }

  if (!ok) {
    await addAttempt(env, ipKey, emailKey);
    return json({ error: WRONG }, 401);
  }

  await clearAttempts(env, emailKey);
  await env.DB.batch([
    env.DB.prepare("UPDATE users SET last_login_at = datetime('now') WHERE id = ?").bind(u.id),
    env.DB.prepare("DELETE FROM sessions WHERE expires_at < ?").bind(nowSec())
  ]);
  const token = await createSession(env, u.id);
  await logEvent(env, { type: "login", userId: u.id });
  if (u.role !== "admin") {
    sheetsPush(context, "user", { id: u.id, name: u.name, email: u.email, role: u.role, last_login_at: new Date().toISOString() });
    sheetsPush(context, "event", { type: "login", user_id: u.id, email: u.email });
  }
  return json(
    { ok: true, user: { id: u.id, name: u.name, email: u.email, role: u.role }, redirect: u.role === "admin" ? "/admin" : "/app" },
    200, { "Set-Cookie": sessionCookie(token) }
  );
}
