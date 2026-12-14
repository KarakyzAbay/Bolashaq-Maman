/* Админ-панель: все данные — из /api/admin/* (сервер проверяет роль admin на каждом запросе). */
(function () {
"use strict";
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const PMAP = Object.fromEntries((window.PROF || []).map(p => [p.id, p]));
const num = n => Number(n || 0).toLocaleString("ru-RU");
const plural = (n, f) => { const a = Math.abs(n) % 100, b = a % 10; return f[a > 10 && a < 20 ? 2 : b === 1 ? 0 : b >= 2 && b <= 4 ? 1 : 2]; };
const pct = (a, b) => (b ? Math.round(a / b * 100) : 0);
const TZ = "Asia/Almaty";
// В базе время в UTC вида «2026-12-12 09:54:11» — показываем по времени Казахстана.
const fmtDate = s => s ? new Date(String(s).replace(" ", "T") + "Z").toLocaleString("ru-RU", { timeZone: TZ, day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "—";
const dayLabel = d => d.slice(8, 10) + "." + d.slice(5, 7);

const state = { days: 30, page: 1, q: "", leads: [] };

let toastT;
function toast(msg) { const t = $("#toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("show"), 2600); }

async function api(url, opts) {
  const r = await fetch(url, Object.assign({ cache: "no-store", headers: { Accept: "application/json" } }, opts || {}));
  if (r.status === 401) { location.replace("/"); throw new Error("Сессия истекла — войдите снова"); }
  const data = await r.json().catch(() => ({}));
  if (r.status === 403) throw new Error("Нет доступа: нужна роль администратора");
  if (!r.ok) throw new Error(data.error || "Сервер ответил ошибкой " + r.status);
  return data;
}
const loading = el => { el.innerHTML = '<div class="skel" aria-busy="true"><span></span><span></span><span></span></div>'; };
function fail(el, err, retry) {
  el.innerHTML = `<div class="err-box" role="alert"><span>Не удалось загрузить: ${esc(err.message || err)}</span><button class="btn btn-light btn-sm" type="button">Повторить</button></div>`;
  el.querySelector("button").addEventListener("click", retry);
}
const empty = text => `<p class="muted" style="margin:0">${esc(text)}</p>`;

/* ---------- карточки ---------- */
function renderKpis(c) {
  const items = [
    ["Всего пользователей", c.total], ["Новые сегодня", c.today], ["Новые за 7 дней", c.d7],
    ["Новые за 30 дней", c.d30], ["Активные сегодня (DAU)", c.dau], ["Активные за 7 дней (WAU)", c.wau]
  ];
  $("#kpis").innerHTML = items.map(([l, v]) => `<div class="fact kpi"><div class="fl">${l}</div><div class="fv">${num(v)}</div></div>`).join("");
}

/* ---------- график регистраций (чистый SVG) ---------- */
function niceMax(m) { if (m <= 4) return Math.max(1, m); const p = Math.pow(10, Math.floor(Math.log10(m))); for (const k of [1, 2, 2.5, 5, 10]) if (k * p >= m) return Math.ceil(k * p); return m; }
function renderChart(series) {
  // Ширина SVG = ширина карточки, чтобы подписи оставались читаемыми и на телефоне.
  const W = Math.max(300, Math.round($("#chart").clientWidth || 760)), H = W < 500 ? 200 : 250, pl = 36, pr = 8, pt = 14, pb = 30, iw = W - pl - pr, ih = H - pt - pb, n = series.length;
  const total = series.reduce((s, d) => s + d.n, 0);
  const top = niceMax(Math.max(1, ...series.map(d => d.n)));
  const ticks = top >= 2 ? [0, Math.round(top / 2), top] : [0, top];
  const bw = iw / n, gap = Math.min(8, bw * 0.28), every = Math.max(1, Math.ceil(n / Math.max(3, Math.floor(iw / 64))));
  let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Регистрации по дням: всего ${total}">`;
  ticks.forEach(t => { const y = pt + ih - t / top * ih; svg += `<line x1="${pl}" x2="${W - pr}" y1="${y}" y2="${y}"/><text x="${pl - 8}" y="${y + 4}" text-anchor="end">${t}</text>`; });
  series.forEach((d, i) => {
    const h = d.n / top * ih, x = pl + i * bw + gap / 2, y = pt + ih - h;
    const tip = `${d.day.split("-").reverse().join(".")}: ${d.n} ${plural(d.n, ["регистрация", "регистрации", "регистраций"])}`;
    svg += `<g><rect class="hit" x="${pl + i * bw}" y="${pt}" width="${bw}" height="${ih}"><title>${tip}</title></rect>`;
    if (d.n) svg += `<rect class="bar-r" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${Math.max(1, bw - gap).toFixed(1)}" height="${h.toFixed(1)}" rx="${Math.min(4, (bw - gap) / 2).toFixed(1)}"><title>${tip}</title></rect>`;
    if (n === 1 || i % every === (n - 1) % every) svg += `<text x="${(pl + i * bw + bw / 2).toFixed(1)}" y="${H - 9}" text-anchor="middle">${n === 1 ? "Сегодня" : dayLabel(d.day)}</text>`;
    svg += "</g>";
  });
  svg += "</svg>";
  $("#chart").innerHTML = svg + `<p class="small muted" style="margin:8px 0 0">За период: <b>${num(total)}</b> ${plural(total, ["регистрация", "регистрации", "регистраций"])}${total ? "" : " — пока никто не зарегистрировался"}.</p>`;
}

/* ---------- топы и воронка ---------- */
function topList(rows, label, unit) {
  if (!rows.length) return empty("Пока нет данных за этот период.");
  const max = rows[0].n || 1;
  return `<div class="toplist">${rows.map((r, i) => `<div class="toprow"><span class="tn">${i + 1}</span><div class="tl-body"><div class="tl-label">${label(r)}</div><div class="bar"><span style="width:${Math.max(3, r.n / max * 100)}%"></span></div></div><span class="tv" title="${num(r.u)} ${plural(r.u, ["уникальный пользователь", "уникальных пользователя", "уникальных пользователей"])}">${num(r.n)}<small>${unit}</small></span></div>`).join("")}</div>`;
}
const profName = id => { const p = PMAP[id]; return p ? `${p.emoji} ${esc(p.name)}` : esc(id); };
function renderBehavior(s) {
  $("#topProfs").innerHTML = topList(s.professions, r => `<a href="/app#/p/${encodeURIComponent(r.id)}" target="_blank" rel="noopener">${profName(r.id)}</a>`, "просм.");
  $("#topCmp").innerHTML = topList(s.comparisons, r => r.ids.map(profName).join(' <span class="muted">vs</span> '), "раз");
  $("#topSearch").innerHTML = topList(s.searches, r => "«" + esc(r.q) + "»", "раз");
  const f = s.funnel, steps = [["Зарегистрировались", f.registered], ["Открыли хотя бы одну профессию", f.viewed], ["Сравнили профессии", f.compared]];
  $("#funnel").innerHTML = f.registered
    ? `<div class="funnel">${steps.map(([l, v], i) => `<div class="fstep"><div class="fhead"><b>${l}</b><span>${num(v)}${i ? ` · ${pct(v, steps[i - 1][1])}% от пред. шага` : ""}</span></div><div class="bar"><span style="width:${Math.max(2, pct(v, f.registered))}%"></span></div></div>`).join("")}</div>
       <p class="small muted" style="margin:12px 0 0">Конверсия регистрация → сравнение: <b>${pct(f.compared, f.registered)}%</b>. Считаются пользователи, зарегистрированные за выбранный период.</p>`
    : empty("За этот период регистраций нет — воронка появится после первых пользователей.");
}

async function loadStats() {
  ["#chart", "#topProfs", "#topCmp", "#topSearch", "#funnel"].forEach(s => loading($(s)));
  if (!$("#kpis").children.length || $("#kpis .err-box")) loading($("#kpis"));
  $("#chartTitle").textContent = state.days === 1 ? "Регистрации сегодня" : `Регистрации по дням — последние ${state.days} ${plural(state.days, ["день", "дня", "дней"])}`;
  try {
    const s = await api("/api/admin/stats?days=" + state.days);
    renderKpis(s.cards); lastChart = s.chart; renderChart(s.chart); renderBehavior(s);
    $("#updatedAt").textContent = "Обновлено: " + new Date(s.generated_at).toLocaleString("ru-RU", { timeZone: TZ }) + ` · событий за период: ${num(s.period.events)}, активных пользователей: ${num(s.period.active)}`;
  } catch (e) {
    ["#kpis", "#chart", "#topProfs", "#topCmp", "#topSearch", "#funnel"].forEach(sel => fail($(sel), e, loadStats));
  }
}

/* ---------- пользователи ---------- */
async function loadUsers() {
  const el = $("#users"); loading(el);
  const qs = new URLSearchParams({ page: state.page, size: 20 }); if (state.q) qs.set("q", state.q);
  $("#csvBtn").href = "/api/admin/users?format=csv" + (state.q ? "&q=" + encodeURIComponent(state.q) : "");
  try {
    const d = await api("/api/admin/users?" + qs);
    $("#usersTotal").textContent = num(d.total);
    if (!d.users.length) { el.innerHTML = empty(state.q ? "Никого не нашлось по запросу «" + state.q + "»." : "Пользователей пока нет."); return; }
    el.innerHTML = `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Имя</th><th>Email</th><th>Регистрация</th><th>Последний вход</th></tr></thead><tbody>${d.users.map(u => `<tr><td><b>${esc(u.name)}</b>${u.role === "admin" ? ' <span class="badge b-accent">админ</span>' : ""}</td><td>${esc(u.email)}</td><td>${fmtDate(u.created_at)}</td><td>${fmtDate(u.last_login_at)}</td></tr>`).join("")}</tbody></table></div>
      <div class="pager"><button class="btn btn-light btn-sm" data-page="${d.page - 1}" ${d.page <= 1 ? "disabled" : ""}>← Назад</button><span class="small muted">Страница ${d.page} из ${d.pages}</span><button class="btn btn-light btn-sm" data-page="${d.page + 1}" ${d.page >= d.pages ? "disabled" : ""}>Вперёд →</button></div>`;
    el.querySelectorAll("[data-page]").forEach(b => b.addEventListener("click", () => { state.page = +b.dataset.page; loadUsers(); }));
  } catch (e) { fail(el, e, loadUsers); }
}

/* ---------- заявки (перенесено из старой админки) ---------- */
const ST = { new: "Новая", contacted: "Связались", paid: "Оплачено", done: "Оказано", rejected: "Отказ" };
const STEPS = [["visit", "Посетители"], ["psy_start", "Начали психотест"], ["psy_done", "Прошли психотест"], ["career_start", "Начали профтест"], ["career_done", "Прошли профтест"], ["results_view", "Смотрели результаты"], ["order_open", "Открыли форму заявки"], ["order_sent", "Отправили заявку"]];
async function loadLeads() {
  const el = $("#leads"); loading(el);
  try {
    const d = await api("/api/admin/leads?days=" + state.days);
    state.leads = d.leads;
    const U = t => (d.funnel.find(x => x.type === t) || {}).u || 0, base = U("visit") || 1;
    const paid = d.leads.filter(l => l.status === "paid" || l.status === "done").length;
    el.innerHTML = `<div class="bars">${STEPS.map(([t, l]) => `<div class="bar-row"><span>${l}</span><div class="bar"><span style="width:${pct(U(t), base)}%"></span></div><span class="pct">${U(t)}</span></div>`).join("")}</div>
      <p class="small muted" style="margin:12px 0 18px">Уникальные сессии браузера за период. Визит → профтест: <b>${pct(U("career_done"), base)}%</b> · визит → заявка: <b>${(d.leads.length / base * 100).toFixed(1)}%</b> · заявка → оплата: <b>${pct(paid, d.leads.length)}%</b></p>
      ${d.leads.length ? `<div class="tbl-wrap"><table class="tbl" style="min-width:760px"><thead><tr><th>Дата</th><th>Имя</th><th>Телефон</th><th>Тариф</th><th>Статус</th></tr></thead><tbody>${d.leads.map(l => `<tr><td>${fmtDate(l.created_at)}</td><td><b>${esc(l.name)}</b><br><span class="tiny">${esc(l.grade)}${l.code ? " · " + esc(l.code) : ""}</span></td><td><a href="https://wa.me/${esc(String(l.phone).replace(/\D/g, ""))}" target="_blank" rel="noopener">${esc(l.phone)}</a></td><td>${esc(l.plan)}${l.extra ? '<br><span class="tiny">' + esc(l.extra) + "</span>" : ""}</td><td><select class="select" style="height:40px" data-lead="${Number(l.id)}" aria-label="Статус заявки">${Object.entries(ST).map(([k, v]) => `<option value="${k}" ${l.status === k ? "selected" : ""}>${v}</option>`).join("")}</select></td></tr>`).join("")}</tbody></table></div>` : empty("Заявок за этот период нет.")}`;
    el.querySelectorAll("[data-lead]").forEach(sel => sel.addEventListener("change", async () => {
      try { await api("/api/admin/leads", { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify({ id: +sel.dataset.lead, status: sel.value }) }); toast("Статус обновлён"); }
      catch (e) { toast(e.message); loadLeads(); }
    }));
  } catch (e) { fail(el, e, loadLeads); }
}
function leadsCsv() {
  if (!state.leads.length) { toast("Заявок за период нет"); return; }
  const cell = v => { let t = String(v == null ? "" : v); if (/^[=+\-@\t\r]/.test(t)) t = "'" + t; return '"' + t.replace(/"/g, '""') + '"'; };
  const cols = ["id", "created_at", "name", "phone", "grade", "plan", "extra", "code", "comment", "status"];
  const csv = "﻿" + [cols.join(";")].concat(state.leads.map(l => cols.map(c => cell(l[c])).join(";"))).join("\r\n");
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" })); a.download = "bolashaqmaman-leads.csv"; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

/* ---------- Google-таблица ---------- */
async function loadSheets() {
  const st = $("#sheetsStatus"), btn = $("#sheetsSync");
  try {
    const d = await api("/api/admin/sheets-sync");
    btn.disabled = !d.enabled;
    st.innerHTML = d.enabled
      ? "✅ Подключена. Регистрации, входы, события, избранное и заявки отправляются в таблицу сразу. Кнопка «Выгрузить всё» перезаписывает листы актуальными данными из базы (последние 5000 событий)."
      : "⚪ Не подключена. Настройка — в файле <code>integrations/google-sheets/README.md</code>: создать таблицу, вставить скрипт, задать секреты <code>SHEETS_WEBHOOK_URL</code> и <code>SHEETS_SECRET</code>.";
  } catch (e) { st.textContent = "Не удалось проверить: " + e.message; }
}
async function syncSheets() {
  const btn = $("#sheetsSync"), st = $("#sheetsStatus");
  btn.disabled = true; btn.textContent = "Выгружаем…";
  try {
    const professions = (window.PROF || []).map(p => [p.id, p.name]);
    const d = await api("/api/admin/sheets-sync", { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify({ professions }) });
    toast(`Готово: пользователей ${d.users}, заявок ${d.leads}, событий ${d.events}`);
    st.textContent = `✅ Выгружено ${new Date().toLocaleString("ru-RU", { timeZone: TZ })}: пользователей ${d.users}, заявок ${d.leads}, событий ${d.events}.`;
  } catch (e) { toast(e.message); }
  btn.disabled = false; btn.textContent = "⇪ Выгрузить всё в таблицу";
}
$("#sheetsSync").addEventListener("click", syncSheets);

/* ---------- управление ---------- */
function refreshAll() { loadStats(); loadUsers(); loadLeads(); loadSheets(); }
$("#period").addEventListener("change", e => { state.days = +e.target.value; loadStats(); loadLeads(); });
$("#refresh").addEventListener("click", refreshAll);
let lastChart = null, rt; window.addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => { if (lastChart) renderChart(lastChart); }, 200); });
let qt; $("#userSearch").addEventListener("input", e => { clearTimeout(qt); qt = setTimeout(() => { state.q = e.target.value.trim(); state.page = 1; loadUsers(); }, 300); });
$("#leadsCsv").addEventListener("click", leadsCsv);
$("#logoutBtn").addEventListener("click", async () => {
  try { await fetch("/api/auth/logout", { method: "POST", headers: { "Content-Type": "application/json" } }); } catch (e) {}
  location.replace("/");
});
window.addEventListener("pageshow", e => { if (e.persisted) refreshAll(); });
refreshAll();
})();
