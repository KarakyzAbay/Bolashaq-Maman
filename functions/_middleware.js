// Охрана страниц и API. Работает только на маршрутах из site/_routes.json
// (страницы /, /login, /app, /admin и всё под /api/), статика идёт мимо.
//   /, /login        — вошедших отправляет в приложение (админа — в /admin)
//   /app             — только для вошедших, иначе редирект на /
//   /admin           — только role = admin: гость → /, обычный пользователь → 403
//   /api/admin/*     — только role = admin: 401 / 403 в JSON
import { currentUser, json } from "../server/auth.js";

// Лендинги — отдельный сайт. Ему можно только отправить заявку и событие статистики; cookie браузер туда не прикладывает.
const LANDING = "https://bolashaqmaman-landing.pages.dev", LANDING_API = new Set(["/api/lead", "/api/event"]);
function fromLanding(request, url, p) {
  const origin = request.headers.get("Origin");
  if (!origin || !LANDING_API.has(p)) return null;
  return origin === LANDING || (url.hostname === "localhost" && origin === "http://localhost:8789") ? origin : null;
}
const cors = (res, origin) => {
  const out = new Response(res.body, res);
  out.headers.set("Access-Control-Allow-Origin", origin);
  out.headers.append("Vary", "Origin");
  return out;
};

const home = u => (u.role === "admin" ? "/admin" : "/app");
const redirect = to => new Response(null, { status: 302, headers: { Location: to, "Cache-Control": "no-store" } });

const FORBIDDEN_HTML = `<!DOCTYPE html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Нет доступа — BolashaqMaman</title><link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="stylesheet" href="/css/style.css?v=20"></head>
<body><main class="auth-wrap"><div class="card auth-card center"><div style="font-size:52px">🔒</div><h1 style="font-size:28px">Нет доступа</h1>
<p class="muted" style="font-size:17px">Эта страница доступна только администраторам BolashaqMaman.</p>
<a class="btn btn-primary btn-lg btn-block" href="/app">Вернуться в приложение</a></div></main></body></html>`;

function normalize(pathname) {
  let p = pathname.replace(/\/+$/, "") || "/";
  p = p.replace(/\.html$/, "");
  return p === "/index" ? "/" : p;
}

export async function onRequest(context) {
  const { request } = context;
  const url = new URL(request.url);
  const p = normalize(url.pathname);

  const landing = fromLanding(request, url, p);
  if (landing && request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: { "Access-Control-Allow-Origin": landing, "Access-Control-Allow-Methods": "POST", "Access-Control-Allow-Headers": "Content-Type", "Access-Control-Max-Age": "86400", "Vary": "Origin" } });
  }
  if (landing && request.method === "POST") return cors(await context.next(), landing);

  // Изменяющие запросы к API принимаем только со своего сайта (дополнительно к SameSite=Lax).
  if (p.startsWith("/api/") && !["GET", "HEAD", "OPTIONS"].includes(request.method)) {
    const origin = request.headers.get("Origin");
    if (origin && origin !== url.origin) return json({ error: "Запрос с чужого сайта отклонён" }, 403);
  }

  if (p === "/" || p === "/login") {
    const u = await currentUser(context);
    if (u) return redirect(home(u));
  } else if (p === "/app") {
    if (!(await currentUser(context))) return redirect("/");
  } else if (p === "/admin") {
    const u = await currentUser(context);
    if (!u) return redirect("/");
    if (u.role !== "admin") {
      return new Response(FORBIDDEN_HTML, { status: 403, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
    }
  } else if (p.startsWith("/api/me/")) {
    if (!(await currentUser(context))) return json({ error: "Не выполнен вход", code: "auth" }, 401);
  } else if (p === "/api/admin" || p.startsWith("/api/admin/")) {
    const u = await currentUser(context);
    if (!u) return json({ error: "Не выполнен вход" }, 401);
    if (u.role !== "admin") return json({ error: "Доступ только для администратора" }, 403);
  }

  const res = await context.next();
  if (p === "/" || p === "/login" || p === "/app" || p === "/admin") {
    // Страницы зависят от входа — не кешируем, чтобы после выхода не показать чужую копию.
    const out = new Response(res.body, res);
    out.headers.set("Cache-Control", "no-store");
    return out;
  }
  return res;
}
