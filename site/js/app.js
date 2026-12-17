(function () {
"use strict";

/* ---------- helpers ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const money = n => (n || 0).toLocaleString("ru-RU").replace(/,/g, " ") + " ₸";
const kMoney = n => n >= 1e6 ? (n / 1e6).toFixed(n % 1e6 ? 1 : 0).replace(".", window.I18N && I18N.lang === "en" ? "." : ",") + tr(" млн ₸") : Math.round(n / 1000) + tr(" тыс ₸");
const store = {
  get(k, d) { try { const v = localStorage.getItem("bm_" + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem("bm_" + k, JSON.stringify(v)); } catch (e) {} },
  del(k) { try { localStorage.removeItem("bm_" + k); } catch (e) {} }
};
const C = window.CONFIG || {};
const tr = window.I18N ? window.I18N.t : (s, v) => v ? s.replace(/\{([\w/]+)\}/g, (m, k) => k in v ? v[k] : m) : s;
const PROF = (window.PROF || []).slice();
const PMAP = Object.fromEntries(PROF.map(p => [p.id, p]));
const UNIS = window.UNIS || [], UMAP = Object.fromEntries(UNIS.map(u => [u.id, u]));
const ABROAD = window.ABROAD || [], AMAP = Object.fromEntries(ABROAD.map(a => [a.id, a]));
const OPPS = window.OPPS || [];
const flag = (a, h = 18) => `<img class="flag" src="https://flagcdn.com/${a.iso}.svg" alt="" width="${Math.round(h*4/3)}" height="${h}" loading="lazy">`;
const R = window.RIASEC, B5 = window.BIG5;

const CATS = {
  it:    { name: tr("IT и цифра"), icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/></svg>' },
  eng:   { name: tr("Инженерия"), icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/></svg>' },
  med:   { name: tr("Медицина"), icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-8-4.5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 6.5-8 11-8 11z"/><path d="M12 9v5M9.5 11.5h5"/></svg>' },
  biz:   { name: tr("Бизнес и финансы"), icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 20h18"/><path d="M6 16v-4M11 16V8M16 16v-6M20 7l-4-3-5 4-5-2"/></svg>' },
  law:   { name: tr("Право и госслужба"), icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v18M7 21h10M5 7h14"/><path d="M5 7l-3 6a3 3 0 0 0 6 0zM19 7l-3 6a3 3 0 0 0 6 0z"/></svg>' },
  edu:   { name: tr("Образование"), icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5a2 2 0 0 1 2-2h14v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5M9 7h7M9 11h5"/></svg>' },
  art:   { name: tr("Творчество и дизайн"), icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a9 9 0 1 0 0 18c1.1 0 1.6-.9 1.2-1.8-.5-1 .2-2.2 1.3-2.2H17a4 4 0 0 0 4-4c0-5.5-4-10-9-10z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10.5" cy="7" r="1"/><circle cx="15.5" cy="7.5" r="1"/></svg>' },
  media: { name: tr("Медиа и коммуникации"), icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v4M8 22h8"/></svg>' },
  sci:   { name: tr("Наука"), icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3h6M10 3v6L4.5 18.5A2 2 0 0 0 6.2 21h11.6a2 2 0 0 0 1.7-2.5L14 9V3"/><path d="M7 15h10"/></svg>' },
  agro:  { name: tr("Природа и агро"), icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21V11"/><path d="M12 11C12 6 8 3 3 3c0 5 4 8 9 8zM12 14c0-4 3-7 8-7 0 4-3 7-8 7z"/></svg>' },
  serv:  { name: tr("Сервис и транспорт"), icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 16l20-6-3-3-6 2-6-5-2 1 4 6-4 1-2-2-1 1z"/><path d="M3 21h18"/></svg>' },
  soc:   { name: tr("Люди и общество"), icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M15 14.5c2.8 0 6 1.5 6 5"/></svg>' }
};
const UPDATED = tr("декабрь 2026");
const DEMAND = { 3: [tr("Высокая"), "b-mint"], 2: [tr("Средняя"), "b-accent"], 1: [tr("Нишевая"), "b-sky"] };

/* ---------- статистика: события воронки и поведения (сервер сам привязывает их к аккаунту) ---------- */
const SID = (() => { try { let v = sessionStorage.getItem("bm_sid"); if (!v) { v = Math.random().toString(36).slice(2, 12); sessionStorage.setItem("bm_sid", v); } return v; } catch (e) { return ""; } })();
const tracked = new Set();
function track(type, once, payload) {
  if (once) { const k = "bm_ev_" + type; try { if (sessionStorage.getItem(k)) return; sessionStorage.setItem(k, "1"); } catch (e) { if (tracked.has(type)) return; tracked.add(type); } }
  if (location.protocol === "file:") return;
  const body = { type, sid: SID }; if (payload != null) body.payload = String(payload).slice(0, 120);
  try { fetch("/api/event", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), keepalive: true }).catch(() => {}); } catch (e) {}
}

/* ---------- аккаунт ---------- */
let ME = null;
async function loadMe() {
  try {
    const r = await fetch("/api/auth/me", { headers: { Accept: "application/json" }, cache: "no-store" });
    if (r.status === 401) { location.replace("/"); return; }
    if (!r.ok) return;
    ME = (await r.json()).user;
  } catch (e) { return; }
  if (window.ACCOUNT.use(ME.id)) { T = null; render(true); } // в браузере лежали данные другого аккаунта
  const box = $("#userBox");
  if (box && ME) {
    box.innerHTML = `<a class="avatar" href="#/profile" title="${esc(tr("Мой профиль ·"))} ${esc(ME.name)}" aria-label="${esc(tr("Мой профиль"))}">${esc((ME.name || "?").trim().charAt(0).toUpperCase())}</a>${ME.role === "admin" ? `<a class="btn btn-ghost btn-sm" href="/admin">${tr("Админка")}</a>` : ""}<button type="button" class="btn btn-light btn-sm" data-act="logout">${tr("Выйти")}</button>`;
  }
  const ma = $("#mAdmin"); if (ma && ME && ME.role === "admin") ma.hidden = false;
  syncAccount();
}
async function logout() {
  try { await fetch("/api/auth/logout", { method: "POST", headers: { "Content-Type": "application/json" } }); } catch (e) {}
  window.ACCOUNT.clear();
  location.replace("/");
}

let toastT;
function toast(msg) {
  let t = $("#toast"); t.textContent = msg; t.classList.add("show");
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("show"), 2600);
}
function modal(html) {
  closeModal();
  const bg = document.createElement("div"); bg.className = "modal-bg"; bg.id = "modal";
  bg.innerHTML = `<div class="modal" role="dialog" aria-modal="true"><button class="x" data-act="close-modal" aria-label="${esc(tr("Закрыть"))}">×</button>${html}</div>`;
  bg.addEventListener("click", e => { if (e.target === bg) closeModal(); });
  document.body.appendChild(bg);
  const f = bg.querySelector("input,select,button:not(.x)"); if (f) f.focus();
}
function closeModal() { const m = $("#modal"); if (m) m.remove(); }

/* ---------- scoring ---------- */
function psyResult() {
  const a = store.get("psy", null); if (!a || a.length < window.PSY_TEST.length) return null;
  const sums = { E: 0, A: 0, C: 0, N: 0, O: 0 }, vals = {};
  window.PSY_TEST.forEach((q, i) => {
    const v = a[i];
    if (sums[q.k] !== undefined) sums[q.k] += q.rev ? 6 - v : v;
    else vals[q.k] = (v - 1) / 4; // 0..1
  });
  const big5 = {}; Object.keys(sums).forEach(k => big5[k] = Math.round((sums[k] - 2) / 8 * 100)); // 2..10 -> 0..100
  return { big5, vals };
}
function careerResult() {
  const a = store.get("career", null); if (!a || a.length < window.CAREER_TEST.length || a.some(x => !x)) return null;
  const cnt = { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 };
  a.forEach(t => cnt[t]++);
  const pct = {}; Object.keys(cnt).forEach(k => pct[k] = Math.round(cnt[k] / 10 * 100)); // каждый тип встречается 10 раз
  const order = Object.keys(pct).sort((x, y) => pct[y] - pct[x]);
  return { pct, order, code: order.slice(0, 3).join("") };
}
function results() {
  const c = careerResult(); if (!c) return null;
  return { career: c, psy: psyResult() };
}
function matchScore(p, res) {
  if (!res) return null;
  const s = res.career.pct, w = [3, 2, 1];
  let m = 0; p.riasec.split("").forEach((t, i) => m += w[i] * (s[t] || 0)); m /= 6; // 0..100
  // нормируем относительно лучшего возможного результата пользователя
  const best = res.career.order.slice(0, 3).reduce((acc, t, i) => acc + w[i] * s[t], 0) / 6 || 1;
  let score = m / best * 100;
  const psy = res.psy;
  if (psy) {
    const b = psy.big5, v = psy.vals, t0 = p.riasec[0];
    let adj = 0;
    if ((t0 === "S" || t0 === "E") ) adj += (b.E - 50) / 12;
    if (t0 === "S") adj += (b.A - 50) / 14;
    if (t0 === "A" || t0 === "I") adj += (b.O - 50) / 14;
    if (t0 === "C") adj += (b.C - 50) / 12;
    if (p.years >= 6) adj += (v.longStudy - .5) * 14;
    if (v.money !== undefined) adj += (v.money - .5) * ((p.salary.middle - 600000) / 100000);
    if (v.impact !== undefined && (p.cat === "med" || p.cat === "edu" || p.cat === "soc" || p.cat === "agro")) adj += (v.impact - .5) * 8;
    if (v.team !== undefined && "SE".includes(t0)) adj += (v.team - .5) * 6;
    score += adj;
  }
  return Math.max(35, Math.min(98, Math.round(score * 0.9 + 8)));
}
function topMatches(n) {
  const res = results(); if (!res) return [];
  return PROF.map(p => ({ p, m: matchScore(p, res) })).sort((a, b) => b.m - a.m || b.p.demand - a.p.demand).slice(0, n);
}
const matchCls = m => m >= 80 ? "" : m >= 65 ? "mid" : "low";

/* ---------- сравнение профессий (до 3) ---------- */
const CMP_MAX = 3;
const cmpList = () => store.get("cmp", []).filter(id => PMAP[id]).slice(0, CMP_MAX);
function toggleCmp(id) {
  let l = cmpList();
  if (l.includes(id)) { l = l.filter(x => x !== id); toast(tr("Убрано из сравнения")); }
  else if (l.length >= CMP_MAX) { toast(`${tr("Можно сравнить до {n} профессий", { n: CMP_MAX })}`); return; }
  else { l.push(id); toast(l.length >= 2 ? tr("Добавлено — можно сравнивать ⚖️") : tr("Добавлено. Выбери ещё одну профессию")); }
  store.set("cmp", l); render(true);
}
function cmpTray(route) {
  const n = cmpList().length;
  if (!n || (route !== "professions" && route !== "p")) return "";
  return `<a class="btn btn-primary cmp-tray" href="#/compare">${tr("⚖️ Сравнение ·")} ${n}</a>`;
}

/* ---------- избранное и результаты: хранятся в аккаунте, localStorage — быстрый кеш ---------- */
const yearsLabel = n => n === 1 ? tr("от 1 года") : tr("от {n} лет", { n });
const favs = () => store.get("favs", []);
const postJson = (url, body, method = "POST") => fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })
  .then(r => r.ok ? r.json() : Promise.reject(new Error(String(r.status))));
