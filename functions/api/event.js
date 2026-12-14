// POST /api/event {type, sid, payload?} — событие для аналитики.
// Если пользователь вошёл, событие привязывается к его аккаунту (user_id из сессии, не из запроса).
// register и login пишет только сервер, клиент их отправить не может.
import { currentUser, readJson } from "../../server/auth.js";
import { sheetsPush } from "../../server/sheets.js";

const TYPES = new Set([
  "visit", "psy_start", "psy_done", "career_start", "career_done", "results_view", "order_open", "order_sent",
  "page_view", "profession_view", "comparison", "search", "lang"
]);

export async function onRequestPost(context) {
  const { env } = context;
  if (!env.DB) return new Response(null, { status: 204 });
  const d = await readJson(context.request);
  if (!d) return new Response(null, { status: 400 });
  const type = String(d.type || "");
  if (!TYPES.has(type)) return new Response(null, { status: 400 });
  const sid = String(d.sid || "").replace(/[^a-z0-9]/gi, "").slice(0, 16);
  const payload = d.payload == null ? null : (String(d.payload).replace(/[\u0000-\u001f<>]/g, " ").replace(/\s+/g, " ").trim().slice(0, 120) || null);
  const user = await currentUser(context);
  await env.DB.prepare("INSERT INTO events (type, sid, user_id, payload) VALUES (?, ?, ?, ?)")
    .bind(type, sid, user ? user.id : null, payload).run();
  if (!user || user.role !== "admin") sheetsPush(context, "event", { type, user_id: user ? user.id : "", email: user ? user.email : "", payload: payload || "", sid });
  return new Response(null, { status: 204 });
}
