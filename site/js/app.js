(function () {
"use strict";

/* ---------- helpers ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const money = n => (n || 0).toLocaleString("ru-RU").replace(/,/g, " ") + " ₸";
const kMoney = n => n >= 1e6 ? (n / 1e6).toFixed(n % 1e6 ? 1 : 0).replace(".", ",") + " млн ₸" : Math.round(n / 1000) + " тыс ₸";
const store = {
  get(k, d) { try { const v = localStorage.getItem("bm_" + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem("bm_" + k, JSON.stringify(v)); } catch (e) {} },
  del(k) { try { localStorage.removeItem("bm_" + k); } catch (e) {} }
};
const C = window.CONFIG || {};
const PROF = (window.PROF || []).slice();
const PMAP = Object.fromEntries(PROF.map(p => [p.id, p]));
const UNIS = window.UNIS || [], UMAP = Object.fromEntries(UNIS.map(u => [u.id, u]));
const ABROAD = window.ABROAD || [], AMAP = Object.fromEntries(ABROAD.map(a => [a.id, a]));
const OPPS = window.OPPS || [];
const flag = (a, h = 18) => `<img class="flag" src="https://flagcdn.com/${a.iso}.svg" alt="" width="${Math.round(h*4/3)}" height="${h}" loading="lazy">`;
const R = window.RIASEC, B5 = window.BIG5;

const CATS = {
  it:    { name: "IT и цифра", icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/></svg>' },
  eng:   { name: "Инженерия", icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/></svg>' },
  med:   { name: "Медицина", icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-8-4.5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 6.5-8 11-8 11z"/><path d="M12 9v5M9.5 11.5h5"/></svg>' },
  biz:   { name: "Бизнес и финансы", icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 20h18"/><path d="M6 16v-4M11 16V8M16 16v-6M20 7l-4-3-5 4-5-2"/></svg>' },
  law:   { name: "Право и госслужба", icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v18M7 21h10M5 7h14"/><path d="M5 7l-3 6a3 3 0 0 0 6 0zM19 7l-3 6a3 3 0 0 0 6 0z"/></svg>' },
  edu:   { name: "Образование", icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5a2 2 0 0 1 2-2h14v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5M9 7h7M9 11h5"/></svg>' },
  art:   { name: "Творчество и дизайн", icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a9 9 0 1 0 0 18c1.1 0 1.6-.9 1.2-1.8-.5-1 .2-2.2 1.3-2.2H17a4 4 0 0 0 4-4c0-5.5-4-10-9-10z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10.5" cy="7" r="1"/><circle cx="15.5" cy="7.5" r="1"/></svg>' },
  media: { name: "Медиа и коммуникации", icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v4M8 22h8"/></svg>' },
  sci:   { name: "Наука", icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3h6M10 3v6L4.5 18.5A2 2 0 0 0 6.2 21h11.6a2 2 0 0 0 1.7-2.5L14 9V3"/><path d="M7 15h10"/></svg>' },
  agro:  { name: "Природа и агро", icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21V11"/><path d="M12 11C12 6 8 3 3 3c0 5 4 8 9 8zM12 14c0-4 3-7 8-7 0 4-3 7-8 7z"/></svg>' },
  serv:  { name: "Сервис и транспорт", icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 16l20-6-3-3-6 2-6-5-2 1 4 6-4 1-2-2-1 1z"/><path d="M3 21h18"/></svg>' },
  soc:   { name: "Люди и общество", icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M15 14.5c2.8 0 6 1.5 6 5"/></svg>' }
};
const UPDATED = "декабрь 2026";
const DEMAND = { 3: ["Высокая", "b-mint"], 2: ["Средняя", "b-accent"], 1: ["Нишевая", "b-sky"] };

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
  const box = $("#userBox");
  if (box && ME) {
    box.innerHTML = `<span class="avatar" title="${esc(ME.name)} · ${esc(ME.email)}">${esc((ME.name || "?").trim().charAt(0).toUpperCase())}</span>${ME.role === "admin" ? '<a class="btn btn-ghost btn-sm" href="/admin">Админка</a>' : ""}<button type="button" class="btn btn-light btn-sm" data-act="logout">Выйти</button>`;
  }
  const ma = $("#mAdmin"); if (ma && ME && ME.role === "admin") ma.hidden = false;
}
async function logout() {
  try { await fetch("/api/auth/logout", { method: "POST", headers: { "Content-Type": "application/json" } }); } catch (e) {}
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
  bg.innerHTML = `<div class="modal" role="dialog" aria-modal="true"><button class="x" data-act="close-modal" aria-label="Закрыть">×</button>${html}</div>`;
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
  if (l.includes(id)) { l = l.filter(x => x !== id); toast("Убрано из сравнения"); }
  else if (l.length >= CMP_MAX) { toast(`Можно сравнить до ${CMP_MAX} профессий`); return; }
  else { l.push(id); toast(l.length >= 2 ? "Добавлено — можно сравнивать ⚖️" : "Добавлено. Выбери ещё одну профессию"); }
  store.set("cmp", l); render(true);
}
function cmpTray(route) {
  const n = cmpList().length;
  if (!n || (route !== "professions" && route !== "p")) return "";
  return `<a class="btn btn-primary cmp-tray" href="#/compare">⚖️ Сравнение · ${n}</a>`;
}

/* ---------- favorites ---------- */
const favs = () => store.get("favs", []);
function toggleFav(id) {
  const f = favs(); const i = f.indexOf(id);
  if (i >= 0) { f.splice(i, 1); toast("Убрано из избранного"); } else { f.push(id); toast("Сохранено в «Избранное» ❤️"); }
  store.set("favs", f); render();
}

/* ---------- pieces ---------- */
function profCard(p, res) {
  const m = matchScore(p, res), cat = CATS[p.cat] || {};
  return `<a class="card hover pcard" href="#/p/${p.id}">
    <div class="top"><div class="pe">${p.emoji}</div>${m ? `<span class="match ${matchCls(m)}">${m}% совпадение</span>` : `<span class="badge ${DEMAND[p.demand][1]}">${DEMAND[p.demand][0]} востребованность</span>`}</div>
    <div><span class="tiny">${esc(cat.name)}</span><h3>${esc(p.name)}</h3></div>
    <p>${esc(p.tagline)}</p>
    <div class="meta"><span class="badge b-primary">от ${kMoney(p.salary.junior)}</span><span class="badge">${esc(p.ent.join(" + "))}</span></div>
  </a>`;
}
function uniCard(u) {
  return `<a class="card hover ucard" href="#/u/${u.id}">
    <div class="uh"><div class="ue">${u.emoji}</div><div><h3>${esc(u.name)}</h3><span class="tiny">${esc(u.city)} · ${esc(u.type)}</span></div></div>
    <p class="small muted" style="margin:0;flex:1">${esc(u.about.split(". ")[0])}.</p>
    <div class="kv"><div><small>Порог ЕНТ</small><b>${esc(u.threshold)}</b></div><div><small>Грант (ориентир)</small><b>${esc(shortGrant(u.grant))}</b></div></div>
  </a>`;
}
const shortGrant = g => String(g).replace(/\(.*?\)/g, "").trim();
function uniRow(u) {
  return `<a class="unirow" href="#/u/${u.id}"><div class="ue">${u.emoji}</div><div class="ux"><b>${esc(u.name)}</b><span>${esc(u.city)} · грант ${esc(shortGrant(u.grant))}</span></div><span class="score-pill">${typeof u.threshold === "number" ? "от " + u.threshold : "NUET"}</span></a>`;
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
  const nextLabel = !st.psy ? "Пройти тест · 7 минут" : !st.career ? "Продолжить: профтест" : "Мои результаты";
  return `
  <section class="hero"><div class="wrap hero-grid">
    <div>
      <span class="eyebrow">Профориентация для 9–12 классов и студентов</span>
      <h1 style="margin-top:14px">Найди профессию, <span class="hl">которая тебе подходит</span></h1>
      <p class="lead">Пройди психотест и профтест, получи персональный топ профессий и узнай всё: чем занимаются, сколько зарабатывают, где учиться в Казахстане и за рубежом.</p>
      <div class="btn-row"><a class="btn btn-primary btn-lg" href="${nextHref}">${nextLabel} →</a><a class="btn btn-light btn-lg" href="#/professions">100 профессий</a></div>
      <div class="trust"><div><b>100</b><span>профессий с «днём из жизни»</span></div><div><b>${UNIS.length}</b><span>вузов Казахстана</span></div><div><b>${ABROAD.length}</b><span>стран для учёбы</span></div></div>
    </div>
    <div class="hero-card">
      <h3>Твой путь — 3 шага</h3>
      <div class="steps">
        <div class="step ${st.psy ? "done" : ""}"><span class="n">${st.psy ? "✓" : 1}</span><div><b>Психотест</b><span>15 утверждений · 3 минуты</span></div></div>
        <div class="step ${st.career ? "done" : ""}"><span class="n">${st.career ? "✓" : 2}</span><div><b>Профориентационный тест</b><span>15 ситуаций · 4 минуты</span></div></div>
        <div class="step ${res ? "done" : ""}"><span class="n">${res ? "✓" : 3}</span><div><b>Твой топ профессий и вузов</b><span>с процентом совпадения</span></div></div>
      </div>
      <a class="btn btn-accent btn-block btn-lg" href="${nextHref}" style="position:relative;z-index:1">${st.psy || st.career ? nextLabel : "Начать бесплатно"} →</a>
    </div>
  </div></section>

  <section class="section-sm"><div class="wrap">
    <div class="section-head"><div><span class="eyebrow">Каталог</span><h2>Выбери сферу</h2></div><a class="btn btn-ghost" href="#/professions">Все профессии →</a></div>
    <div class="grid g4 cats">${Object.entries(CATS).map(([id, c]) => `<a class="cat-tile" href="#/professions?cat=${id}"><span class="ce">${c.icon}</span><b>${c.name}</b><span>${catCount(id)} профессий</span></a>`).join("")}</div>
  </div></section>

  <section class="section"><div class="wrap">
    <div class="section-head"><div><span class="eyebrow">${res ? "Подобрано для тебя" : "Популярное"}</span><h2>${res ? "Твой топ профессий" : "Профессии, о которых спрашивают чаще всего"}</h2></div><a class="btn btn-ghost" href="#/professions">Смотреть все →</a></div>
    <div class="grid g4">${popular.map(p => profCard(p, res)).join("")}</div>
  </div></section>

  <section class="section-sm"><div class="wrap">
    <div class="grid g3">
      <div class="card"><span class="eyebrow">01</span><h3 style="margin-top:8px">Пойми себя</h3><p class="muted">Психотест по модели «Большой пятёрки» и профтест по методике Холланда — те же модели используют профориентологи по всему миру.</p></div>
      <div class="card"><span class="eyebrow">02</span><h3 style="margin-top:8px">Загляни внутрь профессии</h3><p class="muted">День из жизни специалиста по часам, рутина, зарплаты на каждом этапе карьеры, честные плюсы и минусы.</p></div>
      <div class="card"><span class="eyebrow">03</span><h3 style="margin-top:8px">Спланируй поступление</h3><p class="muted">Предметы ЕНТ, пороговые баллы, гранты, вузы Казахстана и стипендии за рубежом — в одном месте.</p></div>
    </div>
  </div></section>

  <section class="section"><div class="wrap">
    <div class="section-head"><div><span class="eyebrow">Вузы Казахстана</span><h2>Куда поступать</h2></div><a class="btn btn-ghost" href="#/unis">Все вузы →</a></div>
    <div class="grid g3">${["nu", "kaznu", "kbtu", "kaznmu", "satbayev", "aitu"].map(id => UMAP[id]).filter(Boolean).map(uniCard).join("")}</div>
  </div></section>

  <section class="section-sm"><div class="wrap">
    <div class="card" style="padding:28px">
      <div class="section-head" style="margin-bottom:16px"><div><span class="eyebrow">За рубежом</span><h2>Бакалавриат и магистратура за границей</h2><p class="muted">Экзамены, документы, стипендии и дедлайны по ${ABROAD.length} странам.</p></div><a class="btn btn-primary" href="#/abroad">Смотреть страны →</a></div>
      <div class="chips">${ABROAD.map(a => `<a class="chip" href="#/abroad/${a.id}">${flag(a)} ${a.name}</a>`).join("")}</div>
    </div>
  </div></section>

  <section class="section"><div class="wrap">
    <div class="section-head"><div><span class="eyebrow">Возможности</span><h2>Стипендии, олимпиады, стажировки</h2></div><a class="btn btn-ghost" href="#/opps">Все возможности →</a></div>
    <div class="grid g3">${OPPS.slice(0, 3).map(oppCard).join("")}</div>
  </div></section>

  <section class="section-sm"><div class="wrap">
    <div class="cta-band"><div><h2>Нужна помощь с выбором?</h2><p>Career Pack: персональный отчёт, разбор 3 профессий, подбор вузов и консультация.</p></div><a class="btn btn-accent btn-lg" href="#/pricing">Тарифы →</a></div>
  </div></section>

  <section class="section"><div class="wrap" style="max-width:820px">
    <div class="center" style="margin-bottom:24px"><span class="eyebrow">FAQ</span><h2>Частые вопросы</h2></div>
    <div class="faq">${FAQ.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join("")}</div>
  </div></section>`;
};

const FAQ = [
  ["Это бесплатно?", "Да. Оба теста, каталог 100 профессий, вузы Казахстана и зарубежья — бесплатно. Платные только персональные услуги: Career Pack, сессии с менторами и сопровождение поступления за рубеж."],
  ["Насколько точны тесты?", "Тесты построены на признанных моделях: интересы — по методике Дж. Холланда (RIASEC), личность — по «Большой пятёрке» (адаптация TIPI). Это не медицинская диагностика, а ориентир: результат показывает, какие сферы стоит изучить в первую очередь."],
  ["Откуда данные о зарплатах и баллах?", "Зарплаты — ориентиры по открытым вакансиям в Казахстане (hh.kz, enbek.kz). Пороговые баллы — по приказу МНВО РК за 2025 год; с 2026 года вузы могут устанавливать собственный проходной балл. Перед поступлением всегда сверяйся с сайтом вуза и testcenter.kz."],
  ["Где мои результаты?", "Ответы и результаты тестов сохраняются в твоём браузере на этом устройстве и на сервер не передаются. Тесты можно в любой момент пройти заново."],
  ["Можно установить как приложение?", "Да! На телефоне открой сайт в браузере и выбери «Добавить на главный экран» — BolashaqMaman будет открываться как приложение."],
  ["Кто такие менторы?", "Практикующие специалисты, которые честно расскажут о профессии изнутри и помогут спланировать путь. Записаться можно на странице тарифов."]
];

function oppCard(o) {
  const cls = { "Стипендия": "b-primary", "Олимпиада": "b-accent", "Стажировка": "b-mint", "Поступление": "b-coral", "Программа": "b-sky" }[o.type] || "";
  return `<div class="card ocard"><div><span class="badge ${cls}">${esc(o.type)}</span></div><h3>${esc(o.title)}</h3><span class="when">${esc(o.when)} · ${esc(o.who)}</span><p>${esc(o.text)}</p><a class="btn btn-light btn-sm" href="${esc(o.link)}" target="_blank" rel="noopener">Официальный сайт ↗</a></div>`;
}

/* ----- tests ----- */
pages.test = () => {
  const st = stepState();
  return `<section class="section-sm"><div class="wrap" style="max-width:900px">
    <span class="eyebrow">Тестирование · ≈ 7 минут</span>
    <h1 style="margin-top:10px">Узнай свои сильные стороны</h1>
    <p class="lead muted" style="font-size:18px">Сначала — психотест о твоём характере и ценностях, затем — профтест о твоих интересах. Вместе они дают точную персональную подборку профессий.</p>
    <div class="intro-tests">
      <div class="tcard t-psy">${st.psy ? '<span class="done">✓ Пройден</span>' : ""}<div class="tmeta"><span>Шаг 1</span><span>15 вопросов</span><span>3 мин</span></div><h3>Психотест</h3><p>Твой характер по «Большой пятёрке»: общительность, организованность, стрессоустойчивость, открытость новому + твои ценности в работе.</p><a class="btn btn-light btn-block" href="#/test/psy">${st.psy ? "Пройти заново" : "Начать психотест"}</a></div>
      <div class="tcard t-car">${st.career ? '<span class="done">✓ Пройден</span>' : ""}<div class="tmeta"><span>Шаг 2</span><span>15 ситуаций</span><span>4 мин</span></div><h3>Профориентационный тест</h3><p>Твой тип интересов по методике Холланда (RIASEC): практик, исследователь, творец, помощник, лидер или организатор.</p><a class="btn btn-light btn-block" href="#/test/career">${st.career ? "Пройти заново" : "Начать профтест"}</a></div>
    </div>
    ${st.career ? `<div class="result-banner"><b>🎉 Результаты готовы!</b><a class="btn btn-primary" href="#/results">Смотреть результаты →</a></div>` : ""}
    <div class="callout">Отвечай честно и не думай долго — здесь нет правильных и неправильных ответов. Результаты сохраняются только на твоём устройстве.</div>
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
      <div class="options">${ord.map((oi, k) => { const o = q.o[oi]; return `<button class="opt ${T.ans[i] === o[0] ? "sel" : ""}" data-act="ans" data-v="${o[0]}"><span class="k">${"АБВГ"[k]}</span>${esc(o[1])}</button>`; }).join("")}</div>`;
  }
  return `<div class="wrap"><div class="test-shell">
    <div class="test-top"><a class="btn btn-light btn-sm" href="#/test" aria-label="Выйти из теста">✕</a><div class="pbar"><span style="width:${pct}%"></span></div><span class="qcount">${i + 1} / ${n}</span></div>
    <div class="qcard" key="${i}">${body}</div>
    <div class="test-nav"><button class="btn btn-light" data-act="prev" ${i === 0 ? "disabled" : ""}>← Назад</button><button class="btn btn-primary" data-act="next" ${T.ans[i] == null ? "disabled" : ""}>${i === n - 1 ? "Завершить ✓" : "Далее →"}</button></div>
    <p class="tiny center" style="margin-top:16px">${isPsy ? "Модель «Большой пятёрки» (адаптация TIPI, Gosling et al., 2003)" : "Методика интересов Дж. Холланда (RIASEC)"}</p>
  </div></div>`;
};
function answer(v) {
  T.ans[T.i] = T.kind === "psy" ? +v : v;
  store.set(T.kind + "_progress", T);
  render();
  setTimeout(() => next(), 260);
}
function next() {
  const n = T.ans.length;
  if (T.ans[T.i] == null) return;
  if (T.i < n - 1) { T.i++; store.set(T.kind + "_progress", T); render(); return; }
  store.set(T.kind, T.ans); store.del(T.kind + "_progress");
  const kind = T.kind; T = null;
  track(kind + "_done");
  if (kind === "psy") {
    if (!careerResult()) { toast("Психотест пройден! Теперь — профтест"); location.hash = "#/test/career"; }
    else location.hash = "#/results";
  } else {
    if (!psyResult()) { toast("Профтест пройден! Для точности пройди психотест"); }
    location.hash = "#/results";
  }
}
function prev() { if (T.i > 0) { T.i--; render(); } }

/* ----- results ----- */
pages.results = () => {
  const res = results();
  if (res) track("results_view", true);
  if (!res) return `<div class="wrap"><div class="empty"><div class="ee">🧭</div><h2>Результатов пока нет</h2><p>Пройди профтест (и психотест для точности), чтобы получить персональную подборку.</p><a class="btn btn-primary btn-lg" href="#/test">Перейти к тестам →</a></div></div>`;
  const c = res.career, top = c.order.slice(0, 3), t1 = R[top[0]], t2 = R[top[1]];
  const matches = topMatches(12);
  const favList = favs().map(id => PMAP[id]).filter(Boolean);
  return `<section class="section-sm"><div class="wrap">
    <div class="rhero">
      <span class="eyebrow" style="color:#c7d2fe">Твой профиль интересов</span>
      <div class="rcode">${top.map(t => `<span title="${R[t].name}">${R[t].emoji}</span>`).join("")}</div>
      <h1 style="font-size:clamp(26px,4vw,40px)">${t1.name} + ${t2.name}</h1>
      <p style="opacity:.9;max-width:720px;font-size:17px">${esc(t1.text)}</p>
      <div class="btn-row" style="margin-top:6px"><a class="btn btn-accent" href="#match-list">Мои профессии ↓</a><button class="btn btn-light" data-act="share">Поделиться результатом</button></div>
    </div>
    <div class="grid g2" style="margin-top:20px">
      <div class="card"><h3>Твои интересы (RIASEC)</h3><p class="small muted">Чем выше шкала, тем больше тебе нравятся задачи этого типа.</p>
        <div class="bars">${c.order.map(t => `<div class="bar-row ${top.includes(t) ? "" : "dim"}"><span>${R[t].name}</span><div class="bar"><span style="width:${c.pct[t]}%"></span></div><span class="pct">${c.pct[t]}%</span></div>`).join("")}</div>
        <div class="callout" style="margin-top:16px"><b>${t2.emoji} ${t2.name}:</b> ${esc(t2.short)}. Тебе подходят сферы: ${esc(t1.fits)}.</div>
      </div>
      <div class="card"><h3>Твой характер</h3>
        ${res.psy ? Object.keys(B5).map(k => { const v = res.psy.big5[k]; return `<div class="trait"><b>${B5[k].name}</b><div class="trait-scale"><span>${B5[k].low}</span><span>${B5[k].high}</span></div><div class="trait-track"><i style="left:${Math.max(4, Math.min(96, v))}%"></i></div><p class="small muted" style="margin:8px 0 0">${v >= 50 ? B5[k].hi : B5[k].lo}</p></div>`; }).join("")
        : `<div class="empty" style="padding:24px"><div class="ee">🧠</div><p>Пройди психотест, чтобы узнать свой характер и уточнить подборку.</p><a class="btn btn-primary" href="#/test/psy">Пройти психотест</a></div>`}
      </div>
    </div>
    <div id="match-list" class="section-head" style="margin-top:44px"><div><span class="eyebrow">Персональная подборка</span><h2>Профессии, которые тебе подходят</h2><p class="muted">Процент совпадения рассчитан по твоим интересам${res.psy ? ", характеру и ценностям" : ""}.</p></div><a class="btn btn-ghost" href="#/professions?sort=match">Все 100 по совпадению →</a></div>
    <div class="grid g4">${matches.map(x => profCard(x.p, res)).join("")}</div>
    ${favList.length ? `<div class="section-head" style="margin-top:40px"><div><span class="eyebrow">Избранное</span><h2>Сохранённые профессии</h2></div><a class="btn btn-ghost" href="#/favorites">Всё избранное →</a></div><div class="grid g4">${favList.map(p => profCard(p, res)).join("")}</div>` : ""}
    <div class="cta-band" style="margin-top:40px"><div><h2>Разберём результаты вместе?</h2><p>Career Pack — PDF-отчёт, глубокий разбор 3 профессий, подбор вузов и консультация 40 минут.</p></div><button class="btn btn-accent btn-lg" data-act="order" data-plan="pack">Хочу Career Pack</button></div>
    <p class="center" style="margin-top:22px"><button class="btn btn-ghost" data-act="reset">↺ Пройти тесты заново</button></p>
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
    <span class="eyebrow">Каталог</span><h1 style="margin-top:8px">100 профессий</h1><span class="updated">Данные обновлены: ${UPDATED}</span>
    <p class="muted" style="max-width:640px">Самые актуальные профессии Казахстана: чем занимаются, сколько зарабатывают, где учиться. ${res ? "Отсортировано по совпадению с твоими результатами." : `<a href="#/test">Пройди тест</a>, чтобы увидеть процент совпадения.`}</p>
    <div class="toolbar"><label class="search"><input id="psearch" type="search" placeholder="Найти профессию…" value="${esc(q.get("q") || "")}" aria-label="Поиск профессии"></label>
      <select class="select" id="psort" aria-label="Сортировка">${[["match", "По совпадению"], ["demand", "По востребованности"], ["salary", "По зарплате"], ["az", "По алфавиту"]].filter(o => res || o[0] !== "match").map(o => `<option value="${o[0]}" ${sort === o[0] ? "selected" : ""}>${o[1]}</option>`).join("")}</select>
      <a class="btn btn-light" href="#/compare" style="min-height:52px">⚖️ Сравнить${cmpList().length ? " (" + cmpList().length + ")" : ""}</a></div>
    <div class="hscroll"><div class="chips">${[["all", "Все", ""]].concat(Object.entries(CATS).map(([k, c]) => [k, c.name, ""])).map(([k, n, e]) => `<button class="chip ${cat === k ? "on" : ""}" data-act="pcat" data-v="${k}">${e} ${n}</button>`).join("")}</div></div>
    <p class="tiny" style="margin:12px 0">Найдено: ${list.length}</p>
    ${list.length ? `<div class="grid g4">${list.map(p => profCard(p, res)).join("")}</div>` : `<div class="empty"><div class="ee">🔎</div><p>Ничего не нашлось. Попробуй другой запрос.</p></div>`}
  </div></section>`;
};

/* ----- favorites ----- */
pages.favorites = () => {
  const res = results(), list = favs().map(id => PMAP[id]).filter(Boolean);
  const head = `<span class="eyebrow">Избранное</span><h1 style="margin-top:8px">Сохранённые профессии</h1>`;
  if (!list.length) return `<section class="section-sm"><div class="wrap">${head}
    <div class="empty card" style="margin-top:18px"><div class="ee">🤍</div><h2 style="font-size:24px">Пока пусто</h2><p>Открой профессию и нажми 🤍 вверху карточки — она появится здесь.</p><a class="btn btn-primary btn-lg" href="#/professions">Открыть каталог →</a></div>
  </div></section>`;
  const word = list.length === 1 ? "профессия" : list.length < 5 ? "профессии" : "профессий";
  return `<section class="section-sm"><div class="wrap">${head}
    <div class="section-head" style="margin-bottom:18px"><p class="muted">${list.length} ${word} — твой короткий список. Сравни их между собой или убери лишние.</p>
      ${list.length >= 2 ? `<button class="btn btn-primary" data-act="fav-cmp">⚖️ Сравнить ${list.length > 3 ? "первые 3" : "все"}</button>` : ""}</div>
    <div class="grid g4">${list.map(p => `<div class="fav-item">${profCard(p, res)}<div class="fav-actions"><button class="btn btn-light btn-sm" data-act="fav" data-v="${p.id}">Убрать</button><button class="btn btn-ghost btn-sm" data-act="cmp" data-v="${p.id}">${cmpList().includes(p.id) ? "✓ В сравнении" : "⚖️ Сравнить"}</button></div></div>`).join("")}</div>
  </div></section>`;
};

/* ----- compare ----- */
pages.compare = () => {
  const ids = cmpList(), list = ids.map(id => PMAP[id]), res = results();
  const picker = list.length < CMP_MAX ? `<label class="field" style="max-width:420px">Добавить профессию
      <select class="select" id="cmpAdd"><option value="">— выбери из 100 профессий —</option>${Object.entries(CATS).map(([k, c]) => `<optgroup label="${esc(c.name)}">${PROF.filter(p => p.cat === k && !ids.includes(p.id)).sort((a, b) => a.name.localeCompare(b.name, "ru")).map(p => `<option value="${p.id}">${esc(p.name)}</option>`).join("")}</optgroup>`).join("")}</select></label>` : "";
  const head = `<span class="eyebrow">Сравнение</span><h1 style="margin-top:8px">Сравни профессии</h1>
    <p class="muted" style="max-width:680px">Выбери 2–3 профессии и посмотри рядом: зарплаты, востребованность, предметы ЕНТ, срок обучения, плюсы и минусы.</p>`;
  if (list.length < 2) {
    return `<section class="section-sm"><div class="wrap">${head}
      <div class="card" style="margin-top:18px">${list.length ? `<p style="margin-top:0">Уже выбрано: <b>${esc(list[0].name)}</b>. Добавь ещё одну профессию.</p>` : `<p style="margin-top:0">Пока ничего не выбрано. Добавь профессии здесь или кнопкой «Добавить к сравнению» на странице профессии.</p>`}
        ${picker}<div class="btn-row" style="margin-top:14px"><a class="btn btn-light" href="#/professions">Открыть каталог</a>${list.length ? `<button class="btn btn-ghost" data-act="cmp-clear">Очистить</button>` : ""}</div></div>
    </div></section>`;
  }
  const best = (vals, hi = true) => { const m = hi ? Math.max(...vals) : Math.min(...vals); return vals.map(v => v === m && vals.filter(x => x === m).length < vals.length); };
  const row = (label, cells, marks) => `<tr><th scope="row">${label}</th>${cells.map((c, i) => `<td class="${marks && marks[i] ? "best" : ""}">${c}</td>`).join("")}</tr>`;
  const sal = k => list.map(p => p.salary[k]);
  const ul = arr => `<ul class="cmp-ul">${arr.map(x => `<li>${esc(x)}</li>`).join("")}</ul>`;
  const matches = res ? list.map(p => matchScore(p, res)) : null;
  return `<section class="section-sm"><div class="wrap">${head}
    <div class="cmp-wrap" style="margin-top:18px"><table class="cmp">
      <thead><tr><th scope="col"><span class="tiny">Профессия</span></th>${list.map(p => `<th scope="col"><div class="cmp-h"><span class="pe">${p.emoji}</span><a href="#/p/${p.id}">${esc(p.name)}</a><button class="cmp-x" data-act="cmp" data-v="${p.id}" aria-label="Убрать ${esc(p.name)} из сравнения">×</button></div></th>`).join("")}</tr></thead>
      <tbody>
        ${row("Сфера", list.map(p => esc((CATS[p.cat] || {}).name)))}
        ${matches ? row("Совпадение с тобой", matches.map(m => m + "%"), best(matches)) : ""}
        ${row("Зарплата: начинающий", sal("junior").map(money), best(sal("junior")))}
        ${row("Зарплата: опытный", sal("middle").map(money), best(sal("middle")))}
        ${row("Зарплата: эксперт", sal("senior").map(money), best(sal("senior")))}
        ${row("Востребованность", list.map(p => DEMAND[p.demand][0]), best(list.map(p => p.demand)))}
        ${row("Предметы ЕНТ", list.map(p => esc(p.ent.join(" + "))))}
        ${row("Срок обучения", list.map(p => "от " + p.years + " лет"), best(list.map(p => p.years), false))}
        ${row("Тип интересов", list.map(p => p.riasec.split("").map(t => R[t].name).join(", ")))}
        ${row("Утро специалиста", list.map(p => p.day[0] ? `<b>${esc(p.day[0][0])}</b> ${esc(p.day[0][1])}` : "—"))}
        ${row("Плюсы", list.map(p => ul(p.pros.slice(0, 3))))}
        ${row("Минусы", list.map(p => ul(p.cons.slice(0, 3))))}
        ${row("Карьера", list.map(p => esc(p.career[0]) + " → " + esc(p.career[p.career.length - 1])))}
        ${row("Вузы Казахстана", list.map(p => { const u = (p.unis || []).map(x => UMAP[x]).filter(Boolean); return u.length ? u.slice(0, 3).map(x => `<a href="#/u/${x.id}">${esc(x.short || x.name)}</a>`).join(", ") + (u.length > 3 ? ` и ещё ${u.length - 3}` : "") : "—"; }))}
      </tbody></table></div>
    <p class="tiny" style="margin:10px 0 0">Зелёным выделено лучшее значение в строке. Зарплаты — ориентир по вакансиям в Казахстане, ₸ в месяц.</p>
    <div class="toolbar" style="margin-top:18px;align-items:end">${picker}<button class="btn btn-ghost" data-act="cmp-clear">Очистить сравнение</button></div>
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
    <a class="back" href="#/professions">← Все профессии</a>
    <div class="dhero">
      <div style="display:flex;justify-content:space-between;gap:12px;position:relative;z-index:1">
        <div class="big-emoji">${p.emoji}</div>
        <button class="fav ${fav ? "on" : ""}" data-act="fav" data-v="${p.id}" aria-label="В избранное">${fav ? "❤️" : "🤍"}</button>
      </div>
      <div class="chips" style="margin-bottom:12px;position:relative;z-index:1"><span class="badge">${esc(cat.name)}</span>${m ? `<span class="badge">${m}% совпадение с тобой</span>` : ""}<span class="badge">${p.riasec.split("").map(t => R[t].emoji + " " + R[t].name).join(" · ")}</span></div>
      <h1 style="position:relative;z-index:1">${esc(p.name)}</h1>
      <p style="position:relative;z-index:1">${esc(p.tagline)}</p>
    </div>
    <div class="facts">
      <div class="fact"><div class="fl">Зарплата</div><div class="fv">${kMoney(p.salary.junior)} – ${kMoney(p.salary.senior)}</div></div>
      <div class="fact"><div class="fl">Востребованность</div><div class="fv">${DEMAND[p.demand][0]}</div></div>
      <div class="fact"><div class="fl">Предметы ЕНТ</div><div class="fv" style="font-size:16px">${esc(p.ent.join(" + "))}</div></div>
      <div class="fact"><div class="fl">Учиться</div><div class="fv">от ${p.years} ${p.years === 1 ? "года" : p.years < 5 ? "лет" : "лет"}</div></div>
    </div>
    <div class="tabs" role="tablist">${[["overview", "Обзор"], ["day", "День из жизни"], ["money", "Зарплата и карьера"], ["study", "Где учиться"], ["pc", "Плюсы и минусы"]].map(([k, n], i) => `<button class="tab ${i === 0 ? "on" : ""}" data-act="tab" data-v="${k}" role="tab">${n}</button>`).join("")}</div>
    <div class="layout2">
      <div>
        <div class="tabpane" data-pane="overview">
          <div class="card"><h3>Чем занимается</h3><p style="font-size:17px">${esc(p.about)}</p>
            <h4 style="margin-top:20px">Рутина — то, о чём не говорят в рекламе</h4><ul class="list">${p.tasks.map(t => `<li>${esc(t)}</li>`).join("")}</ul></div>
          <div class="grid g2" style="margin-top:18px">
            <div class="card"><h3>Hard skills</h3><div class="chips">${p.skills.hard.map(s => `<span class="badge b-primary" style="font-size:14px;padding:7px 12px">${esc(s)}</span>`).join("")}</div></div>
            <div class="card"><h3>Личные качества</h3><div class="chips">${p.skills.soft.map(s => `<span class="badge b-mint" style="font-size:14px;padding:7px 12px">${esc(s)}</span>`).join("")}</div></div>
          </div>
          <div class="card" style="margin-top:18px"><h3>Интересный факт</h3><p style="margin:0">${esc(p.fact)}</p></div>
          <div class="card" style="margin-top:18px"><h3>Тебе подойдёт, если ты…</h3><ul class="list">${p.riasec.split("").map(t => `<li><b>${R[t].emoji} ${R[t].name}:</b>&nbsp;${esc(R[t].short.toLowerCase())}</li>`).join("")}</ul></div>
        </div>
        <div class="tabpane" data-pane="day" hidden>
          <div class="card"><h3>Один день из жизни</h3><p class="muted small">Типичный рабочий день — по часам.</p>
            <div class="timeline">${p.day.map(([t, w]) => `<div class="tl"><div class="time">${esc(t)}</div><div class="what">${esc(w)}</div></div>`).join("")}</div></div>
          <div class="vlog" style="margin-top:18px"><div class="play">▶</div><h3>1 Day Vlog: ${esc(p.name)}</h3><p style="opacity:.85;margin:0 0 14px">Видео-влог реального специалиста: как проходит его день, какие задачи он решает. Скоро на платформе.</p><button class="btn btn-accent btn-sm" data-act="notify" data-v="${p.id}">Сообщить о выходе</button></div>
          <div class="tryit" style="margin-top:18px"><h3>Попробуй сегодня</h3><p style="margin:0">${esc(p.tryNow)}</p></div>
        </div>
        <div class="tabpane" data-pane="money" hidden>
          <div class="card"><h3>Зарплата в Казахстане</h3><p class="muted small">₸ в месяц до налогов, ориентир по вакансиям 2025 года. В Алматы и Астане обычно выше.</p>
            <div class="salary">${[["Начинающий", p.salary.junior], ["Опытный", p.salary.middle], ["Эксперт", p.salary.senior]].map(([l, v]) => `<div class="sal-row"><span>${l}</span><div class="sal-bar"><span style="width:${Math.max(8, v / maxSal * 100)}%"></span></div><span class="v">${money(v)}</span></div>`).join("")}</div></div>
          <div class="card" style="margin-top:18px"><h3>Карьерная лестница</h3><div class="ladder">${p.career.map((s, i) => `<div class="rung"><span class="rn">${i + 1}</span><span>${esc(s)}</span></div>`).join("")}</div></div>
        </div>
        <div class="tabpane" data-pane="study" hidden>
          <div class="card"><h3>Как поступить</h3>
            <div class="kv" style="margin-bottom:14px"><div><small>Профильные предметы ЕНТ</small><b>${esc(p.ent.join(" + "))}</b></div><div><small>Срок обучения</small><b>${esc(p.study.split("·")[0])}</b></div></div>
            <p class="muted" style="margin:0">${esc(p.study)}</p></div>
          <div class="card" style="margin-top:18px"><h3>Вузы Казахстана</h3><p class="small muted">Порог ЕНТ и ориентир проходного балла на грант. Цифры меняются каждый год — сверяйся с сайтом вуза.</p>
            <div class="grid" style="gap:10px">${unis.map(uniRow).join("") || '<p class="muted">Скоро добавим.</p>'}</div></div>
          <div class="card" style="margin-top:18px"><h3>Учиться за рубежом</h3><p class="small muted">Страны, сильные в этом направлении, со стипендиями для казахстанцев.</p>
            <div class="chips">${abroad.map(a => AMAP[a]).filter(Boolean).map(a => `<a class="chip" href="#/abroad/${a.id}">${flag(a)} ${a.name}</a>`).join("")}<a class="chip" href="#/abroad">Все страны →</a></div></div>
        </div>
        <div class="tabpane" data-pane="pc" hidden>
          <div class="grid g2"><div class="card"><h3>Плюсы</h3><ul class="list plus">${p.pros.map(t => `<li>${esc(t)}</li>`).join("")}</ul></div>
          <div class="card"><h3>Минусы</h3><ul class="list minus">${p.cons.map(t => `<li>${esc(t)}</li>`).join("")}</ul></div></div>
        </div>
      </div>
      <aside class="sticky-side">
        ${m ? `<div class="card" style="text-align:center"><span class="tiny">Совпадение с твоим профилем</span><div style="font-family:var(--display);font-size:52px;font-weight:700;color:${m >= 80 ? "var(--mint)" : m >= 65 ? "#ca8a04" : "var(--ink-3)"}">${m}%</div><p class="small muted" style="margin:0">${m >= 80 ? "Отличное совпадение — стоит изучить подробно!" : m >= 65 ? "Хорошее совпадение — присмотрись." : "Не самое сильное совпадение, но интерес важнее теста."}</p></div>`
          : `<div class="card"><h3>Подходит ли тебе?</h3><p class="small muted">Пройди тест за 7 минут и узнай процент совпадения с каждой профессией.</p><a class="btn btn-primary btn-block" href="#/test">Пройти тест</a></div>`}
        <div class="card" style="margin-top:16px"><h3>Сравнить с другими</h3><p class="small muted">Зарплата, предметы ЕНТ, срок учёбы, плюсы и минусы — рядом, в одной таблице.</p>
          <button class="btn ${inCmp ? "btn-primary" : "btn-light"} btn-block" data-act="cmp" data-v="${p.id}" aria-pressed="${inCmp}">${inCmp ? "✓ В сравнении" : "⚖️ Добавить к сравнению"}</button>
          ${cmpList().length ? `<a class="btn btn-ghost btn-block" style="margin-top:6px" href="#/compare">Открыть сравнение (${cmpList().length}) →</a>` : ""}</div>
        <div class="card" style="margin-top:16px"><h3>Поговорить с ${esc(p.name.toLowerCase().split(" /")[0])}</h3><p class="small muted">60 минут с практикующим специалистом: честно о профессии изнутри.</p><button class="btn btn-accent btn-block" data-act="order" data-plan="mentor" data-v="${esc(p.name)}">Записаться к ментору</button></div>
        <div class="card" style="margin-top:16px"><h3>Похожие профессии</h3><div class="grid" style="gap:8px">${similar.map(x => `<a class="unirow" href="#/p/${x.id}"><div class="ue">${x.emoji}</div><div class="ux"><b>${esc(x.name)}</b><span>${kMoney(x.salary.junior)} – ${kMoney(x.salary.senior)}</span></div></a>`).join("")}</div></div>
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
    <span class="eyebrow">Вузы Казахстана</span><h1 style="margin-top:8px">Куда поступать</h1><span class="updated">Пороги ЕНТ и правила приёма: ${UPDATED}</span>
    <div class="grid g2" style="margin:18px 0 26px">
      <div class="card"><h3>ЕНТ: ${E.max} баллов</h3><table class="ent-table">${E.parts.map(([n, v]) => `<tr><td>${n}</td><td>${v}</td></tr>`).join("")}</table></div>
      <div class="card"><h3>Пороговые баллы</h3><table class="ent-table">${E.thresholds.map(([n, v]) => `<tr><td>${n}</td><td>от ${v}</td></tr>`).join("")}</table><p class="tiny" style="margin:10px 0 0">По приказу МНВО РК (2025). С 2026 года вузы вправе устанавливать свой проходной балл. Проходной на грант — значительно выше порога.</p></div>
    </div>
    <div class="toolbar"><label class="search"><input id="usearch" type="search" placeholder="Найти вуз…" value="${esc(q.get("q") || "")}" aria-label="Поиск вуза"></label>
      <select class="select" id="ucat" aria-label="Направление"><option value="all">Все направления</option>${Object.entries(CATS).map(([k, c]) => `<option value="${k}" ${cat === k ? "selected" : ""}>${c.name}</option>`).join("")}</select></div>
    <div class="hscroll"><div class="chips">${["all"].concat(cities).map(c => `<button class="chip ${city === c ? "on" : ""}" data-act="ucity" data-v="${c}">${c === "all" ? "Все города" : c}</button>`).join("")}</div></div>
    <p class="tiny" style="margin:12px 0">Найдено: ${list.length}</p>
    <div class="grid g3">${list.map(uniCard).join("")}</div>
  </div></section>`;
};

pages.uni = (id) => {
  const u = UMAP[id]; if (!u) return notFound();
  const profs = PROF.filter(p => (p.unis || []).includes(u.id));
  const maps = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(u.name + " " + u.city);
  const siteHref = u.site || ("https://www.google.com/search?q=" + encodeURIComponent(u.name + " официальный сайт"));
  return `<section class="section-sm"><div class="wrap">
    <a class="back" href="#/unis">← Все вузы</a>
    <div class="dhero"><div class="big-emoji">${u.emoji}</div>
      <div class="chips" style="margin-bottom:12px"><span class="badge">${esc(u.city)}</span><span class="badge">${esc(u.type)}</span>${u.founded ? `<span class="badge">с ${u.founded} года</span>` : ""}<span class="badge">${esc(u.lang)}</span></div>
      <h1>${esc(u.name)}</h1><p>${esc(u.about)}</p></div>
    <div class="facts">
      <div class="fact"><div class="fl">Порог</div><div class="fv">${esc(u.threshold)}</div></div>
      <div class="fact"><div class="fl">Грант (ориентир)</div><div class="fv" style="font-size:16px">${esc(u.grant)}</div></div>
      <div class="fact"><div class="fl">Платно</div><div class="fv" style="font-size:16px">${esc(u.tuition)}</div></div>
      <div class="fact"><div class="fl">Общежитие</div><div class="fv">${u.dorm ? "Есть" : "Нет"}</div></div>
    </div>
    <div class="layout2" style="margin-top:20px">
      <div>
        <div class="card"><h3>Поступление</h3><p style="margin:0">${esc(u.admission)}</p></div>
        <div class="card" style="margin-top:18px"><h3>Сильные стороны</h3><ul class="list">${u.strengths.map(s => `<li>${esc(s)}</li>`).join("")}</ul></div>
        <div class="card" style="margin-top:18px"><h3>Профессии, которым здесь учат</h3>${profs.length ? `<div class="grid g2" style="gap:10px">${profs.map(x => `<a class="unirow" href="#/p/${x.id}"><div class="ue">${x.emoji}</div><div class="ux"><b>${esc(x.name)}</b><span>ЕНТ: ${esc(x.ent.join(" + "))}</span></div></a>`).join("")}</div>` : `<p class="muted">Направления: ${u.cats.map(c => CATS[c].name).join(", ")}.</p>`}</div>
      </div>
      <aside class="sticky-side">
        <div class="vlog"><div class="play"></div><h3>3D Campus Tour</h3><p style="opacity:.85;margin:0 0 14px">Виртуальная прогулка по кампусу — готовим вместе с вузами. Пока можно посмотреть панорамы на карте.</p><a class="btn btn-accent btn-sm" href="${maps}" target="_blank" rel="noopener">Кампус на карте</a></div>
        <div class="card" style="margin-top:16px"><a class="btn btn-primary btn-block" href="${esc(siteHref)}" target="_blank" rel="noopener">${u.site ? "Официальный сайт ↗" : "Найти официальный сайт ↗"}</a><a class="btn btn-light btn-block" style="margin-top:10px" href="https://testcenter.kz" target="_blank" rel="noopener">ЕНТ на testcenter.kz ↗</a><p class="tiny" style="margin:12px 0 0">Данные — ориентир по открытым источникам. Точные баллы и стоимость уточняй в приёмной комиссии.</p></div>
        <div class="card" style="margin-top:16px"><h3>Нужна помощь с выбором вуза?</h3><p class="small muted">В Career Pack подберём вузы под твои баллы ЕНТ.</p><button class="btn btn-accent btn-block" data-act="order" data-plan="pack">Career Pack</button></div>
      </aside>
    </div>
  </div></section>`;
};

/* ----- abroad ----- */
pages.abroad = (q) => {
  const lvl = q.get("lvl") === "master" ? "master" : "bachelor";
  return `<section class="section-sm"><div class="wrap">
    <span class="eyebrow">За рубежом</span><h1 style="margin-top:8px">Учёба за границей</h1>
    <p class="muted" style="max-width:680px">Экзамены, документы, стипендии и дедлайны для поступления из Казахстана. Выбери уровень и страну.</p>
    <div class="chips" style="margin:16px 0 22px"><button class="chip ${lvl === "bachelor" ? "on" : ""}" data-act="lvl" data-v="bachelor">Бакалавриат</button><button class="chip ${lvl === "master" ? "on" : ""}" data-act="lvl" data-v="master">Магистратура</button></div>
    <div class="grid g3">${ABROAD.map(a => { const L = a[lvl]; return `<a class="card hover ucard" href="#/abroad/${a.id}?lvl=${lvl}"><div class="uh"><div class="ue">${flag(a, 30)}</div><div><h3>${a.name}</h3><span class="tiny">${esc(a.lang)}</span></div></div><p class="small muted" style="margin:0;flex:1">${esc(a.why)}</p><div class="kv"><div><small>Экзамены</small><b>${esc(L.exams[0].split(" ")[0])}${L.exams.length > 1 ? " +" + (L.exams.length - 1) : ""}</b></div><div><small>Стипендия</small><b>${esc(L.grants[0].split(" (")[0].split(" —")[0])}</b></div></div></a>`; }).join("")}</div>
    <div class="cta-band" style="margin-top:36px"><div><h2>Поступаешь за рубеж?</h2><p>Подберём страну, вузы и стипендии, проверим мотивационное письмо.</p></div><button class="btn btn-accent btn-lg" data-act="order" data-plan="abroad">Оставить заявку</button></div>
  </div></section>`;
};
pages.country = (id, q) => {
  const a = AMAP[id]; if (!a) return notFound();
  const lvl = q.get("lvl") === "master" ? "master" : "bachelor", L = a[lvl];
  const block = (t, arr, cls) => `<div class="card"><h3>${t}</h3><ul class="list ${cls || ""}">${arr.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>`;
  return `<section class="section-sm"><div class="wrap">
    <a class="back" href="#/abroad?lvl=${lvl}">← Все страны</a>
    <div class="dhero"><div class="big-emoji">${flag(a, 54)}</div><div class="chips" style="margin-bottom:12px"><span class="badge">${esc(a.lang)}</span><span class="badge">${esc(a.cost)}</span></div><h1>Учёба: ${a.name}</h1><p>${esc(a.why)}</p></div>
    <div class="chips" style="margin:20px 0"><a class="chip ${lvl === "bachelor" ? "on" : ""}" href="#/abroad/${a.id}?lvl=bachelor">Бакалавриат</a><a class="chip ${lvl === "master" ? "on" : ""}" href="#/abroad/${a.id}?lvl=master">Магистратура</a></div>
    <div class="grid g2">${block("Экзамены и баллы", L.exams)}${block("Документы", L.docs)}${block("Гранты и стипендии", L.grants, "plus")}<div class="card"><h3>Дедлайны</h3><p style="font-size:17px;margin:0">${esc(L.deadlines)}</p><p class="tiny" style="margin:10px 0 0">Сроки меняются каждый год — проверяй сайт вуза или программы.</p></div></div>
    <div class="card" style="margin-top:18px"><h3>Сильные университеты</h3><div class="chips">${a.unis.map(u => `<span class="badge b-sky" style="font-size:14px;padding:8px 12px">${esc(u)}</span>`).join("")}</div></div>
    <div class="cta-band" style="margin-top:28px"><div><h2>Поможем поступить в ${a.name.replace("США", "США")}</h2><p>Стратегия, документы, дедлайны, проверка мотивационного письма.</p></div><button class="btn btn-accent btn-lg" data-act="order" data-plan="abroad" data-v="${esc(a.name)}">Оставить заявку</button></div>
  </div></section>`;
};

/* ----- opportunities ----- */
pages.opps = (q) => {
  const t = q.get("type") || "all", types = [...new Set(OPPS.map(o => o.type))];
  const list = OPPS.filter(o => t === "all" || o.type === t);
  return `<section class="section-sm"><div class="wrap">
    <span class="eyebrow">Возможности</span><h1 style="margin-top:8px">Стипендии, олимпиады и стажировки</h1>
    <p class="muted" style="max-width:680px">Регулярные программы для школьников и студентов из Казахстана. Новости, вакансии и стажировки партнёров будут появляться здесь.</p>
    <div class="hscroll" style="margin:16px -20px 20px"><div class="chips">${["all"].concat(types).map(x => `<button class="chip ${t === x ? "on" : ""}" data-act="otype" data-v="${x}">${x === "all" ? "Все" : x}</button>`).join("")}</div></div>
    <div class="grid g3">${list.map(oppCard).join("")}</div>
    <div class="card" style="margin-top:28px;display:flex;gap:18px;align-items:center;justify-content:space-between;flex-wrap:wrap"><div><h3 style="margin:0 0 4px">Не пропусти дедлайны</h3><p class="muted" style="margin:0">Подпишись — пришлём новые стажировки и стипендии.</p></div><button class="btn btn-primary" data-act="order" data-plan="news">Подписаться</button></div>
  </div></section>`;
};

/* ----- pricing (MVO) ----- */
pages.pricing = () => {
  const plans = C.plans || [];
  return `<section class="section-sm"><div class="wrap">
    <div class="center" style="max-width:720px;margin:0 auto 30px"><span class="eyebrow">Тарифы</span><h1 style="margin-top:8px">Выбор профессии — с поддержкой</h1><p class="muted">Тесты и каталог — бесплатно навсегда. Персональная помощь — когда она нужна.</p></div>
    <div class="grid g4">${plans.map(pl => `<div class="card plan ${pl.featured ? "featured" : ""}">${pl.featured ? '<span class="ribbon">Популярный</span>' : ""}<div><h3 style="margin:0">${esc(pl.name)}</h3><p class="small muted" style="margin:4px 0 0">${esc(pl.desc)}</p></div><div class="price">${pl.price ? money(pl.price) : "0 ₸"}<small style="display:block">${esc(pl.period)}</small></div><ul class="list">${pl.features.map(f => `<li>${esc(f)}</li>`).join("")}</ul>${pl.price ? `<button class="btn ${pl.featured ? "btn-primary" : "btn-light"} btn-block" data-act="order" data-plan="${pl.id}">${esc(pl.cta)}</button>` : `<a class="btn btn-light btn-block" href="#/test">${esc(pl.cta)}</a>`}</div>`).join("")}</div>
    <div class="grid g3" style="margin-top:30px">
      <div class="card"><h3>1️⃣ Оставь заявку</h3><p class="muted" style="margin:0">Выбери тариф и оставь контакт — мы ответим в течение дня.</p></div>
      <div class="card"><h3>2️⃣ Оплати удобно</h3><p class="muted" style="margin:0">Kaspi перевод или Kaspi QR. Чек приходит сразу.</p></div>
      <div class="card"><h3>3️⃣ Получи результат</h3><p class="muted" style="margin:0">Консультация онлайн и персональный отчёт в течение 3 дней.</p></div>
    </div>
    <div class="callout" style="margin-top:22px">Если результат консультации не оправдал ожиданий — вернём деньги в течение 7 дней. ${C.legal ? esc(C.legal) + "." : ""}</div>
    <div class="section"><div class="wrap" style="max-width:820px;padding:0"><h2 class="center">Вопросы об оплате</h2><div class="faq">${[
      ["Как проходит оплата?", "После заявки мы свяжемся с тобой, подтвердим время консультации и отправим реквизиты Kaspi. Оплата — переводом или по Kaspi QR."],
      ["Может ли оплатить родитель?", "Да, чаще всего так и бывает. Родитель может присутствовать на консультации."],
      ["Что если я ещё в 9 классе?", "Отлично — чем раньше, тем больше времени выбрать предметы ЕНТ и подготовиться."]
    ].map(([q2, a2]) => `<details><summary>${q2}</summary><p>${a2}</p></details>`).join("")}</div></div></div>
  </div></section>`;
};

function orderForm(planId, extra) {
  const plans = (C.plans || []).concat([{ id: "news", name: "Подписка на возможности", price: 0 }]);
  const pl = plans.find(p => p.id === planId) || plans[1];
  const res = results();
  track("order_open");
  modal(`<h2 style="font-size:24px">${esc(pl.name)}</h2>
    ${pl.price ? `<p class="muted">${money(pl.price)} · ${esc(pl.period || "")}</p>` : `<p class="muted">Бесплатно</p>`}
    <form class="form" id="orderForm">
      <input type="hidden" name="plan" value="${esc(pl.name)}"><input type="hidden" name="extra" value="${esc(extra || "")}">
      <label class="field">Имя<input name="name" required minlength="2" maxlength="60" placeholder="Как к тебе обращаться" autocomplete="given-name"></label>
      <label class="field">WhatsApp / телефон<input name="phone" required inputmode="tel" placeholder="+7 7__ ___ __ __" autocomplete="tel" maxlength="20"></label>
      <label class="field">Класс / статус<select name="grade"><option>9 класс</option><option>10 класс</option><option selected>11 класс</option><option>12 класс</option><option>Студент</option><option>Выпускник вуза</option><option>Родитель</option></select></label>
      ${pl.price ? `<label class="field">Комментарий (необязательно)<textarea name="comment" maxlength="500" placeholder="${extra ? "Про: " + esc(extra) : "Что хочешь обсудить?"}"></textarea></label>` : ""}
      <input type="text" name="website" tabindex="-1" autocomplete="off" style="position:absolute;left:-9999px" aria-hidden="true">
      <label class="check"><input type="checkbox" required> <span>Принимаю <a href="#/offer" target="_blank">оферту</a> и даю согласие на обработку персональных данных по <a href="#/privacy" target="_blank">политике конфиденциальности</a>. Если мне нет 18 лет — согласие даёт мой родитель или законный представитель.</span></label>
      <button class="btn btn-primary btn-lg btn-block" type="submit">Отправить заявку</button>
      ${res ? `<p class="tiny" style="margin:0">Мы приложим твой код интересов (${res.career.code}) — так консультация будет точнее.</p>` : ""}
    </form>`);
  $("#orderForm").addEventListener("submit", submitOrder);
  const ph = $("#orderForm [name=phone]");
  ph.addEventListener("input", () => { let d = ph.value.replace(/\D/g, ""); if (d.startsWith("8")) d = "7" + d.slice(1); if (d && !d.startsWith("7")) d = "7" + d; d = d.slice(0, 11); const p = [d.slice(1, 4), d.slice(4, 7), d.slice(7, 9), d.slice(9, 11)].filter(Boolean); ph.value = d ? "+7 " + p.join(" ") : ""; });
}
async function submitOrder(e) {
  e.preventDefault();
  const f = new FormData(e.target), d = Object.fromEntries(f.entries()), res = results();
  if ((d.phone || "").replace(/\D/g, "").length < 11) { toast("Проверь номер телефона"); return; }
  d.code = res ? res.career.code : ""; d.page = location.hash; d.ts = new Date().toISOString();
  const btn = e.target.querySelector("button[type=submit]"); btn.disabled = true; btn.textContent = "Отправляем…";
  const orders = store.get("orders", []); orders.push(d); store.set("orders", orders);
  let sent = false;
  try { const r = await fetch("/api/lead", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(d) }); sent = r.ok; } catch (err) {}
  if (sent) track("order_sent");
  const msg = `Здравствуйте! Заявка с сайта BolashaqMaman%0AТариф: ${d.plan}${d.extra ? " (" + d.extra + ")" : ""}%0AИмя: ${d.name}%0AТелефон: ${d.phone}%0AСтатус: ${d.grade}${d.code ? "%0AКод интересов: " + d.code : ""}${d.comment ? "%0AКомментарий: " + d.comment : ""}`.replace(/ /g, "%20");
  const wa = C.whatsapp ? `https://wa.me/${C.whatsapp}?text=${msg}` : "", tg = C.telegram ? `https://t.me/${C.telegram}` : "";
  const plan = (C.plans || []).find(p => p.name === d.plan);
  modal(`<div class="center"><div style="font-size:56px">🎉</div><h2 style="font-size:24px">${sent ? "Заявка отправлена!" : "Почти готово!"}</h2>
    <p class="muted">${sent ? "Мы свяжемся с тобой в течение дня." : "Отправь заявку в мессенджер — так мы ответим быстрее."}</p></div>
    <div class="grid" style="gap:10px;margin-top:10px">
      ${wa ? `<a class="btn btn-primary btn-lg btn-block" style="background:#25D366;box-shadow:none" href="${wa}" target="_blank" rel="noopener">Написать в WhatsApp</a>` : ""}
      ${tg ? `<a class="btn btn-light btn-lg btn-block" href="${tg}" target="_blank" rel="noopener">Написать в Telegram</a>` : ""}
      ${plan && plan.price && C.kaspiPhone ? `<div class="callout"><b>Оплата Kaspi:</b> перевод ${money(plan.price)} на номер <b>${esc(C.kaspiPhone)}</b>${C.kaspiName ? " (" + esc(C.kaspiName) + ")" : ""}. В комментарии укажи своё имя.${C.kaspiPayLink ? `<br><a class="btn btn-accent btn-sm" style="margin-top:10px" href="${esc(C.kaspiPayLink)}" target="_blank" rel="noopener">Оплатить через Kaspi</a>` : ""}</div>` : ""}
      ${!sent && !wa && !tg ? `<div class="callout">Заявка сохранена. Контакты для связи появятся здесь совсем скоро.</div>` : ""}
      <button class="btn btn-ghost" data-act="close-modal">Закрыть</button>
    </div>`);
}

/* ----- legal (тексты — в js/legal.js, общие с публичной страницей /legal) ----- */
const doc = (title, upd, body) => `<section class="section-sm"><div class="wrap doc" style="max-width:820px"><span class="eyebrow">Документ</span><h1 style="margin-top:8px;font-size:clamp(26px,4vw,38px)">${title}</h1><p class="tiny">Редакция от ${upd}</p><div class="card">${body}</div></div></section>`;
const legalPage = k => { const L = (window.LEGAL || {})[k]; return L ? doc(L.title, L.updated, L.body()) : notFound(); };
pages.offer = () => legalPage("offer");
pages.privacy = () => legalPage("privacy");

function notFound() { return `<div class="wrap"><div class="empty"><div class="ee">🤔</div><h2>Страница не найдена</h2><a class="btn btn-primary" href="#/">На главную</a></div></div>`; }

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
const TITLES = { "": "Профориентация для школьников Казахстана", test: "Тесты", results: "Мои результаты", professions: "100 профессий", compare: "Сравнение профессий", favorites: "Избранное", unis: "Вузы Казахстана", abroad: "Учёба за рубежом", opps: "Возможности", pricing: "Тарифы" };

let lastRoute = null; // null — чтобы первая отрисовка тоже считалась сменой страницы (page_view)
function render(keepScroll) {
  const { parts, q } = parse(), [a, b] = parts;
  let html, title = TITLES[a || ""] || "";
  if (!a) html = pages.home();
  else if (a === "test" && (b === "psy" || b === "career")) { html = pages.testRun(b); title = b === "psy" ? "Психотест" : "Профориентационный тест"; }
  else if (a === "test") html = pages.test();
  else if (a === "results") html = pages.results();
  else if (a === "professions") html = pages.professions(q);
  else if (a === "compare") html = pages.compare();
  else if (a === "favorites") html = pages.favorites();
  else if (a === "p") { html = pages.profession(b); title = (PMAP[b] || {}).name || ""; }
  else if (a === "unis") html = pages.unis(q);
  else if (a === "u") { html = pages.uni(b); title = (UMAP[b] || {}).name || ""; }
  else if (a === "abroad" && b) { html = pages.country(b, q); title = "Учёба: " + ((AMAP[b] || {}).name || ""); }
  else if (a === "abroad") html = pages.abroad(q);
  else if (a === "opps") html = pages.opps(q);
  else if (a === "pricing") html = pages.pricing();
  else if (a === "offer") { html = pages.offer(); title = "Публичная оферта"; }
  else if (a === "privacy") { html = pages.privacy(); title = "Политика конфиденциальности"; }
  else if (a === "admin") { location.replace("/admin"); return; } // админка переехала на отдельную страницу с проверкой роли
  else html = notFound();
  const main = $("#main");
  const focusId = document.activeElement && document.activeElement.id;
  const caret = focusId && document.activeElement.selectionStart;
  main.innerHTML = html + cmpTray(a || "");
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
      $$(".tab").forEach(t => t.classList.toggle("on", t === el));
      $$(".tabpane").forEach(p => p.hidden = p.dataset.pane !== v);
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
      if (confirm("Сбросить результаты обоих тестов?")) { ["psy", "career", "psy_progress", "career_progress"].forEach(store.del); T = null; location.hash = "#/test"; }
      break;
    case "share": {
      const res = results(); const t = res ? `Мой профиль интересов: ${res.career.order.slice(0, 3).map(k => R[k].name).join(" + ")}. Пройди тест на BolashaqMaman!` : "BolashaqMaman";
      const url = location.origin + "/";
      if (navigator.share) navigator.share({ title: "BolashaqMaman", text: t, url }).catch(() => {});
      else { navigator.clipboard && navigator.clipboard.writeText(t + " " + url); toast("Ссылка скопирована"); }
      break;
    }
  }
});
document.addEventListener("keydown", e => {
  if (e.key === "Escape") closeModal();
  if (T && /^#\/test\/(psy|career)/.test(location.hash) && !$("#modal")) {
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
    <div><a class="brand" href="#/"><img src="/img/logo.svg" alt="" width="38" height="38"><span>Bolashaq<b>Maman</b></span></a><p style="margin-top:14px;max-width:300px">Помогаем школьникам и студентам Казахстана выбрать профессию осознанно — до поступления.</p></div>
    <div><h4>Платформа</h4><ul><li><a href="#/test">Тесты</a></li><li><a href="#/professions">100 профессий</a></li><li><a href="#/unis">Вузы Казахстана</a></li><li><a href="#/abroad">Учёба за рубежом</a></li><li><a href="#/opps">Возможности</a></li></ul></div>
    <div><h4>Услуги</h4><ul><li><a href="#/pricing">Career Pack</a></li><li><a href="#/pricing">Менторы</a></li><li><a href="#/pricing">Поступление за рубеж</a></li></ul></div>
    <div><h4>Связаться</h4><ul>${contacts || '<li><a href="#/pricing">Оставить заявку</a></li>'}</ul>${team ? `<h4 style="margin-top:18px">Команда</h4><ul>${team}</ul>` : ""}</div>
  </div><div class="foot-bottom"><span>© ${year} BolashaqMaman${C.legal ? " · " + esc(C.legal) : ""}</span><span><a href="#/offer">Публичная оферта</a> · <a href="#/privacy">Политика конфиденциальности</a></span><span>Данные о зарплатах и баллах — ориентир.</span></div></div>`;
  if (C.cfAnalyticsToken) { const s = document.createElement("script"); s.defer = true; s.src = "https://static.cloudflareinsights.com/beacon.min.js"; s.setAttribute("data-cf-beacon", JSON.stringify({ token: C.cfAnalyticsToken })); document.body.appendChild(s); }
}
shell();
track("visit", true);
render();
loadMe();
// Кнопка «Назад» после выхода может показать страницу из кеша браузера — проверяем вход ещё раз.
window.addEventListener("pageshow", e => { if (e.persisted) loadMe(); });
})();
(function(){const b=document.getElementById("menuBtn"),n=document.querySelector(".navlinks");if(!b)return;b.addEventListener("click",()=>{const o=n.classList.toggle("open");b.setAttribute("aria-expanded",o);b.textContent=o?"✕":"☰";});n.addEventListener("click",e=>{if(e.target.closest("a,button")){n.classList.remove("open");b.textContent="☰";b.setAttribute("aria-expanded","false");}});})();
