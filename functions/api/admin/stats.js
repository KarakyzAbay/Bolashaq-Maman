// GET /api/admin/stats?days=30 — аналитика для админ-панели. Все цифры — из базы.
// Время в базе хранится в UTC, дни считаются по времени Казахстана (UTC+5).
import { json } from "../../../server/auth.js";
import { requireAdmin, periodDays } from "../../../server/admin.js";

const TZ = "+5 hours";
const KZ_TODAY_START = `datetime(date('now', '${TZ}'), '-5 hours')`;
const PERIOD_START = `datetime(date('now', '${TZ}', ?), '-5 hours')`; // ? = '-(days-1) days'
const NOT_ADMIN = "(e.user_id IS NULL OR e.user_id NOT IN (SELECT id FROM users WHERE role = 'admin'))";

export async function onRequestGet(context) {
  const auth = await requireAdmin(context);
  if (auth.error) return auth.error;
  const DB = context.env.DB;
  const days = periodDays(context.request.url);
  const shift = `-${days - 1} days`;

  const top = type => DB.prepare(
    `SELECT e.payload AS k, COUNT(*) AS n, COUNT(DISTINCT COALESCE('u' || e.user_id, 's' || e.sid)) AS u
     FROM events e WHERE e.type = ? AND e.payload IS NOT NULL AND e.created_at >= ${PERIOD_START} AND ${NOT_ADMIN}
     GROUP BY e.payload ORDER BY n DESC, k LIMIT ?`
  ).bind(type, shift, type === "search" ? 15 : 10);

  const [cards, chart, profs, cmps, searches, funnel, period] = await DB.batch([
    DB.prepare(`SELECT
      (SELECT COUNT(*) FROM users WHERE role = 'user') AS total,
      (SELECT COUNT(*) FROM users WHERE role = 'user' AND created_at >= ${KZ_TODAY_START}) AS today,
      (SELECT COUNT(*) FROM users WHERE role = 'user' AND created_at >= datetime('now', '-7 days')) AS d7,
      (SELECT COUNT(*) FROM users WHERE role = 'user' AND created_at >= datetime('now', '-30 days')) AS d30,
      (SELECT COUNT(DISTINCT e.user_id) FROM events e JOIN users u ON u.id = e.user_id AND u.role = 'user'
         WHERE e.created_at >= ${KZ_TODAY_START}) AS dau,
      (SELECT COUNT(DISTINCT e.user_id) FROM events e JOIN users u ON u.id = e.user_id AND u.role = 'user'
         WHERE e.created_at >= datetime('now', '-7 days')) AS wau`),
    DB.prepare(`SELECT date(created_at, '${TZ}') AS day, COUNT(*) AS n FROM users
      WHERE role = 'user' AND created_at >= ${PERIOD_START} GROUP BY day ORDER BY day`).bind(shift),
    top("profession_view"),
    top("comparison"),
    top("search"),
    DB.prepare(`SELECT COUNT(*) AS registered,
      SUM(EXISTS (SELECT 1 FROM events e WHERE e.user_id = u.id AND e.type = 'profession_view')) AS viewed,
      SUM(EXISTS (SELECT 1 FROM events e WHERE e.user_id = u.id AND e.type = 'profession_view')
          AND EXISTS (SELECT 1 FROM events e WHERE e.user_id = u.id AND e.type = 'comparison')) AS compared
      FROM users u WHERE u.role = 'user' AND u.created_at >= ${PERIOD_START}`).bind(shift),
    DB.prepare(`SELECT COUNT(*) AS events, COUNT(DISTINCT e.user_id) AS active FROM events e
      WHERE e.created_at >= ${PERIOD_START} AND ${NOT_ADMIN}`).bind(shift)
  ]);

  // Ряд по дням без пропусков: дни без регистраций — нули.
  const byDay = Object.fromEntries(chart.results.map(r => [r.day, r.n]));
  const series = [];
  const kzNow = Date.now() + 5 * 3600 * 1000;
  for (let i = days - 1; i >= 0; i--) {
    const day = new Date(kzNow - i * 86400000).toISOString().slice(0, 10);
    series.push({ day, n: byDay[day] || 0 });
  }

  const f = funnel.results[0] || {};
  return json({
    days,
    generated_at: new Date().toISOString(),
    cards: cards.results[0],
    chart: series,
    professions: profs.results.map(r => ({ id: r.k, n: r.n, u: r.u })),
    comparisons: cmps.results.map(r => ({ ids: String(r.k).split("|"), n: r.n, u: r.u })),
    searches: searches.results.map(r => ({ q: r.k, n: r.n, u: r.u })),
    funnel: { registered: f.registered || 0, viewed: f.viewed || 0, compared: f.compared || 0 },
    period: period.results[0]
  });
}
