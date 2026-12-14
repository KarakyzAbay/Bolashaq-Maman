// Заявки и воронка тестов (перенесено из старой админки с ключом ADMIN_KEY, теперь — по роли admin).
// GET  /api/admin/leads?days=30    — заявки + воронка по уникальным сессиям браузера
// POST /api/admin/leads {id, status} — сменить статус заявки
import { json, readJson } from "../../../server/auth.js";
import { requireAdmin, periodDays } from "../../../server/admin.js";
import { sheetsPush } from "../../../server/sheets.js";

const STATUSES = new Set(["new", "contacted", "paid", "done", "rejected"]);

export async function onRequestGet(context) {
  const auth = await requireAdmin(context);
  if (auth.error) return auth.error;
  const DB = context.env.DB;
  const days = periodDays(context.request.url);
  const since = `-${days} days`;
  const [leads, funnel] = await DB.batch([
    DB.prepare("SELECT * FROM leads WHERE created_at >= datetime('now', ?) ORDER BY id DESC LIMIT 1000").bind(since),
    DB.prepare("SELECT type, COUNT(*) AS n, COUNT(DISTINCT sid) AS u FROM events WHERE created_at >= datetime('now', ?) GROUP BY type").bind(since)
  ]);
  return json({ days, leads: leads.results, funnel: funnel.results });
}

export async function onRequestPost(context) {
  const auth = await requireAdmin(context);
  if (auth.error) return auth.error;
  const d = await readJson(context.request);
  if (!d || !STATUSES.has(d.status) || !Number.isInteger(d.id)) return json({ error: "Некорректные данные" }, 400);
  await context.env.DB.prepare("UPDATE leads SET status = ? WHERE id = ?").bind(d.status, d.id).run();
  sheetsPush(context, "lead", { id: d.id, status: d.status });
  return json({ ok: true });
}
