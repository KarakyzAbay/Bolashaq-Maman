// Общие серверные функции: пароли, сессии, cookie, rate limit, события.
// Лежит вне папки functions/, чтобы Cloudflare Pages не превратил файл в маршрут.

export const SESSION_COOKIE = "bm_session";
export const SESSION_DAYS = 7;
const PBKDF2_ITERATIONS = 100000; // максимум, который поддерживает WebCrypto в Workers
const enc = new TextEncoder();

export const EMAIL_RE = /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]{2,}$/;
export const normEmail = v => String(v ?? "").trim().toLowerCase();
export const nowSec = () => Math.floor(Date.now() / 1000);

const toHex = buf => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join("");
const fromHex = h => new Uint8Array(String(h).match(/../g).map(x => parseInt(x, 16)));

export function json(obj, status = 200, headers = {}) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...headers }
  });
}

// Сравнение строк за постоянное время (не выдаёт длину совпавшего префикса).
export function safeEqual(a, b) {
  a = String(a ?? ""); b = String(b ?? "");
  let diff = a.length ^ b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i++) diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  return diff === 0;
}

export async function sha256(s) {
  return toHex(await crypto.subtle.digest("SHA-256", enc.encode(String(s))));
}

export async function hashPassword(password, saltHex) {
  const salt = saltHex ? fromHex(saltHex) : crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey("raw", enc.encode(String(password)), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations: PBKDF2_ITERATIONS }, key, 256);
  return { hash: toHex(bits), salt: saltHex || toHex(salt) };
}

export async function verifyPassword(password, hash, salt) {
  if (!hash || !salt) return false;
  const r = await hashPassword(password, salt);
  return safeEqual(r.hash, hash);
}

/* ---------- cookie и сессии ---------- */
function readCookie(request, name) {
  const header = request.headers.get("Cookie") || "";
  for (const part of header.split(/;\s*/)) {
    const i = part.indexOf("=");
    if (i > 0 && part.slice(0, i) === name) return part.slice(i + 1);
  }
  return "";
}

export const sessionCookie = token =>
  `${SESSION_COOKIE}=${token}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${SESSION_DAYS * 86400}`;
export const clearSessionCookie = `${SESSION_COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`;

function newToken() {
  const raw = crypto.getRandomValues(new Uint8Array(32));
  return btoa(String.fromCharCode(...raw)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export async function createSession(env, userId) {
  const token = newToken();
  await env.DB.prepare("INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)")
    .bind(await sha256(token), userId, nowSec() + SESSION_DAYS * 86400).run();
  return token;
}

// Текущий пользователь по cookie. Результат кешируется в context.data на время запроса.
export async function currentUser(context) {
  const data = context.data || {};
  if ("user" in data) return data.user;
  let user = null;
  const token = readCookie(context.request, SESSION_COOKIE);
  if (token && /^[A-Za-z0-9_-]{30,64}$/.test(token) && context.env.DB) {
    user = await context.env.DB.prepare(
      "SELECT u.id, u.email, u.name, u.role FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token_hash = ? AND s.expires_at > ?"
    ).bind(await sha256(token), nowSec()).first();
  }
  data.user = user || null;
  return data.user;
}

export async function destroySession(context) {
  const token = readCookie(context.request, SESSION_COOKIE);
  if (token && context.env.DB) {
    await context.env.DB.prepare("DELETE FROM sessions WHERE token_hash = ?").bind(await sha256(token)).run();
  }
}

/* ---------- ограничение числа попыток ---------- */
export async function clientKey(request) {
  const ip = request.headers.get("CF-Connecting-IP") || "local";
  return (await sha256("bm-ip:" + ip)).slice(0, 32); // IP в открытом виде не храним
}

export async function attemptsCount(env, key, windowSec) {
  const r = await env.DB.prepare("SELECT COUNT(*) AS n FROM auth_attempts WHERE key = ? AND created_at > ?")
    .bind(key, nowSec() - windowSec).first();
  return (r && r.n) || 0;
}

export async function addAttempt(env, ...keys) {
  const t = nowSec();
  await env.DB.batch([
    ...keys.map(k => env.DB.prepare("INSERT INTO auth_attempts (key, created_at) VALUES (?, ?)").bind(k, t)),
    env.DB.prepare("DELETE FROM auth_attempts WHERE created_at < ?").bind(t - 86400)
  ]);
}

export async function clearAttempts(env, key) {
  await env.DB.prepare("DELETE FROM auth_attempts WHERE key = ?").bind(key).run();
}

/* ---------- администратор из секретов ADMIN_EMAIL / ADMIN_PASSWORD ---------- */
export const adminEmail = env => {
  const e = normEmail(env.ADMIN_EMAIL);
  return EMAIL_RE.test(e) ? e : "";
};

// Создаёт (или восстанавливает) учётную запись админа. Вызывается при входе на ADMIN_EMAIL.
export async function ensureAdmin(env) {
  const email = adminEmail(env), pw = String(env.ADMIN_PASSWORD || "");
  if (!email || pw.length < 8) return;
  const row = await env.DB.prepare("SELECT id, role FROM users WHERE email = ?").bind(email).first();
  if (row && row.role === "admin") return;
  const { hash, salt } = await hashPassword(pw);
  if (!row) {
    await env.DB.prepare("INSERT INTO users (email, name, password_hash, salt, role) VALUES (?, 'Администратор', ?, ?, 'admin')")
      .bind(email, hash, salt).run();
  } else {
    // Кто-то занял этот email обычной регистрацией до установки секретов — забираем аккаунт.
    await env.DB.batch([
      env.DB.prepare("UPDATE users SET role = 'admin', password_hash = ?, salt = ? WHERE id = ?").bind(hash, salt, row.id),
      env.DB.prepare("DELETE FROM sessions WHERE user_id = ?").bind(row.id)
    ]);
  }
}

/* ---------- события ---------- */
export async function logEvent(env, { type, userId = null, sid = "", payload = null }) {
  if (!env.DB) return;
  await env.DB.prepare("INSERT INTO events (type, sid, user_id, payload) VALUES (?, ?, ?, ?)")
    .bind(type, sid || "", userId, payload).run();
}

export async function readJson(request) {
  try { return await request.json(); } catch { return null; }
}
