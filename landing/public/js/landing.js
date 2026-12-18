/* Лендинги BolashaqMaman — отдельный сайт, с продуктом связан только ссылкой на регистрацию и заявкой.
   Сегмент: <body data-seg="school|parents|students">. Тексты: js/text/<lang>.js. Профессии: js/prof.js. */
(function () {
"use strict";
const LOCAL = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
const APP = LOCAL ? "http://localhost:8788" : "https://bolashaqmaman.pages.dev";
const WA = "77053652807", TG = "Bauka_33";
const SEG = document.body.dataset.seg, LANGS = { ru: "RU", kk: "ҚАЗ", en: "EN" };
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = s => String(s == null ? "" : s).replace(/(\d) (?=\d{3}(?!\d)|₸)/g, "$1 ").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const store = (o, k, v) => { try { return v === undefined ? o().getItem(k) : o().setItem(k, v); } catch (e) { return null; } };
const LS = () => localStorage, SS = () => sessionStorage;

/* ---------- язык: ?lang= → прошлый выбор → язык браузера → русский ---------- */
let L = new URLSearchParams(location.search).get("lang");
if (!LANGS[L]) L = store(LS, "bm_lang");
if (!LANGS[L]) { const n = (navigator.language || "").toLowerCase(); L = n.startsWith("kk") ? "kk" : n.startsWith("en") ? "en" : "ru"; }

/* ---------- статистика: случайный номер визита, без личных данных ---------- */
let sid = store(SS, "bm_sid");
if (!sid) { sid = Math.random().toString(36).slice(2, 12); store(SS, "bm_sid", sid); }
const post = (path, body) => fetch(APP + path, { method: "POST", credentials: "omit", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), keepalive: true });
const track = type => { if (store(SS, "bm_ev_" + type)) return; store(SS, "bm_ev_" + type, "1"); post("/api/event", { type, sid, payload: SEG }).catch(() => {}); };

/* ---------- выбор посетителя: переживает смену языка ---------- */
const INTERESTS = [["ux-ui-designer", "architect"], ["general-practitioner", "psychologist", "primary-teacher"], ["frontend-developer", "robotics-engineer"], ["data-analyst", "financial-analyst"], ["lawyer", "journalist"], ["entrepreneur", "project-manager"], ["biotechnologist", "veterinarian"], ["journalist", "marketer"]];
const st = { interest: 0, prof: "ux-ui-designer", child: "general-practitioner", a: "financial-analyst", b: "data-analyst" };

let T, P, U;
const money = n => n.toLocaleString("ru-RU").replace(/\s/g, " ") + " ₸";
const years = n => U.years.replace("{n}", n);
const reg = () => `${APP}/?lang=${L}&from=${SEG}&sid=${sid}#register`;
const cta = (cls, text) => SEG === "parents" ? `<a class="btn ${cls}" href="#form">${esc(text)}</a>` : `<a class="btn ${cls}" data-reg href="${reg()}">${esc(text)}</a>`;

/* ---------- телефон в первом экране ---------- */
function phone() {
  const w = T.w; let body;
  if (SEG === "school") body = `<h3>${esc(w.phone[0])}</h3>` + [["ux-ui-designer", 92], ["marketer", 87], ["journalist", 81]].map(([id, n]) => `<div class="ph-row"><span aria-hidden="true">${P[id].emoji}</span><div><b>${esc(P[id].name)}</b><small>${n}% ${esc(w.phone[1])}</small><i style="--w:${n}%"></i></div></div>`).join("");
  else if (SEG === "parents") body = `<h3>${esc(w.phone[0])}</h3>` + w.phone[1].map((x, i) => `<div class="ph-row"><span class="ok" aria-hidden="true">✓</span><div><b>${esc(x)}</b></div></div>`).join("");
  else { const ids = ["financial-analyst", "data-analyst", "marketer"], max = Math.max(...ids.map(i => P[i].salary.middle)); body = `<h3>${esc(w.phone[0])}</h3>` + ids.map(id => `<div class="ph-row"><span aria-hidden="true">${P[id].emoji}</span><div><b>${esc(P[id].name)}</b><small>${esc(w.phone[1])}: ${money(P[id].salary.middle)}</small><i style="--w:${Math.round(P[id].salary.middle / max * 100)}%"></i></div></div>`).join(""); }
  return `<div class="stage"><div class="phone"><small class="ph-ex">${esc(U.example)}</small>${body}</div>${w.tags.map((t, i) => `<span class="tag t${i + 1}">${esc(t)}</span>`).join("")}</div>`;
}

/* ---------- «Попробуй»: у каждого сегмента своё ---------- */
const options = cur => Object.keys(P).map(id => `<option value="${id}"${id === cur ? " selected" : ""}>${esc(P[id].name)}</option>`).join("");
function tryIt() {
  const w = T.w;
  if (SEG === "school") {
    const p = P[st.prof];
    return `<div class="chips" role="group" aria-label="${esc(w.title)}">${w.interests.map((x, i) => `<button type="button" class="chip" data-int="${i}" aria-pressed="${i === st.interest}">${esc(x)}</button>`).join("")}</div>
    <div class="profs">${INTERESTS[st.interest].map(id => `<button type="button" class="prof" data-prof="${id}" aria-pressed="${id === st.prof}"><span aria-hidden="true">${P[id].emoji}</span>${esc(P[id].name)}</button>`).join("")}</div>
    <div class="day"><div class="day-h"><h3>${esc(p.name)}</h3><p>${esc(p.tagline)}</p><p class="pay">${esc(w.salary)} <b>${esc(U.from.replace("{n}", money(p.salary.junior)))}</b></p></div>
      <ol>${p.day.map(([t, x]) => `<li><time>${t}</time><span>${esc(x)}</span></li>`).join("")}</ol></div>`;
  }
  if (SEG === "parents") {
    const p = P[st.child], v = [[...new Set(p.ent)].join(" + "), years(p.years), money(p.salary.junior), money(p.salary.middle), p.pro, p.con];
    return `<label class="pick">${esc(w.pick)}<select data-sel="child">${options(st.child)}</select></label>
    <dl class="facts">${w.rows.map((r, i) => `<div${i > 3 ? ' class="wide"' : ""}><dt>${esc(r)}</dt><dd>${esc(v[i])}</dd></div>`).join("")}</dl>`;
  }
  const a = P[st.a], b = P[st.b], S = ["junior", "middle", "senior"];
  const cell = (x, y, f, best) => `<td${best && best(x, y) ? ' class="best"' : ""}>${esc(f(x))}</td>`;
  const row = (t, f, best) => `<tr><th scope="row">${esc(t)}</th>${cell(a, b, f, best)}${cell(b, a, f, best)}</tr>`;
  return `<div class="picks"><label class="pick">${esc(w.pick[0])}<select data-sel="a">${options(st.a)}</select></label><label class="pick">${esc(w.pick[1])}<select data-sel="b">${options(st.b)}</select></label></div>
  <table class="cmp"><thead><tr><td></td><th scope="col">${a.emoji} ${esc(a.name)}</th><th scope="col">${b.emoji} ${esc(b.name)}</th></tr></thead><tbody>
  ${S.map((k, i) => row(w.rows[i], x => money(x.salary[k]), (x, y) => x.salary[k] > y.salary[k])).join("")}
  ${row(w.rows[3], x => years(x.years), (x, y) => x.years < y.years)}${row(w.rows[4], x => x.pro)}${row(w.rows[5], x => x.con)}</tbody></table>`;
}

/* ---------- заявка родителя ---------- */
const GRADES = [["9 класс", "9-сынып", "Grade 9"], ["10 класс", "10-сынып", "Grade 10"], ["11 класс", "11-сынып", "Grade 11"], ["12 класс", "12-сынып", "Grade 12"]];
function leadForm() {
  const F = window.LAND[L].lead, a = (h, t) => `<a href="${APP}/legal?lang=${L}${h}" target="_blank" rel="noopener">${esc(t)}</a>`;
  const consent = esc(F.consent).replace("{offer}", a("#offer", F.offer)).replace("{privacy}", a("#privacy", F.privacy));
  const f = (n, t, tag) => `<label class="field"><span>${esc(t)}</span>${tag}<span class="err" data-err="${n}" role="alert"></span></label>`;
  return `<section class="sec" id="form"><div class="wrap form-grid"><div><h2>${esc(T.ctaTitle)}</h2><p class="lead">${esc(T.ctaText)}</p><p>${esc(F.orTry)} <a href="/">${esc(F.tryLink)}</a></p></div>
    <form class="card" id="leadForm" novalidate><h3>${esc(T.formTitle)}</h3><p class="muted">${esc(T.formSub)}</p><div class="err" role="alert" data-err="form"></div>
      ${f("name", F.name, '<input name="name" type="text" maxlength="60" autocomplete="given-name">')}
      ${f("phone", F.phone, '<input name="phone" type="tel" maxlength="20" inputmode="tel" autocomplete="tel" placeholder="+7 7__ ___ __ __">')}
      ${f("grade", F.child, `<select name="grade">${GRADES.map((g, i) => `<option value="${g[0]}"${i === 2 ? " selected" : ""}>${g[Object.keys(LANGS).indexOf(L)]}</option>`).join("")}</select>`)}
      ${f("comment", F.question, '<textarea name="comment" maxlength="500" rows="3"></textarea>')}
      <input type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true" class="trap">
      <label class="check"><input type="checkbox" name="consent"><span>${consent}</span></label><span class="err" data-err="consent" role="alert"></span>
      <button class="btn btn-dark btn-block" type="submit">${esc(F.send)}</button></form></div></section>`;
}

/* ---------- страница ---------- */
function view() {
  const m = SEG === "parents" ? U.menuP : U.menu;
  return `<header class="top"><div class="wrap top-in"><a class="brand" href="#top">Bolashaq<b>Maman</b></a>
    <nav>${["gains", "try", "faq"].map(k => `<a href="#${k}">${esc(m[k])}</a>`).join("")}</nav>
    <div class="langs" role="group" aria-label="${esc(U.lang)}">${Object.keys(LANGS).map(l => `<button type="button" data-lang="${l}" aria-pressed="${l === L}">${LANGS[l]}</button>`).join("")}</div>
    ${cta("btn-lime btn-sm", SEG === "parents" ? T.cta : U.start)}</div></header>
  <main id="top">
  <section class="hero"><div class="wrap hero-grid"><div><p class="eyebrow">${esc(T.eyebrow)}</p><h1>${esc(T.h1)} <span>${esc(T.hl)}</span></h1><p class="lead">${esc(T.lead)}</p>
    <div class="acts">${cta("btn-dark", T.cta)}<a class="btn btn-line" href="#try">${esc(m.try)}</a></div>
    <ul class="trust">${T.trust.map(([b, t]) => `<li><b>${esc(b)}</b>${esc(t)}</li>`).join("")}</ul></div>${phone()}</div></section>
  <section class="sec white"><div class="wrap"><h2>${esc(T.painsTitle)}</h2><ul class="pains">${T.pains.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div></section>
  <section class="sec" id="gains"><div class="wrap"><h2>${esc(T.gainsTitle)}</h2><div class="gains">${T.gains.map(([h, t]) => `<div class="card"><h3>${esc(h)}</h3><p>${esc(t)}</p></div>`).join("")}</div></div></section>
  <section class="sec" id="try"><div class="wrap"><div class="dark"><h2>${esc(T.w.title)}</h2><p class="lead">${esc(T.w.text)}</p><div id="tryBox">${tryIt()}</div><p class="note">${esc(U.salaryNote)}</p></div></div></section>
  <section class="sec white"><div class="wrap"><h2>${esc(T.stepsTitle)}</h2><ol class="steps">${T.steps.map(([h, t]) => `<li><b>${esc(h)}</b><span>${esc(t)}</span></li>`).join("")}</ol></div></section>
  <section class="sec" id="faq"><div class="wrap narrow"><h2>${esc(T.faqTitle)}</h2>${T.faq.map(([q, a], i) => `<details${open.has(i) ? " open" : ""}><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}</div></section>
  ${SEG === "parents" ? leadForm() : `<section class="sec"><div class="wrap"><div class="final"><h2>${esc(T.ctaTitle)}</h2><p>${esc(T.ctaText)}</p>${cta("btn-lime", T.cta)}</div></div></section>`}
  </main>
  <footer><div class="wrap foot"><div><a class="brand" href="#top">Bolashaq<b>Maman</b></a><p>${esc(U.tagline)}</p></div>
    <p><a href="https://wa.me/${WA}" target="_blank" rel="noopener">WhatsApp</a><a href="https://t.me/${TG}" target="_blank" rel="noopener">Telegram</a><a href="${APP}/legal?lang=${L}#offer" target="_blank" rel="noopener">${esc(U.offer)}</a><a href="${APP}/legal?lang=${L}#privacy" target="_blank" rel="noopener">${esc(U.privacy)}</a></p></div></footer>`;
}
const open = new Set(); let sent = false;

function render() {
  T = window.LAND[L][SEG]; U = window.LAND[L].ui; P = window.LAND_PROF[L];
  document.documentElement.lang = L; document.title = T.meta; store(LS, "bm_lang", L);
  $$("details").forEach((d, i) => d.open ? open.add(i) : open.delete(i));
  const old = $("#leadForm"), keep = old && Array.from(old.elements).map(e => [e.name, e.type === "checkbox" ? e.checked : e.value]);
  $("#page").innerHTML = view();
  const f = $("#leadForm");
  if (f && sent) done(); else if (f) { if (keep) keep.forEach(([n, v]) => { const e = n && f.elements.namedItem(n); if (e) { if (e.type === "checkbox") e.checked = v; else e.value = v; } }); bind(f); }
}
/* Смена языка без перезагрузки: раздел, который был на экране, остаётся на том же месте. */
function setLang(l) {
  if (l === L) return;
  const blocks = () => $$("main > section"), i = blocks().findIndex(s => s.getBoundingClientRect().bottom > 90), r = blocks()[i].getBoundingClientRect(), part = (90 - r.top) / r.height;
  L = l; render();
  if (scrollY > 0) { const n = blocks()[i].getBoundingClientRect(); scrollTo({ top: scrollY + n.top + n.height * part - 90, behavior: "instant" }); }
  $(`[data-lang="${l}"]`).focus({ preventScroll: true });
  const u = new URL(location.href); if (u.searchParams.has("lang")) { u.searchParams.set("lang", l); history.replaceState(null, "", u); }
}
const redraw = sel => { $("#tryBox").innerHTML = tryIt(); const e = $(sel); if (e) e.focus({ preventScroll: true }); };
document.addEventListener("click", e => {
  const b = e.target.closest("[data-lang],[data-int],[data-prof]"); if (!b) return;
  if (b.dataset.lang) setLang(b.dataset.lang);
  else if (b.dataset.int) { st.interest = +b.dataset.int; st.prof = INTERESTS[st.interest][0]; redraw(`[data-int="${st.interest}"]`); }
  else { st.prof = b.dataset.prof; redraw(`[data-prof="${st.prof}"]`); }
});
document.addEventListener("change", e => { const k = e.target.dataset && e.target.dataset.sel; if (k) { st[k] = e.target.value; redraw(`[data-sel="${k}"]`); } });

function done() {
  const F = window.LAND[L].lead;
  $("#leadForm").outerHTML = `<div class="card" id="leadForm" role="status"><h3>${esc(F.okTitle)}</h3><p>${esc(F.okText)}</p><a class="btn btn-dark btn-block" href="https://wa.me/${WA}" target="_blank" rel="noopener">WhatsApp</a><a class="btn btn-line btn-block" href="https://t.me/${TG}" target="_blank" rel="noopener">Telegram</a></div>`;
}
function bind(f) {
  const el = n => f.elements.namedItem(n), ph = el("phone"), F = () => window.LAND[L].lead;
  const err = (n, m) => { const b = $(`[data-err="${n}"]`, f); if (b) b.textContent = m || ""; const x = el(n); if (x) x.setAttribute("aria-invalid", m ? "true" : "false"); };
  ph.addEventListener("input", () => { let d = ph.value.replace(/\D/g, ""); if (d.startsWith("8")) d = "7" + d.slice(1); if (d && !d.startsWith("7")) d = "7" + d; d = d.slice(0, 11); ph.value = d ? "+7 " + [d.slice(1, 4), d.slice(4, 7), d.slice(7, 9), d.slice(9, 11)].filter(Boolean).join(" ") : ""; });
  f.addEventListener("focusin", () => track("order_open"), { once: true });
  f.addEventListener("input", e => { if (e.target.name) err(e.target.name, ""); err("form", ""); });
  f.addEventListener("submit", async e => {
    e.preventDefault(); const bad = [];
    if (el("name").value.trim().length < 2) { err("name", F().errName); bad.push("name"); }
    if (ph.value.replace(/\D/g, "").length < 11) { err("phone", F().errPhone); bad.push("phone"); }
    if (!el("consent").checked) { err("consent", F().errConsent); bad.push("consent"); }
    if (bad.length) { el(bad[0]).focus(); return; }
    const b = $("button[type=submit]", f); b.disabled = true; b.textContent = F().sending;
    // Команда читает заявки по-русски, поэтому тариф и источник — всегда на русском.
    let ok = false;
    try { ok = (await post("/api/lead", { plan: "Career Pack", extra: "Лендинг для родителей", name: el("name").value.trim(), phone: ph.value, grade: "Родитель · " + el("grade").value, comment: el("comment").value.trim(), website: el("website").value })).ok; } catch (x) { /* сообщение ниже */ }
    if (!ok) { err("form", F().errSend); b.disabled = false; b.textContent = F().send; return; }
    track("order_sent"); sent = true; done();
  });
}

render(); track("visit");
if (location.hash.length > 1) { const t = document.getElementById(location.hash.slice(1)); if (t) t.scrollIntoView(); }
})();
