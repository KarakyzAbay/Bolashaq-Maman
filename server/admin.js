// Проверка роли для /api/admin/*. Middleware уже отсекает чужих, но каждый обработчик
// проверяет роль ещё раз сам — на случай, если маршрут окажется вне middleware.
import { currentUser, json } from "./auth.js";

export async function requireAdmin(context) {
  const u = await currentUser(context);
  if (!u) return { error: json({ error: "Не выполнен вход" }, 401) };
  if (u.role !== "admin") return { error: json({ error: "Доступ только для администратора" }, 403) };
  if (!context.env.DB) return { error: json({ error: "База данных не подключена" }, 503) };
  return { user: u };
}

export function periodDays(url, def = 30) {
  const n = parseInt(new URL(url).searchParams.get("days") || String(def), 10);
  return Math.min(365, Math.max(1, Number.isFinite(n) ? n : def));
}

// Защита CSV от формул Excel и экранирование кавычек.
export function csvCell(v) {
  let t = String(v ?? "");
  if (/^[=+\-@\t\r]/.test(t)) t = "'" + t;
  return '"' + t.replace(/"/g, '""') + '"';
}