function toggleFav(id) {
  const f = favs(), i = f.indexOf(id), on = i < 0;
  if (on) f.push(id); else f.splice(i, 1);
  store.set("favs", f);
  toast(on ? tr("Добавлено в «Избранное» ★") : tr("Убрано из избранного"));
  render(true);
  postJson("/api/me/favorites", { id, on }).then(d => { store.set("favs", d.favorites); if (PROFILE) PROFILE.favorites = d.favorites; })
    .catch(() => toast(tr("Не удалось сохранить в аккаунте — проверь интернет")));
}
// Ответы тестов в аккаунт (null — тест не пройден или сброшен). dirty — ещё не сохранено на сервере.
function pushResults() {
  const psy = store.get("psy", null), career = store.get("career", null);
  const okP = Array.isArray(psy) && psy.length === 15 && psy.every(v => v >= 1 && v <= 5);
  const okC = Array.isArray(career) && career.length === 15 && career.every(v => /^[RIASEC]$/.test(v));
  store.set("dirty", 1);
  // uid: если в соседней вкладке уже вошёл другой человек, сервер не запишет ему чужие ответы
  return postJson("/api/me/results", { psy: okP ? psy : null, career: okC ? career : null, uid: ME ? ME.id : +window.ACCOUNT.uid() || null }, "PUT").then(() => store.del("dirty")).catch(() => {});
}
// Главное хранилище — аккаунт на сервере, браузер держит копию.
let PROFILE = null;
async function syncAccount() {
  let d;
  try { const r = await fetch("/api/me/profile", { cache: "no-store" }); if (!r.ok) return; d = await r.json(); } catch (e) { return; }
  PROFILE = d;
  store.set("favs", d.favorites || []);
  if (store.get("dirty", 0)) pushResults();
  else ["psy", "career"].forEach(k => { const v = (d.results || {})[k]; if (v) store.set(k, v); else store.del(k); });
  if (!/^#\/test\/(psy|career)/.test(location.hash)) render(true); // во время теста экран не трогаем
}

/* ---------- pieces ---------- */
function profCard(p, res) {
  const m = matchScore(p, res), cat = CATS[p.cat] || {};
  return `<a class="card hover pcard" href="#/p/${p.id}">
    <div class="top"><div class="pe">${p.emoji}</div>${m ? `<span class="match ${matchCls(m)}">${m}${tr("% совпадение")}</span>` : `<span class="badge ${DEMAND[p.demand][1]}">${DEMAND[p.demand][0]} ${tr("востребованность")}</span>`}</div>
    <div><span class="tiny">${esc(cat.name)}</span><h3>${esc(p.name)}</h3></div>
    <p>${esc(p.tagline)}</p>
    <div class="meta"><span class="badge b-primary">${tr("от {x}", { x: kMoney(p.salary.junior) })}</span><span class="badge">${esc(p.ent.join(" + "))}</span></div>
  </a>`;
}
function uniCard(u) {
  return `<a class="card hover ucard" href="#/u/${u.id}">
    <div class="uh"><div class="ue">${u.emoji}</div><div><h3>${esc(u.name)}</h3><span class="tiny">${esc(u.city)} · ${esc(u.type)}</span></div></div>
    <p class="small muted" style="margin:0;flex:1">${esc(u.about.split(". ")[0])}.</p>
    <div class="kv"><div><small>${tr("Порог ЕНТ")}</small><b>${esc(u.threshold)}</b></div><div><small>${tr("Грант (ориентир)")}</small><b>${esc(shortGrant(u.grant))}</b></div></div>
  </a>`;
}
const shortGrant = g => String(g).replace(/\(.*?\)/g, "").trim();
function uniRow(u) {
  return `<a class="unirow" href="#/u/${u.id}"><div class="ue">${u.emoji}</div><div class="ux"><b>${esc(u.name)}</b><span>${esc(u.city)} ${tr("· грант")} ${esc(shortGrant(u.grant))}</span></div><span class="score-pill">${typeof u.threshold === "number" ? tr("от {x}", { x: u.threshold }) : "NUET"}</span></a>`;
}
function stepState() {
  return { psy: !!psyResult(), career: !!careerResult() };
}

/* ---------- pages ---------- */
const pages = {};

pages.home = () => {
  const st = stepState(), res = results();
  const popular = res ? topMatches(8).map(x => x.p) : ["data-analyst", "frontend-developer", "general-practitioner", "petroleum-engineer", "ux-ui-designer", "lawyer", "psychologist", "financial-analyst"].map(id => PMAP[id]).filter(Boolean);
  const catCount = id => PROF.filter(p => p.cat === id).length;
  const nextHref = !st.psy ? "#/test/psy" : !st.career ? "#/test/career" : "#/results";
  const nextLabel = !st.psy ? tr("Пройти тест · 7 минут") : !st.career ? tr("Продолжить: профтест") : tr("Мои результаты");
  return `
  <section class="hero"><div class="wrap hero-grid">
    <div>
      <span class="eyebrow">${tr("Профориентация для 9–12 классов и студентов")}</span>
      <h1 style="margin-top:14px">${tr("Найди профессию,")} <span class="hl">${tr("которая тебе подходит")}</span></h1>
      <p class="lead">${tr("Пройди психотест и профтест, получи персональный топ профессий и узнай всё: чем занимаются, сколько зарабатывают, где учиться в Казахстане и за рубежом.")}</p>
      <div class="btn-row"><a class="btn btn-primary btn-lg" href="${nextHref}">${nextLabel} →</a><a class="btn btn-light btn-lg" href="#/professions">${tr("100 профессий")}</a></div>
      <div class="trust"><div><b>100</b><span>${tr("профессий с «днём из жизни»")}</span></div><div><b>${UNIS.length}</b><span>${tr("вузов Казахстана")}</span></div><div><b>${ABROAD.length}</b><span>${tr("стран для учёбы")}</span></div></div>
    </div>
    <div class="hero-card">
      <h3>${tr("Твой путь — 3 шага")}</h3>
      <div class="steps">
        <div class="step ${st.psy ? "done" : ""}"><span class="n">${st.psy ? "✓" : 1}</span><div><b>${tr("Психотест")}</b><span>${tr("15 утверждений · 3 минуты")}</span></div></div>
        <div class="step ${st.career ? "done" : ""}"><span class="n">${st.career ? "✓" : 2}</span><div><b>${tr("Профориентационный тест")}</b><span>${tr("15 ситуаций · 4 минуты")}</span></div></div>
        <div class="step ${res ? "done" : ""}"><span class="n">${res ? "✓" : 3}</span><div><b>${tr("Твой топ профессий и вузов")}</b><span>${tr("с процентом совпадения")}</span></div></div>
      </div>
      <a class="btn btn-accent btn-block btn-lg" href="${nextHref}" style="position:relative;z-index:1">${st.psy || st.career ? nextLabel : tr("Начать бесплатно")} →</a>
    </div>
  </div></section>

  <section class="section-sm"><div class="wrap">
    <div class="section-head"><div><span class="eyebrow">${tr("Каталог")}</span><h2>${tr("Выбери сферу")}</h2></div><a class="btn btn-ghost" href="#/professions">${tr("Все профессии →")}</a></div>
    <div class="grid g4 cats">${Object.entries(CATS).map(([id, c]) => `<a class="cat-tile" href="#/professions?cat=${id}"><span class="ce">${c.icon}</span><b>${c.name}</b><span>${catCount(id)} ${tr("профессий")}</span></a>`).join("")}</div>
  </div></section>

  <section class="section"><div class="wrap">
    <div class="section-head"><div><span class="eyebrow">${res ? tr("Подобрано для тебя") : tr("Популярное")}</span><h2>${res ? tr("Твой топ профессий") : tr("Профессии, о которых спрашивают чаще всего")}</h2></div><a class="btn btn-ghost" href="#/professions">${tr("Смотреть все →")}</a></div>
    <div class="grid g4">${popular.map(p => profCard(p, res)).join("")}</div>
  </div></section>

  <section class="section-sm"><div class="wrap">
    <div class="grid g3">
      <div class="card"><span class="eyebrow">01</span><h3 style="margin-top:8px">${tr("Пойми себя")}</h3><p class="muted">${tr("Психотест по модели «Большой пятёрки» и профтест по методике Холланда — те же модели используют профориентологи по всему миру.")}</p></div>
      <div class="card"><span class="eyebrow">02</span><h3 style="margin-top:8px">${tr("Загляни внутрь профессии")}</h3><p class="muted">${tr("День из жизни специалиста по часам, рутина, зарплаты на каждом этапе карьеры, честные плюсы и минусы.")}</p></div>
      <div class="card"><span class="eyebrow">03</span><h3 style="margin-top:8px">${tr("Спланируй поступление")}</h3><p class="muted">${tr("Предметы ЕНТ, пороговые баллы, гранты, вузы Казахстана и стипендии за рубежом — в одном месте.")}</p></div>
    </div>
  </div></section>

  <section class="section"><div class="wrap">
    <div class="section-head"><div><span class="eyebrow">${tr("Вузы Казахстана")}</span><h2>${tr("Куда поступать")}</h2></div><a class="btn btn-ghost" href="#/unis">${tr("Все вузы →")}</a></div>
    <div class="grid g3">${["nu", "kaznu", "kbtu", "kaznmu", "satbayev", "aitu"].map(id => UMAP[id]).filter(Boolean).map(uniCard).join("")}</div>
  </div></section>

  <section class="section-sm"><div class="wrap">
    <div class="card" style="padding:28px">
      <div class="section-head" style="margin-bottom:16px"><div><span class="eyebrow">${tr("За рубежом")}</span><h2>${tr("Бакалавриат и магистратура за границей")}</h2><p class="muted">${tr("Экзамены, документы, стипендии и дедлайны по {n} странам.", { n: ABROAD.length })}</p></div><a class="btn btn-primary" href="#/abroad">${tr("Смотреть страны →")}</a></div>
      <div class="chips">${ABROAD.map(a => `<a class="chip" href="#/abroad/${a.id}">${flag(a)} ${a.name}</a>`).join("")}</div>
    </div>
  </div></section>

  <section class="section"><div class="wrap">
    <div class="section-head"><div><span class="eyebrow">${tr("Возможности")}</span><h2>${tr("Стипендии, олимпиады, стажировки")}</h2></div><a class="btn btn-ghost" href="#/opps">${tr("Все возможности →")}</a></div>
    <div class="grid g3">${OPPS.slice(0, 3).map(oppCard).join("")}</div>
  </div></section>

  <section class="section-sm"><div class="wrap">
    <div class="cta-band"><div><h2>${tr("Нужна помощь с выбором?")}</h2><p>${tr("Career Pack: персональный отчёт, разбор 3 профессий, подбор вузов и консультация.")}</p></div><a class="btn btn-accent btn-lg" href="#/pricing">${tr("Тарифы →")}</a></div>
  </div></section>

  <section class="section"><div class="wrap" style="max-width:820px">
    <div class="center" style="margin-bottom:24px"><span class="eyebrow">FAQ</span><h2>${tr("Частые вопросы")}</h2></div>
    <div class="faq">${FAQ.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join("")}</div>
  </div></section>`;
};

const FAQ = [
  [tr("Это бесплатно?"), tr("Да. Оба теста, каталог 100 профессий, вузы Казахстана и зарубежья — бесплатно. Платные только персональные услуги: Career Pack, сессии с менторами и сопровождение поступления за рубеж.")],
  [tr("Насколько точны тесты?"), tr("Тесты построены на признанных моделях: интересы — по методике Дж. Холланда (RIASEC), личность — по «Большой пятёрке» (адаптация TIPI). Это не медицинская диагностика, а ориентир: результат показывает, какие сферы стоит изучить в первую очередь.")],
  [tr("Откуда данные о зарплатах и баллах?"), tr("Зарплаты — ориентиры по открытым вакансиям в Казахстане (hh.kz, enbek.kz). Пороговые баллы — по приказу МНВО РК за 2025 год; с 2026 года вузы могут устанавливать собственный проходной балл. Перед поступлением всегда сверяйся с сайтом вуза и testcenter.kz.")],
  [tr("Где мои результаты?"), tr("Результаты тестов и избранное сохраняются в твоём аккаунте — их видно на любом устройстве и в разделе «Мой профиль». Тесты можно в любой момент пройти заново.")],
  [tr("Можно установить как приложение?"), tr("Да! На телефоне открой сайт в браузере и выбери «Добавить на главный экран» — BolashaqMaman будет открываться как приложение.")],
  [tr("Кто такие менторы?"), tr("Практикующие специалисты, которые честно расскажут о профессии изнутри и помогут спланировать путь. Записаться можно на странице тарифов.")]
];

function oppCard(o) {
  const cls = { "Стипендия": "b-primary", "Scholarship": "b-primary", "Шәкіртақы": "b-primary", "Олимпиада": "b-accent", "Olympiad": "b-accent", "Стажировка": "b-mint", "Internship": "b-mint", "Тағылымдама": "b-mint", "Поступление": "b-coral", "Admission": "b-coral", "Түсу": "b-coral", "Программа": "b-sky", "Program": "b-sky", "Бағдарлама": "b-sky" }[o.type] || "";
  return `<div class="card ocard"><div><span class="badge ${cls}">${esc(o.type)}</span></div><h3>${esc(o.title)}</h3><span class="when">${esc(o.when)} · ${esc(o.who)}</span><p>${esc(o.text)}</p><a class="btn btn-light btn-sm" href="${esc(o.link)}" target="_blank" rel="noopener">${tr("Официальный сайт ↗")}</a></div>`;
}

/* ----- tests ----- */
pages.test = () => {
  const st = stepState();
  return `<section class="section-sm"><div class="wrap" style="max-width:900px">
    <span class="eyebrow">${tr("Тестирование · ≈ 7 минут")}</span>
    <h1 style="margin-top:10px">${tr("Узнай свои сильные стороны")}</h1>
    <p class="lead muted" style="font-size:18px">${tr("Сначала — психотест о твоём характере и ценностях, затем — профтест о твоих интересах. Вместе они дают точную персональную подборку профессий.")}</p>
    <div class="intro-tests">
      <div class="tcard t-psy">${st.psy ? `<span class="done">${tr("✓ Пройден")}</span>` : ""}<div class="tmeta"><span>${tr("Шаг 1")}</span><span>${tr("15 вопросов")}</span><span>${tr("3 мин")}</span></div><h3>${tr("Психотест")}</h3><p>${tr("Твой характер по «Большой пятёрке»: общительность, организованность, стрессоустойчивость, открытость новому + твои ценности в работе.")}</p><a class="btn btn-light btn-block" href="#/test/psy">${st.psy ? tr("Пройти заново") : tr("Начать психотест")}</a></div>
      <div class="tcard t-car">${st.career ? `<span class="done">${tr("✓ Пройден")}</span>` : ""}<div class="tmeta"><span>${tr("Шаг 2")}</span><span>${tr("15 ситуаций")}</span><span>${tr("4 мин")}</span></div><h3>${tr("Профориентационный тест")}</h3><p>${tr("Твой тип интересов по методике Холланда (RIASEC): практик, исследователь, творец, помощник, лидер или организатор.")}</p><a class="btn btn-light btn-block" href="#/test/career">${st.career ? tr("Пройти заново") : tr("Начать профтест")}</a></div>
    </div>
    ${st.career ? `<div class="result-banner"><b>${tr("🎉 Результаты готовы!")}</b><a class="btn btn-primary" href="#/results">${tr("Смотреть результаты →")}</a></div>` : ""}
    <div class="callout">${tr("Отвечай честно и не думай долго — здесь нет правильных и неправильных ответов. Результаты сохранятся в твоём профиле.")}</div>
  </div></section>`;
};

let T = null; // текущий тест: {kind, i, ans, order}
function startTest(kind) {
  const n = kind === "psy" ? window.PSY_TEST.length : window.CAREER_TEST.length;
  const saved = store.get(kind + "_progress", null);
  if (saved && saved.ans && saved.ans.length === n && saved.i < n) { T = saved; T.kind = kind; return; }
  const order = window.CAREER_TEST.map(q => shuffle(q.o.map((_, i) => i)));
  T = { kind, i: 0, ans: new Array(n).fill(null), order };
  track(kind + "_start");
}
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

pages.testRun = (kind) => {
  if (!T || T.kind !== kind) startTest(kind);
  const isPsy = kind === "psy", list = isPsy ? window.PSY_TEST : window.CAREER_TEST, n = list.length, i = T.i;
  const pct = Math.round(i / n * 100);
  let body;
  if (isPsy) {
    const q = list[i];
    const blk = list.slice(0, i + 1).reverse().find(x => x.block).block;
    body = `<span class="badge b-primary">${esc(blk)}</span>
      <h2 style="margin-top:14px">${esc(q.t)}</h2>
      <div class="likert" role="radiogroup">${window.PSY_SCALE.map((l, k) => `<button class="lk ${T.ans[i] === k + 1 ? "sel" : ""}" data-act="ans" data-v="${k + 1}" role="radio" aria-checked="${T.ans[i] === k + 1}"><span class="dot" style="--s:${14 + Math.abs(k - 2) * 6}px"></span>${l}</button>`).join("")}</div>`;
  } else {
    const q = list[i], ord = T.order[i];
    body = `<div class="qimg">${q.img}</div><h2>${esc(q.q)}</h2>
      <div class="options">${ord.map((oi, k) => { const o = q.o[oi]; return `<button class="opt ${T.ans[i] === o[0] ? "sel" : ""}" data-act="ans" data-v="${o[0]}"><span class="k">${tr("АБВГ")[k]}</span>${esc(o[1])}</button>`; }).join("")}</div>`;
  }
  return `<div class="wrap"><div class="test-shell">
    <div class="test-top"><a class="btn btn-light btn-sm" href="#/test" aria-label="${esc(tr("Выйти из теста"))}">✕</a><div class="pbar"><span style="width:${pct}%"></span></div><span class="qcount">${i + 1} / ${n}</span></div>
    <div class="qcard" key="${i}">${body}</div>
    <div class="test-nav"><button class="btn btn-light" data-act="prev" ${i === 0 ? "disabled" : ""}>${tr("← Назад")}</button><button class="btn btn-primary" data-act="next" ${T.ans[i] == null ? "disabled" : ""}>${i === n - 1 ? tr("Завершить ✓") : tr("Далее →")}</button></div>
    <p class="tiny center" style="margin-top:16px">${isPsy ? tr("Модель «Большой пятёрки» (адаптация TIPI, Gosling et al., 2003)") : tr("Методика интересов Дж. Холланда (RIASEC)")}</p>
  </div></div>`;
};
// Один клик — только выбор ответа. Дальше человек идёт сам, кнопкой «Далее».
function answer(v) {
  T.ans[T.i] = T.kind === "psy" ? +v : v;
  store.set(T.kind + "_progress", T);
  $$("[data-act=ans]").forEach(b => { const on = b.dataset.v === String(v); b.classList.toggle("sel", on); b.setAttribute("aria-checked", on); });
  $("[data-act=next]").disabled = false;
}
function step(i) { T.i = i; store.set(T.kind + "_progress", T); render(); scrollTo({ top: 0, behavior: "instant" }); }
function next() {
  if (T.ans[T.i] == null) return;
  if (T.i < T.ans.length - 1) { step(T.i + 1); return; }
  store.set(T.kind, T.ans); store.del(T.kind + "_progress"); pushResults();
  const kind = T.kind; T = null;
  track(kind + "_done");
  location.hash = kind === "psy" ? "#/test/done" : "#/results";
}
function prev() { if (T.i > 0) step(T.i - 1); }

// Экран после психотеста: результат и выбор, что делать дальше.
pages.testDone = () => {
  const psy = psyResult(); if (!psy) return pages.test();
  const career = !!careerResult();
  return `<section class="section-sm"><div class="wrap" style="max-width:760px">
    <div class="center"><div style="font-size:52px" aria-hidden="true">🎉</div><h1 style="font-size:clamp(28px,4vw,40px)">${tr("Психотест пройден!")}</h1>
      <p class="lead muted">${career ? tr("Подборка профессий обновлена с учётом твоего характера.") : tr("Вот твой характер. Чтобы увидеть подходящие профессии, пройди ещё профтест — сейчас или позже.")}</p></div>
    <div class="card" style="margin:22px 0"><h3>${tr("Твой характер")}</h3>${traits(psy)}</div>
    <div class="btn-row" style="justify-content:center">${career ? `<a class="btn btn-primary btn-lg" href="#/results">${tr("Смотреть результаты →")}</a>` : `<a class="btn btn-primary btn-lg" href="#/test/career">${tr("Начать профтест")}</a><a class="btn btn-light btn-lg" href="#/">${tr("Пройду позже")}</a>`}</div>
  </div></section>`;
};
const traits = psy => Object.keys(B5).map(k => { const v = psy.big5[k]; return `<div class="trait"><b>${B5[k].name}</b><div class="trait-scale"><span>${B5[k].low}</span><span>${B5[k].high}</span></div><div class="trait-track"><i style="left:${Math.max(4, Math.min(96, v))}%"></i></div><p class="small muted" style="margin:8px 0 0">${v >= 50 ? B5[k].hi : B5[k].lo}</p></div>`; }).join("");

/* ----- results ----- */
pages.results = () => {
  const res = results();
  if (res) track("results_view", true);
  if (!res) return `<div class="wrap"><div class="empty"><div class="ee">🧭</div><h2>${tr("Результатов пока нет")}</h2><p>${tr("Пройди профтест (и психотест для точности), чтобы получить персональную подборку.")}</p><a class="btn btn-primary btn-lg" href="#/test">${tr("Перейти к тестам →")}</a></div></div>`;
  const c = res.career, top = c.order.slice(0, 3), t1 = R[top[0]], t2 = R[top[1]];
  const matches = topMatches(12);
  const favList = favs().map(id => PMAP[id]).filter(Boolean);
  return `<section class="section-sm"><div class="wrap">
    <div class="rhero">
      <span class="eyebrow" style="color:#c7d2fe">${tr("Твой профиль интересов")}</span>
      <div class="rcode">${top.map(t => `<span title="${R[t].name}">${R[t].emoji}</span>`).join("")}</div>
      <h1 style="font-size:clamp(26px,4vw,40px)">${t1.name} + ${t2.name}</h1>
      <p style="opacity:.9;max-width:720px;font-size:17px">${esc(t1.text)}</p>
      <div class="btn-row" style="margin-top:6px"><a class="btn btn-accent" href="#match-list">${tr("Мои профессии ↓")}</a><button class="btn btn-light" data-act="share">${tr("Поделиться результатом")}</button></div>
    </div>
    <div class="grid g2" style="margin-top:20px">
      <div class="card"><h3>${tr("Твои интересы (RIASEC)")}</h3><p class="small muted">${tr("Чем выше шкала, тем больше тебе нравятся задачи этого типа.")}</p>
        <div class="bars">${c.order.map(t => `<div class="bar-row ${top.includes(t) ? "" : "dim"}"><span>${R[t].name}</span><div class="bar"><span style="width:${c.pct[t]}%"></span></div><span class="pct">${c.pct[t]}%</span></div>`).join("")}</div>
        <div class="callout" style="margin-top:16px"><b>${t2.emoji} ${t2.name}:</b> ${esc(t2.short)}${tr(". Тебе подходят сферы:")} ${esc(t1.fits)}.</div>
      </div>
      <div class="card"><h3>${tr("Твой характер")}</h3>
        ${res.psy ? traits(res.psy)
        : `<div class="empty" style="padding:24px"><div class="ee">🧠</div><p>${tr("Пройди психотест, чтобы узнать свой характер и уточнить подборку.")}</p><a class="btn btn-primary" href="#/test/psy">${tr("Пройти психотест")}</a></div>`}
      </div>
    </div>
    <div id="match-list" class="section-head" style="margin-top:44px"><div><span class="eyebrow">${tr("Персональная подборка")}</span><h2>${tr("Профессии, которые тебе подходят")}</h2><p class="muted">${res.psy ? tr("Процент совпадения рассчитан по твоим интересам, характеру и ценностям.") : tr("Процент совпадения рассчитан по твоим интересам.")}</p></div><a class="btn btn-ghost" href="#/professions?sort=match">${tr("Все 100 по совпадению →")}</a></div>
    <div class="grid g4">${matches.map(x => profCard(x.p, res)).join("")}</div>
    ${favList.length ? `<div class="section-head" style="margin-top:40px"><div><span class="eyebrow">${tr("Избранное")}</span><h2>${tr("Сохранённые профессии")}</h2></div><a class="btn btn-ghost" href="#/favorites">${tr("Всё избранное →")}</a></div><div class="grid g4">${favList.map(p => profCard(p, res)).join("")}</div>` : ""}
    <div class="cta-band" style="margin-top:40px"><div><h2>${tr("Разберём результаты вместе?")}</h2><p>${tr("Career Pack — PDF-отчёт, глубокий разбор 3 профессий, подбор вузов и консультация 40 минут.")}</p></div><button class="btn btn-accent btn-lg" data-act="order" data-plan="pack">${tr("Хочу Career Pack")}</button></div>
    <p class="center" style="margin-top:22px"><button class="btn btn-ghost" data-act="reset">${tr("↺ Пройти тесты заново")}</button></p>
  </div></section>`;
};

/* ----- professions ----- */
pages.professions = (q) => {
  const res = results();
  const cat = q.get("cat") || "all", sort = q.get("sort") || (res ? "match" : "demand"), s = (q.get("q") || "").trim().toLowerCase();
  let list = PROF.filter(p => (cat === "all" || p.cat === cat) && (!s || (p.name + " " + p.tagline + " " + (CATS[p.cat] || {}).name).toLowerCase().includes(s)));
  const sorters = {
    match: (a, b) => (matchScore(b, res) || 0) - (matchScore(a, res) || 0),
    salary: (a, b) => b.salary.middle - a.salary.middle,
    demand: (a, b) => b.demand - a.demand || b.salary.middle - a.salary.middle,
    az: (a, b) => a.name.localeCompare(b.name, "ru")
  };
  list.sort(sorters[sort] || sorters.demand);
  return `<section class="section-sm"><div class="wrap">
    <span class="eyebrow">${tr("Каталог")}</span><h1 style="margin-top:8px">${tr("100 профессий")}</h1><span class="updated">${tr("Данные обновлены:")} ${UPDATED}</span>
    <p class="muted" style="max-width:640px">${tr("Самые актуальные профессии Казахстана: чем занимаются, сколько зарабатывают, где учиться.")} ${res ? tr("Отсортировано по совпадению с твоими результатами.") : tr("{link}, чтобы увидеть процент совпадения.", { link: `<a href="#/test">${tr("Пройди тест")}</a>` })}</p>
    <div class="toolbar"><label class="search"><input id="psearch" type="search" placeholder="${esc(tr("Найти профессию…"))}" value="${esc(q.get("q") || "")}" aria-label="${esc(tr("Поиск профессии"))}"></label>
      <select class="select" id="psort" aria-label="${esc(tr("Сортировка"))}">${[["match", tr("По совпадению")], ["demand", tr("По востребованности")], ["salary", tr("По зарплате")], ["az", tr("По алфавиту")]].filter(o => res || o[0] !== "match").map(o => `<option value="${o[0]}" ${sort === o[0] ? "selected" : ""}>${o[1]}</option>`).join("")}</select>
      <a class="btn btn-light" href="#/compare" style="min-height:52px">${tr("⚖️ Сравнить")}${cmpList().length ? " (" + cmpList().length + ")" : ""}</a></div>
    <div class="hscroll"><div class="chips">${[["all", tr("Все"), ""]].concat(Object.entries(CATS).map(([k, c]) => [k, c.name, ""])).map(([k, n, e]) => `<button class="chip ${cat === k ? "on" : ""}" data-act="pcat" data-v="${k}">${e} ${n}</button>`).join("")}</div></div>
    <p class="tiny" style="margin:12px 0">${tr("Найдено:")} ${list.length}</p>
    ${list.length ? `<div class="grid g4">${list.map(p => profCard(p, res)).join("")}</div>` : `<div class="empty"><div class="ee">🔎</div><p>${tr("Ничего не нашлось. Попробуй другой запрос.")}</p></div>`}
  </div></section>`;
};

/* ----- profile ----- */
const LEAD_ST = { new: [tr("Новая — скоро ответим"), "b-accent"], contacted: [tr("Мы связались с тобой"), "b-primary"], paid: [tr("Оплачено"), "b-mint"], done: [tr("Услуга оказана"), "b-mint"], rejected: [tr("Отменена"), ""] };
const fmtDay = s => s ? I18N.date(new Date(String(s).replace(" ", "T") + (/[zZ]|[+-]\d\d:?\d\d$/.test(s) ? "" : "Z"))) : "—";
pages.profile = () => `<section class="section-sm"><div class="wrap" id="profileRoot" style="max-width:1080px">${PROFILE ? profileHtml(PROFILE) : `<div class="card"><p class="muted" style="margin:0">${tr("Загружаем профиль…")}</p></div>`}</div></section>`;
async function loadProfile() {
  try {
    const r = await fetch("/api/me/profile", { cache: "no-store" });
    if (r.status === 401) { location.replace("/"); return; }
    if (!r.ok) throw new Error();
    PROFILE = await r.json(); store.set("favs", PROFILE.favorites);
  } catch (e) {
    const el = $("#profileRoot"); if (el && !PROFILE) el.innerHTML = `<div class="card"><p style="margin:0 0 12px">${tr("Не удалось загрузить профиль. Проверь интернет.")}</p><button class="btn btn-primary" onclick="location.reload()">${tr("Повторить")}</button></div>`;
    return;
  }
  const el = $("#profileRoot"); if (el) el.innerHTML = profileHtml(PROFILE);
}
function profileHtml(d) {
  const u = d.user || {}, res = results(), list = favs().map(id => PMAP[id]).filter(Boolean), st = stepState();
  const top = res ? res.career.order.slice(0, 3) : [];
  return `
    <div class="card profile-head">
      <span class="avatar avatar-lg">${esc((u.name || "?").trim().charAt(0).toUpperCase())}</span>
      <div class="ph-main"><span class="eyebrow">${tr("Мой профиль")}</span><h1>${esc(u.name)}</h1><p class="muted">${esc(u.email)} · ${tr("с нами с {d}", { d: fmtDay(u.created_at) })}</p></div>
      <button class="btn btn-light" data-act="logout">${tr("Выйти")}</button>
    </div>
    <div class="grid g3" style="margin-top:16px">
      <div class="fact"><div class="fl">${tr("Профессий изучено")}</div><div class="fv">${d.activity ? d.activity.uniqueViews : 0}</div></div>
      <div class="fact"><div class="fl">${tr("В избранном")}</div><div class="fv">${list.length}</div></div>
      <div class="fact"><div class="fl">${tr("Сравнений")}</div><div class="fv">${d.activity ? d.activity.comparisons : 0}</div></div>
    </div>
    <div class="grid g2" style="margin-top:16px">
      <div class="card"><h3>${tr("Мои результаты")}</h3>
        ${res ? `<div class="rcode" style="margin:6px 0 10px">${top.map(t => `<span class="pe-chip" title="${R[t].name}">${R[t].emoji}</span>`).join("")}</div>
          <p style="margin:0 0 6px"><b>${R[top[0]].name} + ${R[top[1]].name}</b></p><p class="small muted">${esc(R[top[0]].short)}.</p>
          <a class="btn btn-primary" href="#/results">${tr("Открыть результаты →")}</a>`
        : `<p class="muted">${tr("Пройди два коротких теста — и здесь появится твой профиль интересов и подходящие профессии.")}</p>
          <div class="steps-mini"><span class="${st.psy ? "ok" : ""}">${st.psy ? "✓" : "1"} ${tr("Психотест")}</span><span class="${st.career ? "ok" : ""}">${st.career ? "✓" : "2"} ${tr("Профтест")}</span></div>
          <a class="btn btn-primary" href="${st.psy ? "#/test/career" : "#/test/psy"}">${st.psy ? tr("Продолжить: профтест") : tr("Пройти тест · 7 минут")} →</a>`}
      </div>
      <div class="card"><h3>${tr("Мои заявки")}</h3>
        ${(d.leads || []).length ? `<div class="grid" style="gap:10px">${d.leads.map(l => `<div class="unirow" style="cursor:default"><div class="ux"><b>${esc(l.plan)}</b><span>${fmtDay(l.created_at)}${l.extra ? " · " + esc(l.extra) : ""}</span></div><span class="badge ${(LEAD_ST[l.status] || ["", ""])[1]}">${(LEAD_ST[l.status] || [esc(l.status)])[0]}</span></div>`).join("")}</div>`
        : `<p class="muted">${tr("Заявок пока нет. Нужна помощь с выбором — загляни в тарифы.")}</p><a class="btn btn-light" href="#/pricing">${tr("Тарифы")}</a>`}
      </div>
    </div>
    <div class="section-head" style="margin-top:32px"><div><span class="eyebrow">${tr("★ Избранное")}</span><h2>${tr("Сохранённые профессии")}</h2></div>${list.length ? `<a class="btn btn-ghost" href="#/favorites">${tr("Всё избранное →")}</a>` : ""}</div>
    ${list.length ? `<div class="grid g4">${list.slice(0, 8).map(p => profCard(p, res)).join("")}</div>`
      : `<div class="card"><p class="muted" style="margin:0 0 12px">${tr("Пока пусто. Открой профессию и нажми «☆ В избранное».")}</p><a class="btn btn-primary" href="#/professions">${tr("Открыть каталог →")}</a></div>`}`;
}

/* ----- favorites ----- */
pages.favorites = () => {
  const res = results(), list = favs().map(id => PMAP[id]).filter(Boolean);
  const head = `<span class="eyebrow">${tr("Избранное")}</span><h1 style="margin-top:8px">${tr("Сохранённые профессии")}</h1>`;
  if (!list.length) return `<section class="section-sm"><div class="wrap">${head}
    <div class="empty card" style="margin-top:18px"><div class="ee">☆</div><h2 style="font-size:24px">${tr("Пока пусто")}</h2><p>${tr("Открой профессию и нажми «☆ В избранное» — она появится здесь и в твоём профиле на любом устройстве.")}</p><a class="btn btn-primary btn-lg" href="#/professions">${tr("Открыть каталог →")}</a></div>
  </div></section>`;
  const word = list.length === 1 ? tr("профессия") : list.length < 5 ? tr("профессии") : tr("профессий");
  return `<section class="section-sm"><div class="wrap">${head}
    <div class="section-head" style="margin-bottom:18px"><p class="muted">${list.length} ${word} ${tr("— твой короткий список. Сравни их между собой или убери лишние.")}</p>
      ${list.length >= 2 ? `<button class="btn btn-primary" data-act="fav-cmp">${tr("⚖️ Сравнить")} ${list.length > 3 ? tr("первые 3") : tr("все")}</button>` : ""}</div>
    <div class="grid g4">${list.map(p => `<div class="fav-item">${profCard(p, res)}<div class="fav-actions"><button class="btn btn-light btn-sm" data-act="fav" data-v="${p.id}">${tr("Убрать")}</button><button class="btn btn-ghost btn-sm" data-act="cmp" data-v="${p.id}">${cmpList().includes(p.id) ? tr("✓ В сравнении") : tr("⚖️ Сравнить")}</button></div></div>`).join("")}</div>
  </div></section>`;
};

/* ----- compare ----- */
pages.compare = () => {
  const ids = cmpList(), list = ids.map(id => PMAP[id]), res = results();
  const picker = list.length < CMP_MAX ? `<label class="field" style="max-width:420px">${tr("Добавить профессию")}
      <select class="select" id="cmpAdd"><option value="">${tr("— выбери из 100 профессий —")}</option>${Object.entries(CATS).map(([k, c]) => `<optgroup label="${esc(c.name)}">${PROF.filter(p => p.cat === k && !ids.includes(p.id)).sort((a, b) => a.name.localeCompare(b.name, "ru")).map(p => `<option value="${p.id}">${esc(p.name)}</option>`).join("")}</optgroup>`).join("")}</select></label>` : "";
  const head = `<span class="eyebrow">${tr("Сравнение")}</span><h1 style="margin-top:8px">${tr("Сравни профессии")}</h1>
    <p class="muted" style="max-width:680px">${tr("Выбери 2–3 профессии и посмотри рядом: зарплаты, востребованность, предметы ЕНТ, срок обучения, плюсы и минусы.")}</p>`;
  if (list.length < 2) {
    return `<section class="section-sm"><div class="wrap">${head}
      <div class="card" style="margin-top:18px">${list.length ? `<p style="margin-top:0">${tr("Уже выбрано:")} <b>${esc(list[0].name)}</b>${tr(". Добавь ещё одну профессию.")}</p>` : `<p style="margin-top:0">${tr("Пока ничего не выбрано. Добавь профессии здесь или кнопкой «Добавить к сравнению» на странице профессии.")}</p>`}
        ${picker}<div class="btn-row" style="margin-top:14px"><a class="btn btn-light" href="#/professions">${tr("Открыть каталог")}</a>${list.length ? `<button class="btn btn-ghost" data-act="cmp-clear">${tr("Очистить")}</button>` : ""}</div></div>
    </div></section>`;
  }
  const best = (vals, hi = true) => { const m = hi ? Math.max(...vals) : Math.min(...vals); return vals.map(v => v === m && vals.filter(x => x === m).length < vals.length); };
  const row = (label, cells, marks) => `<tr><th scope="row">${label}</th>${cells.map((c, i) => `<td class="${marks && marks[i] ? "best" : ""}">${c}</td>`).join("")}</tr>`;
  const sal = k => list.map(p => p.salary[k]);
  const ul = arr => `<ul class="cmp-ul">${arr.map(x => `<li>${esc(x)}</li>`).join("")}</ul>`;
  const matches = res ? list.map(p => matchScore(p, res)) : null;
  return `<section class="section-sm"><div class="wrap">${head}
    <div class="cmp-wrap" style="margin-top:18px"><table class="cmp">
      <thead><tr><th scope="col"><span class="tiny">${tr("Профессия")}</span></th>${list.map(p => `<th scope="col"><div class="cmp-h"><span class="pe">${p.emoji}</span><a href="#/p/${p.id}">${esc(p.name)}</a><button class="cmp-x" data-act="cmp" data-v="${p.id}" aria-label="${esc(tr("Убрать {x} из сравнения", { x: p.name }))}">×</button></div></th>`).join("")}</tr></thead>
      <tbody>
        ${row(tr("Сфера"), list.map(p => esc((CATS[p.cat] || {}).name)))}
        ${matches ? row(tr("Совпадение с тобой"), matches.map(m => m + "%"), best(matches)) : ""}
        ${row(tr("Зарплата: начинающий"), sal("junior").map(money), best(sal("junior")))}
        ${row(tr("Зарплата: опытный"), sal("middle").map(money), best(sal("middle")))}
        ${row(tr("Зарплата: эксперт"), sal("senior").map(money), best(sal("senior")))}
        ${row(tr("Востребованность"), list.map(p => DEMAND[p.demand][0]), best(list.map(p => p.demand)))}
        ${row(tr("Предметы ЕНТ"), list.map(p => esc(p.ent.join(" + "))))}
        ${row(tr("Срок обучения"), list.map(p => yearsLabel(p.years)), best(list.map(p => p.years), false))}
        ${row(tr("Тип интересов"), list.map(p => p.riasec.split("").map(t => R[t].name).join(", ")))}
        ${row(tr("Утро специалиста"), list.map(p => p.day[0] ? `<b>${esc(p.day[0][0])}</b> ${esc(p.day[0][1])}` : "—"))}
        ${row(tr("Плюсы"), list.map(p => ul(p.pros.slice(0, 3))))}
        ${row(tr("Минусы"), list.map(p => ul(p.cons.slice(0, 3))))}
        ${row(tr("Карьера"), list.map(p => esc(p.career[0]) + " → " + esc(p.career[p.career.length - 1])))}
        ${row(tr("Вузы Казахстана"), list.map(p => { const u = (p.unis || []).map(x => UMAP[x]).filter(Boolean); return u.length ? u.slice(0, 3).map(x => `<a href="#/u/${x.id}">${esc(x.short || x.name)}</a>`).join(", ") + (u.length > 3 ? ` ${tr("и ещё")} ${u.length - 3}` : "") : "—"; }))}
      </tbody></table></div>
    <p class="tiny" style="margin:10px 0 0">${tr("Зелёным выделено лучшее значение в строке. Зарплаты — ориентир по вакансиям в Казахстане, ₸ в месяц.")}</p>
    <div class="toolbar" style="margin-top:18px;align-items:end">${picker}<button class="btn btn-ghost" data-act="cmp-clear">${tr("Очистить сравнение")}</button></div>
  </div></section>`;
};

pages.profession = (id) => {
  const p = PMAP[id]; if (!p) return notFound();
  const res = results(), m = matchScore(p, res), cat = CATS[p.cat] || {}, fav = favs().includes(p.id), inCmp = cmpList().includes(p.id);
  const unis = (p.unis || []).map(u => UMAP[u]).filter(Boolean);
  const maxSal = p.salary.senior;
  const similar = PROF.filter(x => x.id !== p.id && (x.cat === p.cat || x.riasec.slice(0, 2) === p.riasec.slice(0, 2))).slice(0, 4);
  const abroad = p.cat === "med" ? ["germany", "hungary", "czech"] : p.cat === "it" ? ["korea", "germany", "usa"] : p.cat === "eng" ? ["germany", "korea", "china"] : p.cat === "biz" ? ["uk", "usa", "italy"] : p.cat === "art" ? ["italy", "korea", "uk"] : ["turkey", "hungary", "germany"];
  return `<section class="section-sm"><div class="wrap">
    <a class="back" href="#/professions">${tr("← Все профессии")}</a>
    <div class="dhero">
      <div style="display:flex;justify-content:space-between;gap:12px;position:relative;z-index:1">
        <div class="big-emoji">${p.emoji}</div>
        <button class="fav ${fav ? "on" : ""}" data-act="fav" data-v="${p.id}" aria-pressed="${fav}">${fav ? tr("★ В избранном") : tr("☆ В избранное")}</button>
      </div>
      <div class="chips" style="margin-bottom:12px;position:relative;z-index:1"><span class="badge">${esc(cat.name)}</span>${m ? `<span class="badge">${m}${tr("% совпадение с тобой")}</span>` : ""}<span class="badge">${p.riasec.split("").map(t => R[t].emoji + " " + R[t].name).join(" · ")}</span></div>
      <h1 style="position:relative;z-index:1">${esc(p.name)}</h1>
      <p style="position:relative;z-index:1">${esc(p.tagline)}</p>
    </div>
    <div class="facts">
      <div class="fact"><div class="fl">${tr("Зарплата")}</div><div class="fv">${kMoney(p.salary.junior)} – ${kMoney(p.salary.senior)}</div></div>
      <div class="fact"><div class="fl">${tr("Востребованность")}</div><div class="fv">${DEMAND[p.demand][0]}</div></div>
      <div class="fact"><div class="fl">${tr("Предметы ЕНТ")}</div><div class="fv" style="font-size:16px">${esc(p.ent.join(" + "))}</div></div>
      <div class="fact"><div class="fl">${tr("Учиться")}</div><div class="fv">${yearsLabel(p.years)}</div></div>
    </div>
    <div class="tabs" role="tablist">${[["overview", tr("Обзор")], ["day", tr("День из жизни")], ["money", tr("Зарплата и карьера")], ["study", tr("Где учиться")], ["pc", tr("Плюсы и минусы")]].map(([k, n], i) => `<button class="tab ${i === 0 ? "on" : ""}" data-act="tab" data-v="${k}" role="tab">${n}</button>`).join("")}</div>
    <div class="layout2">
      <div>
        <div class="tabpane" data-pane="overview">
          <div class="card"><h3>${tr("Чем занимается")}</h3><p style="font-size:17px">${esc(p.about)}</p>
            <h4 style="margin-top:20px">${tr("Рутина — то, о чём не говорят в рекламе")}</h4><ul class="list">${p.tasks.map(t => `<li>${esc(t)}</li>`).join("")}</ul></div>
          <div class="grid g2" style="margin-top:18px">
            <div class="card"><h3>Hard skills</h3><div class="chips">${p.skills.hard.map(s => `<span class="badge b-primary" style="font-size:14px;padding:7px 12px">${esc(s)}</span>`).join("")}</div></div>
            <div class="card"><h3>${tr("Личные качества")}</h3><div class="chips">${p.skills.soft.map(s => `<span class="badge b-mint" style="font-size:14px;padding:7px 12px">${esc(s)}</span>`).join("")}</div></div>
          </div>
          <div class="card" style="margin-top:18px"><h3>${tr("Интересный факт")}</h3><p style="margin:0">${esc(p.fact)}</p></div>
          <div class="card" style="margin-top:18px"><h3>${tr("Тебе подойдёт, если ты…")}</h3><ul class="list">${p.riasec.split("").map(t => `<li><b>${R[t].emoji} ${R[t].name}:</b>&nbsp;${esc(R[t].short.toLowerCase())}</li>`).join("")}</ul></div>
        </div>
        <div class="tabpane" data-pane="day" hidden>
          <div class="card"><h3>${tr("Один день из жизни")}</h3><p class="muted small">${tr("Типичный рабочий день — по часам.")}</p>
            <div class="timeline">${p.day.map(([t, w]) => `<div class="tl"><div class="time">${esc(t)}</div><div class="what">${esc(w)}</div></div>`).join("")}</div></div>
          <div class="vlog" style="margin-top:18px"><div class="play">▶</div><h3>1 Day Vlog: ${esc(p.name)}</h3><p style="opacity:.85;margin:0 0 14px">${tr("Видео-влог реального специалиста: как проходит его день, какие задачи он решает. Скоро на платформе.")}</p><button class="btn btn-accent btn-sm" data-act="notify" data-v="${p.id}">${tr("Сообщить о выходе")}</button></div>
          <div class="tryit" style="margin-top:18px"><h3>${tr("Попробуй сегодня")}</h3><p style="margin:0">${esc(p.tryNow)}</p></div>
        </div>
        <div class="tabpane" data-pane="money" hidden>
          <div class="card"><h3>${tr("Зарплата в Казахстане")}</h3><p class="muted small">${tr("₸ в месяц до налогов, ориентир по вакансиям 2025 года. В Алматы и Астане обычно выше.")}</p>
            <div class="salary">${[[tr("Начинающий"), p.salary.junior], [tr("Опытный"), p.salary.middle], [tr("Эксперт"), p.salary.senior]].map(([l, v]) => `<div class="sal-row"><span>${l}</span><div class="sal-bar"><span style="width:${Math.max(8, v / maxSal * 100)}%"></span></div><span class="v">${money(v)}</span></div>`).join("")}</div></div>
          <div class="card" style="margin-top:18px"><h3>${tr("Карьерная лестница")}</h3><div class="ladder">${p.career.map((s, i) => `<div class="rung"><span class="rn">${i + 1}</span><span>${esc(s)}</span></div>`).join("")}</div></div>
        </div>
        <div class="tabpane" data-pane="study" hidden>
          <div class="card"><h3>${tr("Как поступить")}</h3>
            <div class="kv" style="margin-bottom:14px"><div><small>${tr("Профильные предметы ЕНТ")}</small><b>${esc(p.ent.join(" + "))}</b></div><div><small>${tr("Срок обучения")}</small><b>${esc(p.study.split("·")[0])}</b></div></div>
            <p class="muted" style="margin:0">${esc(p.study)}</p></div>
          <div class="card" style="margin-top:18px"><h3>${tr("Вузы Казахстана")}</h3><p class="small muted">${tr("Порог ЕНТ и ориентир проходного балла на грант. Цифры меняются каждый год — сверяйся с сайтом вуза.")}</p>
            <div class="grid" style="gap:10px">${unis.map(uniRow).join("") || `<p class="muted">${tr("Скоро добавим.")}</p>`}</div></div>
          <div class="card" style="margin-top:18px"><h3>${tr("Учиться за рубежом")}</h3><p class="small muted">${tr("Страны, сильные в этом направлении, со стипендиями для казахстанцев.")}</p>
            <div class="chips">${abroad.map(a => AMAP[a]).filter(Boolean).map(a => `<a class="chip" href="#/abroad/${a.id}">${flag(a)} ${a.name}</a>`).join("")}<a class="chip" href="#/abroad">${tr("Все страны →")}</a></div></div>
        </div>
        <div class="tabpane" data-pane="pc" hidden>
          <div class="grid g2"><div class="card"><h3>${tr("Плюсы")}</h3><ul class="list plus">${p.pros.map(t => `<li>${esc(t)}</li>`).join("")}</ul></div>
          <div class="card"><h3>${tr("Минусы")}</h3><ul class="list minus">${p.cons.map(t => `<li>${esc(t)}</li>`).join("")}</ul></div></div>
        </div>
      </div>
      <aside class="sticky-side">
        ${m ? `<div class="card" style="text-align:center"><span class="tiny">${tr("Совпадение с твоим профилем")}</span><div style="font-family:var(--display);font-size:52px;font-weight:700;color:${m >= 80 ? "var(--mint)" : m >= 65 ? "#ca8a04" : "var(--ink-3)"}">${m}%</div><p class="small muted" style="margin:0">${m >= 80 ? tr("Отличное совпадение — стоит изучить подробно!") : m >= 65 ? tr("Хорошее совпадение — присмотрись.") : tr("Не самое сильное совпадение, но интерес важнее теста.")}</p></div>`
          : `<div class="card"><h3>${tr("Подходит ли тебе?")}</h3><p class="small muted">${tr("Пройди тест за 7 минут и узнай процент совпадения с каждой профессией.")}</p><a class="btn btn-primary btn-block" href="#/test">${tr("Пройти тест")}</a></div>`}
        <div class="card" style="margin-top:16px"><h3>${tr("Сравнить с другими")}</h3><p class="small muted">${tr("Зарплата, предметы ЕНТ, срок учёбы, плюсы и минусы — рядом, в одной таблице.")}</p>
          <button class="btn ${inCmp ? "btn-primary" : "btn-light"} btn-block" data-act="cmp" data-v="${p.id}" aria-pressed="${inCmp}">${inCmp ? tr("✓ В сравнении") : tr("⚖️ Добавить к сравнению")}</button>
          ${cmpList().length ? `<a class="btn btn-ghost btn-block" style="margin-top:6px" href="#/compare">${tr("Открыть сравнение (")}${cmpList().length}) →</a>` : ""}</div>
        <div class="card" style="margin-top:16px"><h3>${tr("Поговорить со специалистом")}</h3><p class="small muted">${tr("60 минут с практикующим специалистом: честно о профессии изнутри.")}</p><button class="btn btn-accent btn-block" data-act="order" data-plan="mentor" data-v="${esc(p.name)}">${tr("Записаться к ментору")}</button></div>
        <div class="card" style="margin-top:16px"><h3>${tr("Похожие профессии")}</h3><div class="grid" style="gap:8px">${similar.map(x => `<a class="unirow" href="#/p/${x.id}"><div class="ue">${x.emoji}</div><div class="ux"><b>${esc(x.name)}</b><span>${kMoney(x.salary.junior)} – ${kMoney(x.salary.senior)}</span></div></a>`).join("")}</div></div>
      </aside>
    </div>
  </div></section>`;
};

/* ----- universities ----- */
pages.unis = (q) => {
  const city = q.get("city") || "all", cat = q.get("cat") || "all", s = (q.get("q") || "").trim().toLowerCase();
  const cities = [...new Set(UNIS.map(u => u.city.split(" ")[0]))];
  const list = UNIS.filter(u => (city === "all" || u.city.startsWith(city)) && (cat === "all" || u.cats.includes(cat)) && (!s || (u.name + u.short + u.about).toLowerCase().includes(s)));
  const E = window.ENT_INFO;
  return `<section class="section-sm"><div class="wrap">
    <span class="eyebrow">${tr("Вузы Казахстана")}</span><h1 style="margin-top:8px">${tr("Куда поступать")}</h1><span class="updated">${tr("Пороги ЕНТ и правила приёма:")} ${UPDATED}</span>
    <div class="grid g2" style="margin:18px 0 26px">
      <div class="card"><h3>${tr("ЕНТ: {n} баллов", { n: E.max })}</h3><table class="ent-table">${E.parts.map(([n, v]) => `<tr><td>${n}</td><td>${v}</td></tr>`).join("")}</table></div>
      <div class="card"><h3>${tr("Пороговые баллы")}</h3><table class="ent-table">${E.thresholds.map(([n, v]) => `<tr><td>${n}</td><td>${tr("от {x}", { x: v })}</td></tr>`).join("")}</table><p class="tiny" style="margin:10px 0 0">${tr("По приказу МНВО РК (2025). С 2026 года вузы вправе устанавливать свой проходной балл. Проходной на грант — значительно выше порога.")}</p></div>
    </div>
    <div class="toolbar"><label class="search"><input id="usearch" type="search" placeholder="${esc(tr("Найти вуз…"))}" value="${esc(q.get("q") || "")}" aria-label="${esc(tr("Поиск вуза"))}"></label>
      <select class="select" id="ucat" aria-label="${esc(tr("Направление"))}"><option value="all">${tr("Все направления")}</option>${Object.entries(CATS).map(([k, c]) => `<option value="${k}" ${cat === k ? "selected" : ""}>${c.name}</option>`).join("")}</select></div>
    <div class="hscroll"><div class="chips">${["all"].concat(cities).map(c => `<button class="chip ${city === c ? "on" : ""}" data-act="ucity" data-v="${c}">${c === "all" ? tr("Все города") : c}</button>`).join("")}</div></div>
    <p class="tiny" style="margin:12px 0">${tr("Найдено:")} ${list.length}</p>
    <div class="grid g3">${list.map(uniCard).join("")}</div>
  </div></section>`;
};

pages.uni = (id) => {
  const u = UMAP[id]; if (!u) return notFound();
  const profs = PROF.filter(p => (p.unis || []).includes(u.id));
  const maps = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(u.name + " " + u.city);
  const siteHref = u.site || ("https://www.google.com/search?q=" + encodeURIComponent(u.name + tr(" официальный сайт")));
  return `<section class="section-sm"><div class="wrap">
    <a class="back" href="#/unis">${tr("← Все вузы")}</a>
    <div class="dhero"><div class="big-emoji">${u.emoji}</div>
      <div class="chips" style="margin-bottom:12px"><span class="badge">${esc(u.city)}</span><span class="badge">${esc(u.type)}</span>${u.founded ? `<span class="badge">${tr("с {y} года", { y: u.founded })}</span>` : ""}<span class="badge">${esc(u.lang)}</span></div>
      <h1>${esc(u.name)}</h1><p>${esc(u.about)}</p></div>
    <div class="facts">
      <div class="fact"><div class="fl">${tr("Порог")}</div><div class="fv">${esc(u.threshold)}</div></div>
      <div class="fact"><div class="fl">${tr("Грант (ориентир)")}</div><div class="fv" style="font-size:16px">${esc(u.grant)}</div></div>
      <div class="fact"><div class="fl">${tr("Платно")}</div><div class="fv" style="font-size:16px">${esc(u.tuition)}</div></div>
      <div class="fact"><div class="fl">${tr("Общежитие")}</div><div class="fv">${u.dorm ? tr("Есть") : tr("Нет")}</div></div>
    </div>
    <div class="layout2" style="margin-top:20px">
      <div>
        <div class="card"><h3>${tr("Поступление")}</h3><p style="margin:0">${esc(u.admission)}</p></div>
        <div class="card" style="margin-top:18px"><h3>${tr("Сильные стороны")}</h3><ul class="list">${u.strengths.map(s => `<li>${esc(s)}</li>`).join("")}</ul></div>
        <div class="card" style="margin-top:18px"><h3>${tr("Профессии, которым здесь учат")}</h3>${profs.length ? `<div class="grid g2" style="gap:10px">${profs.map(x => `<a class="unirow" href="#/p/${x.id}"><div class="ue">${x.emoji}</div><div class="ux"><b>${esc(x.name)}</b><span>${tr("ЕНТ:")} ${esc(x.ent.join(" + "))}</span></div></a>`).join("")}</div>` : `<p class="muted">${tr("Направления:")} ${u.cats.map(c => CATS[c].name).join(", ")}.</p>`}</div>
      </div>
      <aside class="sticky-side">
        <div class="vlog"><div class="play"></div><h3>3D Campus Tour</h3><p style="opacity:.85;margin:0 0 14px">${tr("Виртуальная прогулка по кампусу — готовим вместе с вузами. Пока можно посмотреть панорамы на карте.")}</p><a class="btn btn-accent btn-sm" href="${maps}" target="_blank" rel="noopener">${tr("Кампус на карте")}</a></div>
        <div class="card" style="margin-top:16px"><a class="btn btn-primary btn-block" href="${esc(siteHref)}" target="_blank" rel="noopener">${u.site ? tr("Официальный сайт ↗") : tr("Найти официальный сайт ↗")}</a><a class="btn btn-light btn-block" style="margin-top:10px" href="https://testcenter.kz" target="_blank" rel="noopener">${tr("ЕНТ на testcenter.kz ↗")}</a><p class="tiny" style="margin:12px 0 0">${tr("Данные — ориентир по открытым источникам. Точные баллы и стоимость уточняй в приёмной комиссии.")}</p></div>
        <div class="card" style="margin-top:16px"><h3>${tr("Нужна помощь с выбором вуза?")}</h3><p class="small muted">${tr("В Career Pack подберём вузы под твои баллы ЕНТ.")}</p><button class="btn btn-accent btn-block" data-act="order" data-plan="pack">Career Pack</button></div>
      </aside>
    </div>
  </div></section>`;
};

/* ----- abroad ----- */
pages.abroad = (q) => {
  const lvl = q.get("lvl") === "master" ? "master" : "bachelor";
  return `<section class="section-sm"><div class="wrap">
    <span class="eyebrow">${tr("За рубежом")}</span><h1 style="margin-top:8px">${tr("Учёба за границей")}</h1>
    <p class="muted" style="max-width:680px">${tr("Экзамены, документы, стипендии и дедлайны для поступления из Казахстана. Выбери уровень и страну.")}</p>
    <div class="chips" style="margin:16px 0 22px"><button class="chip ${lvl === "bachelor" ? "on" : ""}" data-act="lvl" data-v="bachelor">${tr("Бакалавриат")}</button><button class="chip ${lvl === "master" ? "on" : ""}" data-act="lvl" data-v="master">${tr("Магистратура")}</button></div>
    <div class="grid g3">${ABROAD.map(a => { const L = a[lvl]; return `<a class="card hover ucard" href="#/abroad/${a.id}?lvl=${lvl}"><div class="uh"><div class="ue">${flag(a, 30)}</div><div><h3>${a.name}</h3><span class="tiny">${esc(a.lang)}</span></div></div><p class="small muted" style="margin:0;flex:1">${esc(a.why)}</p><div class="kv"><div><small>${tr("Экзамены")}</small><b>${esc(L.exams[0].split(" ")[0])}${L.exams.length > 1 ? " +" + (L.exams.length - 1) : ""}</b></div><div><small>${tr("Стипендия")}</small><b>${esc(L.grants[0].split(" (")[0].split(" —")[0])}</b></div></div></a>`; }).join("")}</div>
    <div class="cta-band" style="margin-top:36px"><div><h2>${tr("Поступаешь за рубеж?")}</h2><p>${tr("Подберём страну, вузы и стипендии, проверим мотивационное письмо.")}</p></div><button class="btn btn-accent btn-lg" data-act="order" data-plan="abroad">${tr("Оставить заявку")}</button></div>
  </div></section>`;
};
pages.country = (id, q) => {
  const a = AMAP[id]; if (!a) return notFound();
  const lvl = q.get("lvl") === "master" ? "master" : "bachelor", L = a[lvl];
  const block = (t, arr, cls) => `<div class="card"><h3>${t}</h3><ul class="list ${cls || ""}">${arr.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>`;
  return `<section class="section-sm"><div class="wrap">
    <a class="back" href="#/abroad?lvl=${lvl}">${tr("← Все страны")}</a>
    <div class="dhero"><div class="big-emoji">${flag(a, 54)}</div><div class="chips" style="margin-bottom:12px"><span class="badge">${esc(a.lang)}</span><span class="badge">${esc(a.cost)}</span></div><h1>${tr("Учёба:")} ${a.name}</h1><p>${esc(a.why)}</p></div>
    <div class="chips" style="margin:20px 0"><a class="chip ${lvl === "bachelor" ? "on" : ""}" href="#/abroad/${a.id}?lvl=bachelor">${tr("Бакалавриат")}</a><a class="chip ${lvl === "master" ? "on" : ""}" href="#/abroad/${a.id}?lvl=master">${tr("Магистратура")}</a></div>
    <div class="grid g2">${block(tr("Экзамены и баллы"), L.exams)}${block(tr("Документы"), L.docs)}${block(tr("Гранты и стипендии"), L.grants, "plus")}<div class="card"><h3>${tr("Дедлайны")}</h3><p style="font-size:17px;margin:0">${esc(L.deadlines)}</p><p class="tiny" style="margin:10px 0 0">${tr("Сроки меняются каждый год — проверяй сайт вуза или программы.")}</p></div></div>
    <div class="card" style="margin-top:18px"><h3>${tr("Сильные университеты")}</h3><div class="chips">${a.unis.map(u => `<span class="badge b-sky" style="font-size:14px;padding:8px 12px">${esc(u)}</span>`).join("")}</div></div>
    <div class="cta-band" style="margin-top:28px"><div><h2>${tr("Поможем поступить: {c}", { c: a.name })}</h2><p>${tr("Стратегия, документы, дедлайны, проверка мотивационного письма.")}</p></div><button class="btn btn-accent btn-lg" data-act="order" data-plan="abroad" data-v="${esc(a.name)}">${tr("Оставить заявку")}</button></div>
  </div></section>`;
};

/* ----- opportunities ----- */
pages.opps = (q) => {
  const t = q.get("type") || "all", types = [...new Set(OPPS.map(o => o.type))];
  const list = OPPS.filter(o => t === "all" || o.type === t);
  return `<section class="section-sm"><div class="wrap">
    <span class="eyebrow">${tr("Возможности")}</span><h1 style="margin-top:8px">${tr("Стипендии, олимпиады и стажировки")}</h1>
    <p class="muted" style="max-width:680px">${tr("Регулярные программы для школьников и студентов из Казахстана. Новости, вакансии и стажировки партнёров будут появляться здесь.")}</p>
    <div class="hscroll" style="margin:16px -20px 20px"><div class="chips">${["all"].concat(types).map(x => `<button class="chip ${t === x ? "on" : ""}" data-act="otype" data-v="${x}">${x === "all" ? tr("Все") : x}</button>`).join("")}</div></div>
    <div class="grid g3">${list.map(oppCard).join("")}</div>
    <div class="card" style="margin-top:28px;display:flex;gap:18px;align-items:center;justify-content:space-between;flex-wrap:wrap"><div><h3 style="margin:0 0 4px">${tr("Не пропусти дедлайны")}</h3><p class="muted" style="margin:0">${tr("Подпишись — пришлём новые стажировки и стипендии.")}</p></div><button class="btn btn-primary" data-act="order" data-plan="news">${tr("Подписаться")}</button></div>
  </div></section>`;
};

/* ----- pricing (MVO) ----- */
pages.pricing = () => {
  const plans = C.plans || [];
  return `<section class="section-sm"><div class="wrap">
    <div class="center" style="max-width:720px;margin:0 auto 30px"><span class="eyebrow">${tr("Тарифы")}</span><h1 style="margin-top:8px">${tr("Выбор профессии — с поддержкой")}</h1><p class="muted">${tr("Тесты и каталог — бесплатно навсегда. Персональная помощь — когда она нужна.")}</p></div>
    <div class="grid g4">${plans.map(pl => `<div class="card plan ${pl.featured ? "featured" : ""}">${pl.featured ? `<span class="ribbon">${tr("Популярный")}</span>` : ""}<div><h3 style="margin:0">${esc(tr(pl.name))}</h3><p class="small muted" style="margin:4px 0 0">${esc(tr(pl.desc))}</p></div><div class="price">${pl.price ? money(pl.price) : "0 ₸"}<small style="display:block">${esc(tr(pl.period))}</small></div><ul class="list">${pl.features.map(f => `<li>${esc(tr(f))}</li>`).join("")}</ul>${pl.price ? `<button class="btn ${pl.featured ? "btn-primary" : "btn-light"} btn-block" data-act="order" data-plan="${pl.id}">${esc(tr(pl.cta))}</button>` : `<a class="btn btn-light btn-block" href="#/test">${esc(tr(pl.cta))}</a>`}</div>`).join("")}</div>
    <div class="grid g3" style="margin-top:30px">
      <div class="card"><h3>${tr("1️⃣ Оставь заявку")}</h3><p class="muted" style="margin:0">${tr("Выбери тариф и оставь контакт — мы ответим в течение дня.")}</p></div>
      <div class="card"><h3>${tr("2️⃣ Оплати удобно")}</h3><p class="muted" style="margin:0">${tr("Kaspi перевод или Kaspi QR. Чек приходит сразу.")}</p></div>
      <div class="card"><h3>${tr("3️⃣ Получи результат")}</h3><p class="muted" style="margin:0">${tr("Консультация онлайн и персональный отчёт в течение 3 дней.")}</p></div>
    </div>
    <div class="callout" style="margin-top:22px">${tr("Если результат консультации не оправдал ожиданий — вернём деньги в течение 7 дней.")} ${C.legal ? esc(C.legal) + "." : ""}</div>
    <div class="section"><div class="wrap" style="max-width:820px;padding:0"><h2 class="center">${tr("Вопросы об оплате")}</h2><div class="faq">${[
      [tr("Как проходит оплата?"), tr("После заявки мы свяжемся с тобой, подтвердим время консультации и отправим реквизиты Kaspi. Оплата — переводом или по Kaspi QR.")],
      [tr("Может ли оплатить родитель?"), tr("Да, чаще всего так и бывает. Родитель может присутствовать на консультации.")],
      [tr("Что если я ещё в 9 классе?"), tr("Отлично — чем раньше, тем больше времени выбрать предметы ЕНТ и подготовиться.")]
    ].map(([q2, a2]) => `<details><summary>${q2}</summary><p>${a2}</p></details>`).join("")}</div></div></div>
  </div></section>`;
};

function orderForm(planId, extra) {
  const plans = (C.plans || []).concat([{ id: "news", name: tr("Подписка на возможности"), price: 0 }]);
  const pl = plans.find(p => p.id === planId) || plans[1];
  const res = results();
  track("order_open");
  modal(`<h2 style="font-size:24px">${esc(tr(pl.name))}</h2>
    ${pl.price ? `<p class="muted">${money(pl.price)} · ${esc(tr(pl.period || ""))}</p>` : `<p class="muted">${tr("Бесплатно")}</p>`}
    <form class="form" id="orderForm">
      <input type="hidden" name="plan" value="${esc(pl.name)}"><input type="hidden" name="extra" value="${esc(extra || "")}">
      <label class="field">${tr("Имя")}<input name="name" required minlength="2" maxlength="60" placeholder="${esc(tr("Как к тебе обращаться"))}" autocomplete="given-name" value="${esc(ME ? ME.name : "")}"></label>
      <label class="field">${tr("WhatsApp / телефон")}<input name="phone" required inputmode="tel" placeholder="+7 7__ ___ __ __" autocomplete="tel" maxlength="20"></label>
      <label class="field">${tr("Класс / статус")}<select name="grade"><option>${tr("9 класс")}</option><option>${tr("10 класс")}</option><option selected>${tr("11 класс")}</option><option>${tr("12 класс")}</option><option>${tr("Студент")}</option><option>${tr("Выпускник вуза")}</option><option>${tr("Родитель")}</option></select></label>
      ${pl.price ? `<label class="field">${tr("Комментарий (необязательно)")}<textarea name="comment" maxlength="500" placeholder="${extra ? tr("Про: ") + esc(extra) : tr("Что хочешь обсудить?")}"></textarea></label>` : ""}
      <input type="text" name="website" tabindex="-1" autocomplete="off" style="position:absolute;left:-9999px" aria-hidden="true">
      <label class="check"><input type="checkbox" required> <span>${tr("Принимаю {offer} и даю согласие на обработку персональных данных по {privacy}. Если мне нет 18 лет — согласие даёт мой родитель или законный представитель.", { offer: `<a href="#/offer" target="_blank">${tr("оферту")}</a>`, privacy: `<a href="#/privacy" target="_blank">${tr("политике конфиденциальности")}</a>` })}</span></label>
      <button class="btn btn-primary btn-lg btn-block" type="submit">${tr("Отправить заявку")}</button>
      ${res ? `<p class="tiny" style="margin:0">${tr("Мы приложим твой код интересов ({code}) — так консультация будет точнее.", { code: res.career.code })}</p>` : ""}
    </form>`);
  $("#orderForm").addEventListener("submit", submitOrder);
  const ph = $("#orderForm [name=phone]");
  ph.addEventListener("input", () => { let d = ph.value.replace(/\D/g, ""); if (d.startsWith("8")) d = "7" + d.slice(1); if (d && !d.startsWith("7")) d = "7" + d; d = d.slice(0, 11); const p = [d.slice(1, 4), d.slice(4, 7), d.slice(7, 9), d.slice(9, 11)].filter(Boolean); ph.value = d ? "+7 " + p.join(" ") : ""; });
}
async function submitOrder(e) {
  e.preventDefault();
  const f = new FormData(e.target), d = Object.fromEntries(f.entries()), res = results();
  if ((d.phone || "").replace(/\D/g, "").length < 11) { toast(tr("Проверь номер телефона")); return; }
  d.code = res ? res.career.code : ""; d.page = location.hash; d.ts = new Date().toISOString();
  const btn = e.target.querySelector("button[type=submit]"); btn.disabled = true; btn.textContent = tr("Отправляем…");
  const orders = store.get("orders", []); orders.push(d); store.set("orders", orders);
  let sent = false;
  try { const r = await fetch("/api/lead", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(d) }); sent = r.ok; } catch (err) {}
  if (sent) track("order_sent");
  const msg = `Здравствуйте! Заявка с сайта BolashaqMaman%0AТариф: ${d.plan}${d.extra ? " (" + d.extra + ")" : ""}%0AИмя: ${d.name}%0AТелефон: ${d.phone}%0AСтатус: ${d.grade}${d.code ? "%0AКод интересов: " + d.code : ""}${d.comment ? "%0AКомментарий: " + d.comment : ""}`.replace(/ /g, "%20");
  const wa = C.whatsapp ? `https://wa.me/${C.whatsapp}?text=${msg}` : "", tg = C.telegram ? `https://t.me/${C.telegram}` : "";
  const plan = (C.plans || []).find(p => p.name === d.plan);
  modal(`<div class="center"><div style="font-size:56px">🎉</div><h2 style="font-size:24px">${sent ? tr("Заявка отправлена!") : tr("Почти готово!")}</h2>
    <p class="muted">${sent ? tr("Мы свяжемся с тобой в течение дня.") : tr("Отправь заявку в мессенджер — так мы ответим быстрее.")}</p></div>
    <div class="grid" style="gap:10px;margin-top:10px">
      ${wa ? `<a class="btn btn-primary btn-lg btn-block" style="background:#25D366;box-shadow:none" href="${wa}" target="_blank" rel="noopener">${tr("Написать в WhatsApp")}</a>` : ""}
      ${tg ? `<a class="btn btn-light btn-lg btn-block" href="${tg}" target="_blank" rel="noopener">${tr("Написать в Telegram")}</a>` : ""}
      ${plan && plan.price && C.kaspiPhone ? `<div class="callout">${tr("{b}Оплата Kaspi:{/b} перевод {sum} на номер {phone}. В комментарии укажи своё имя.", { b: "<b>", "/b": "</b>", sum: money(plan.price), phone: "<b>" + esc(C.kaspiPhone) + "</b>" + (C.kaspiName ? " (" + esc(C.kaspiName) + ")" : "") })}${C.kaspiPayLink ? `<br><a class="btn btn-accent btn-sm" style="margin-top:10px" href="${esc(C.kaspiPayLink)}" target="_blank" rel="noopener">${tr("Оплатить через Kaspi")}</a>` : ""}</div>` : ""}
      ${!sent && !wa && !tg ? `<div class="callout">${tr("Заявка сохранена. Контакты для связи появятся здесь совсем скоро.")}</div>` : ""}
      <button class="btn btn-ghost" data-act="close-modal">${tr("Закрыть")}</button>
    </div>`);
}

/* ----- legal (тексты — в js/legal.js, общие с публичной страницей /legal) ----- */
const doc = (title, upd, body) => `<section class="section-sm"><div class="wrap doc" style="max-width:820px"><span class="eyebrow">${tr("Документ")}</span><h1 style="margin-top:8px;font-size:clamp(26px,4vw,38px)">${title}</h1><p class="tiny">${tr("Редакция от {d}", { d: upd })}</p><div class="card">${body}</div></div></section>`;
const legalPage = k => { const L = (window.LEGAL || {})[k]; return L ? doc(L.title, L.updated, L.body()) : notFound(); };
pages.offer = () => legalPage("offer");
pages.privacy = () => legalPage("privacy");

function notFound() { return `<div class="wrap"><div class="empty"><div class="ee">🤔</div><h2>${tr("Страница не найдена")}</h2><a class="btn btn-primary" href="#/">${tr("На главную")}</a></div></div>`; }

/* ---------- router ---------- */
function parse() {
  const h = location.hash.replace(/^#\/?/, "");
  const [path, qs] = h.split("?");
  return { parts: path.split("/").filter(Boolean), q: new URLSearchParams(qs || "") };
}
function setQuery(key, val) {
  const { parts, q } = parse();
  if (val === "all" || val === "" || val == null) q.delete(key); else q.set(key, val);
  const s = q.toString(); history.replaceState(null, "", "#/" + parts.join("/") + (s ? "?" + s : ""));
  render(true);
}
const TITLES = { "": tr("Профориентация для школьников Казахстана"), test: tr("Тесты"), results: tr("Мои результаты"), professions: tr("100 профессий"), compare: tr("Сравнение профессий"), favorites: tr("Избранное"), profile: tr("Мой профиль"), unis: tr("Вузы Казахстана"), abroad: tr("Учёба за рубежом"), opps: tr("Возможности"), pricing: tr("Тарифы") };

// Открытая вкладка профессии; после смены языка восстанавливается из I18N.state.
let TAB = (window.I18N && I18N.state && I18N.state.tab) || {};
function setTab(v) { $$(".tab").forEach(t => t.classList.toggle("on", t.dataset.v === v)); $$(".tabpane").forEach(p => p.hidden = p.dataset.pane !== v); }
window.addEventListener("bm:lang", e => { e.detail.tab = TAB; });
let lastRoute = null; // null — чтобы первая отрисовка тоже считалась сменой страницы (page_view)
function render(keepScroll) {
  const { parts, q } = parse(), [a, b] = parts;
  let html, title = TITLES[a || ""] || "";
  if (!a) html = pages.home();
  else if (a === "test" && (b === "psy" || b === "career")) { html = pages.testRun(b); title = b === "psy" ? tr("Психотест") : tr("Профориентационный тест"); }
  else if (a === "test" && b === "done") { html = pages.testDone(); title = tr("Психотест"); }
  else if (a === "test") html = pages.test();
  else if (a === "results") html = pages.results();
  else if (a === "professions") html = pages.professions(q);
  else if (a === "compare") html = pages.compare();
  else if (a === "favorites") html = pages.favorites();
  else if (a === "profile") html = pages.profile();
  else if (a === "p") { html = pages.profession(b); title = (PMAP[b] || {}).name || ""; }
  else if (a === "unis") html = pages.unis(q);
  else if (a === "u") { html = pages.uni(b); title = (UMAP[b] || {}).name || ""; }
  else if (a === "abroad" && b) { html = pages.country(b, q); title = tr("Учёба: ") + ((AMAP[b] || {}).name || ""); }
  else if (a === "abroad") html = pages.abroad(q);
  else if (a === "opps") html = pages.opps(q);
  else if (a === "pricing") html = pages.pricing();
  else if (a === "offer") { html = pages.offer(); title = tr("Публичная оферта"); }
  else if (a === "privacy") { html = pages.privacy(); title = tr("Политика конфиденциальности"); }
  else if (a === "admin") { location.replace("/admin"); return; } // админка переехала на отдельную страницу с проверкой роли
  else html = notFound();
  const main = $("#main");
  const focusId = document.activeElement && document.activeElement.id;
  const caret = focusId && document.activeElement.selectionStart;
  main.innerHTML = html + cmpTray(a || "");
  if (a === "p" && TAB.page === b) setTab(TAB.v); // перерисовка не сбрасывает открытую вкладку
  document.title = (title ? title + " — " : "") + "BolashaqMaman";
  const route = a || "";
  $$("[data-nav]").forEach(l => l.classList.toggle("active", l.dataset.nav === route || (l.dataset.nav === "professions" && route === "p") || (l.dataset.nav === "unis" && route === "u") || (l.dataset.nav === "test" && route === "results")));
  const nf = favs().filter(id => PMAP[id]).length;
  document.querySelectorAll(".fav-count").forEach(el => { el.textContent = nf ? String(nf) : ""; });
  const routeKey = parts.join("/");
  if (routeKey !== lastRoute) trackRoute(a, b);
  if (a === "compare") trackComparison();
  if (!keepScroll && routeKey !== lastRoute) window.scrollTo(0, 0);
  lastRoute = routeKey;
  if (focusId) { const el = document.getElementById(focusId); if (el) { el.focus(); try { el.setSelectionRange(caret, caret); } catch (e) {} } }
  bindPage();
}
// page_view — при каждой смене страницы; profession_view — при открытии карточки профессии.
function trackRoute(a, b) {
  track("page_view", false, a ? (b ? a + "/" + b : a) : "home");
  if (a === "p" && PMAP[b]) track("profession_view", false, b);
}
// comparison — когда на странице сравнения 2+ профессии; один раз на каждый новый набор.
let lastCmpKey = "";
function trackComparison() {
  const ids = cmpList(); if (ids.length < 2) { lastCmpKey = ""; return; }
  const key = ids.slice().sort().join("|");
  if (key !== lastCmpKey) { lastCmpKey = key; track("comparison", false, key); }
}
// search — запрос в каталоге профессий, когда пользователь перестал печатать.
let lastSearch = "";
const trackSearch = debounce(() => {
  const el = $("#psearch"); const q = el ? el.value.trim().toLowerCase().replace(/\s+/g, " ").slice(0, 60) : "";
  if (q.length >= 2 && q !== lastSearch) { lastSearch = q; track("search", false, q); }
}, 1200);
function bindPage() {
  const ps = $("#psearch"); if (ps) { ps.addEventListener("input", debounce(() => setQuery("q", ps.value), 200)); ps.addEventListener("input", trackSearch); }
  const so = $("#psort"); if (so) so.addEventListener("change", () => setQuery("sort", so.value));
  const us = $("#usearch"); if (us) us.addEventListener("input", debounce(() => setQuery("q", us.value), 200));
  const uc = $("#ucat"); if (uc) uc.addEventListener("change", () => setQuery("cat", uc.value));
  if ($("#profileRoot")) loadProfile();
  const ca = $("#cmpAdd"); if (ca) ca.addEventListener("change", () => { if (ca.value) toggleCmp(ca.value); });
}
function debounce(fn, ms) { let t; return () => { clearTimeout(t); t = setTimeout(fn, ms); }; }

document.addEventListener("click", e => {
  const el = e.target.closest("[data-act]"); if (!el) return;
  const act = el.dataset.act, v = el.dataset.v;
  switch (act) {
    case "ans": answer(v); break;
    case "next": next(); break;
    case "prev": prev(); break;
    case "pcat": setQuery("cat", v); break;
    case "ucity": setQuery("city", v); break;
    case "otype": setQuery("type", v); break;
    case "lvl": setQuery("lvl", v); break;
    case "fav": toggleFav(v); break;
    case "tab":
      TAB = { page: parse().parts[1], v }; setTab(v);
      { const tabs = $(".tabs"); const y = tabs.getBoundingClientRect().top + scrollY - 80; if (scrollY > y) scrollTo({ top: y, behavior: "smooth" }); }
      break;
    case "order": orderForm(el.dataset.plan, v); break;
    case "notify": orderForm("news", "1 Day Vlog: " + ((PMAP[v] || {}).name || "")); break;
    case "close-modal": closeModal(); break;
    case "cmp": toggleCmp(v); break;
    case "fav-cmp": store.set("cmp", favs().filter(id => PMAP[id]).slice(0, CMP_MAX)); location.hash = "#/compare"; break;
    case "cmp-clear": store.set("cmp", []); render(true); break;
    case "logout": logout(); break;
    case "reset":
      if (confirm(tr("Сбросить результаты обоих тестов?"))) { ["psy", "career", "psy_progress", "career_progress"].forEach(store.del); T = null; pushResults(); location.hash = "#/test"; }
      break;
    case "share": {
      const res = results(); const t = res ? tr("Мой профиль интересов: {x}. Пройди тест на BolashaqMaman!", { x: res.career.order.slice(0, 3).map(k => R[k].name).join(" + ") }) : "BolashaqMaman";
      const url = location.origin + "/";
      if (navigator.share) navigator.share({ title: "BolashaqMaman", text: t, url }).catch(() => {});
      else { navigator.clipboard && navigator.clipboard.writeText(t + " " + url); toast(tr("Ссылка скопирована")); }
      break;
    }
  }
});
document.addEventListener("keydown", e => {
  if (e.key === "Escape") closeModal();
  if (T && /^#\/test\/(psy|career)/.test(location.hash) && !$("#modal")) {
    if (e.key === "Enter" && e.target.closest("button,a")) return; // кнопка сработает сама
    if (e.key === "ArrowRight" || e.key === "Enter") { if (T.ans[T.i] != null) next(); }
    else if (e.key === "ArrowLeft") prev();
    else if (/^[1-5]$/.test(e.key) && T.kind === "psy") answer(e.key);
    else if (/^[1-4]$/.test(e.key) && T.kind === "career") { const b = $$(".opt")[+e.key - 1]; if (b) answer(b.dataset.v); }
  }
});
window.addEventListener("hashchange", () => render());
window.addEventListener("scroll", () => $(".header").classList.toggle("scrolled", scrollY > 8), { passive: true });

/* ---------- shell ---------- */
function shell() {
  const year = new Date().getFullYear();
  const contacts = [C.whatsapp && `<li><a href="https://wa.me/${C.whatsapp}" target="_blank" rel="noopener">WhatsApp</a></li>`, C.telegram && `<li><a href="https://t.me/${C.telegram}" target="_blank" rel="noopener">Telegram</a></li>`, C.instagram && `<li><a href="https://instagram.com/${C.instagram}" target="_blank" rel="noopener">Instagram</a></li>`, C.phone && `<li><a href="tel:${C.phone.replace(/\s/g, "")}">${C.phone}</a></li>`, C.email && `<li><a href="mailto:${C.email}">${C.email}</a></li>`].filter(Boolean).join("");
  const team = (C.team || []).map(t => `<li><a href="https://t.me/${t}" target="_blank" rel="noopener">@${t}</a></li>`).join("");
  $("#footer").innerHTML = `<div class="wrap"><div class="foot">
    <div><a class="brand" href="#/"><img src="/img/logo.svg" alt="" width="38" height="38"><span>Bolashaq<b>Maman</b></span></a><p style="margin-top:14px;max-width:300px">${tr("Помогаем школьникам и студентам Казахстана выбрать профессию осознанно — до поступления.")}</p></div>
    <div><h4>${tr("Платформа")}</h4><ul><li><a href="#/test">${tr("Тесты")}</a></li><li><a href="#/professions">${tr("100 профессий")}</a></li><li><a href="#/unis">${tr("Вузы Казахстана")}</a></li><li><a href="#/abroad">${tr("Учёба за рубежом")}</a></li><li><a href="#/opps">${tr("Возможности")}</a></li><li><a href="/project">${tr("О проекте")}</a></li><li><a href="/about">${tr("О нас")}</a></li><li><a href="/news">${tr("Новости")}</a></li><li><a href="/contacts">${tr("Контакты")}</a></li></ul></div>
    <div><h4>${tr("Услуги")}</h4><ul><li><a href="#/pricing">Career Pack</a></li><li><a href="#/pricing">${tr("Менторы")}</a></li><li><a href="#/pricing">${tr("Поступление за рубеж")}</a></li></ul></div>
    <div><h4>${tr("Связаться")}</h4><ul>${contacts || `<li><a href="#/pricing">${tr("Оставить заявку")}</a></li>`}</ul>${team ? `<h4 style="margin-top:18px">${tr("Команда")}</h4><ul>${team}</ul>` : ""}</div>
  </div><div class="foot-bottom"><span>© ${year} BolashaqMaman${C.legal ? " · " + esc(C.legal) : ""}</span><span><a href="#/offer">${tr("Публичная оферта")}</a> · <a href="#/privacy">${tr("Политика конфиденциальности")}</a></span><span>${tr("Данные о зарплатах и баллах — ориентир.")}</span><div class="lang-switch" data-lang-switch></div></div></div>`;
  if (C.cfAnalyticsToken) { const s = document.createElement("script"); s.defer = true; s.src = "https://static.cloudflareinsights.com/beacon.min.js"; s.setAttribute("data-cf-beacon", JSON.stringify({ token: C.cfAnalyticsToken })); document.body.appendChild(s); }
}
// Кеш без владельца (старая версия сайта) не показываем: он мог остаться от другого человека.
if (!window.ACCOUNT.uid()) window.ACCOUNT.clear();
// В соседней вкладке вошли в другой аккаунт или вышли — обновляемся.
window.addEventListener("storage", e => { if (e.key === "bm_uid") location.reload(); });
shell();
track("visit", true);
render();
loadMe();
// Кнопка «Назад» после выхода может показать страницу из кеша браузера — проверяем вход ещё раз.
window.addEventListener("pageshow", e => { if (e.persisted) loadMe(); });
})();
(function(){const b=document.getElementById("menuBtn"),n=document.querySelector(".navlinks");if(!b)return;b.addEventListener("click",()=>{const o=n.classList.toggle("open");b.setAttribute("aria-expanded",o);b.textContent=o?"✕":"☰";});n.addEventListener("click",e=>{if(e.target.closest("a,button")){n.classList.remove("open");b.textContent="☰";b.setAttribute("aria-expanded","false");}});})();
