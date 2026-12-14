// GET /api/admin/users?q=&page=1&size=20        — список пользователей (поиск по имени и email)
// GET /api/admin/users?q=&format=csv              — то же самое целиком в CSV (Excel, UTF-8)
import { json } from "../../../server/auth.js";
import { requireAdmin, csvCell } from "../../../server/admin.js";

export async function onRequestGet(context) {
  const auth = await requireAdmin(context);
  if (auth.error) return auth.error;
  const DB = context.env.DB;
  const sp = new URL(context.request.url).searchParams;
  const q = (sp.get("q") || "").trim().slice(0, 100);
  // LIKE в SQLite не различает регистр только для латиницы, поэтому для кириллических имён
  // ищем сразу несколько вариантов запроса: как ввели, строчными, с заглавной, прописными.
  const lc = q.toLowerCase();
  const variants = [q, lc, lc.charAt(0).toUpperCase() + lc.slice(1), q.toUpperCase()]
    .map(v => "%" + v.replace(/[\\%_]/g, m => "\\" + m) + "%");
  const where = q ? "WHERE (email LIKE ?2 ESCAPE '\\' OR " + [1, 2, 3, 4].map(i => `name LIKE ?${i} ESCAPE '\\'`).join(" OR ") + ")" : "";
  const bindQ = (st, ...more) => (q ? st.bind(...variants, ...more) : st.bind(...more));

  if (sp.get("format") === "csv") {
    const { results } = await bindQ(DB.prepare(
      `SELECT id, name, email, role, created_at, last_login_at FROM users ${where} ORDER BY id DESC LIMIT 50000`
    )).all();
    const cols = ["id", "name", "email", "role", "created_at", "last_login_at"];
    const head = ["ID", "Имя", "Email", "Роль", "Регистрация (UTC)", "Последний вход (UTC)"];
    const csv = "﻿" + [head.map(csvCell).join(";")].concat(results.map(r => cols.map(c => csvCell(r[c])).join(";"))).join("\r\n");
    return new Response(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="bolashaqmaman-users-${new Date().toISOString().slice(0, 10)}.csv"`,
        "Cache-Control": "no-store"
      }
    });
  }

  const size = Math.min(100, Math.max(5, parseInt(sp.get("size") || "20", 10) || 20));
  const page = Math.max(1, parseInt(sp.get("page") || "1", 10) || 1);
  const lim = q ? "LIMIT ?5 OFFSET ?6" : "LIMIT ?1 OFFSET ?2";
  const [cnt, rows] = await DB.batch([
    bindQ(DB.prepare(`SELECT COUNT(*) AS n FROM users ${where}`)),
    bindQ(DB.prepare(`SELECT id, name, email, role, created_at, last_login_at FROM users ${where} ORDER BY id DESC ${lim}`), size, (page - 1) * size)
  ]);
  const total = cnt.results[0].n;
  return json({ total, page, size, pages: Math.max(1, Math.ceil(total / size)), users: rows.results });
}
