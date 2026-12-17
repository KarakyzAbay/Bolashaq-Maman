/* Публичный сайт и лендинги по сегментам. Страница определяется атрибутом <body data-page="…">,
   тексты — в js/content/<lang>.js (window.SITE). Формы регистрации обслуживает auth-page.js. */
(function () {
"use strict";
const S = window.SITE, C = window.CONFIG || {}, L = window.I18N ? window.I18N.lang : "ru";
const tr = window.I18N ? window.I18N.t : (x => x);
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
// пробелы внутри цен — неразрывные, чтобы «4 990 ₸» не рвалось на две строки
const esc = s => String(s == null ? "" : s).replace(/(\d) (?=\d{3}(?!\d)|₸)/g, "$1\u00a0").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const page = document.body.dataset.page;
const shot = n => `/img/gallery/${L}/${n}.jpg`;
const MAP_QUERY = "Казахстанско-Британский технический университет, Толе би 59, Алматы"; // что искать на Google Картах

/* ---------- шапка и подвал ---------- */
const NAV = ["project", "about", "news", "gallery", "contacts"];
function header() {
  const cta = page === "parents" ? "#form" : ["home", "school", "students"].includes(page) ? "#register" : "/#register";
  return `<header class="header"><div class="wrap nav">
    <a class="brand" href="/"><img src="/img/logo.svg" alt="" width="38" height="38"><span>Bolashaq<b>Maman</b></span></a>
    <nav class="navlinks" id="siteNav" aria-label="${esc(S.nav.menu)}">${NAV.map(k => `<a href="/${k}"${page === k ? ' class="active" aria-current="page"' : ""}>${esc(S.nav[k])}</a>`).join("")}</nav>
    <div class="lang-switch" data-lang-switch></div>
    <a class="btn btn-light btn-sm site-login" href="/login">${esc(S.nav.login)}</a>
    <a class="btn btn-primary btn-sm site-cta" href="${cta}">${esc(page === "parents" ? S.lp.parents.cta : S.nav.start)}</a>
    <button class="menu-btn" id="menuBtn" aria-label="${esc(S.nav.menu)}" aria-expanded="false" aria-controls="siteNav">☰</button>
  </div></header>`;
}
function footer() {
  const a = (h, t, ext) => `<li><a href="${h}"${ext ? ' target="_blank" rel="noopener"' : ""}>${esc(t)}</a></li>`;
  return `<footer><div class="wrap"><div class="foot">
    <div><a class="brand" href="/"><img src="/img/logo.svg" alt="" width="38" height="38"><span>Bolashaq<b>Maman</b></span></a><p style="margin-top:14px;max-width:300px">${esc(S.foot.about)}</p></div>
    <div><h4>${esc(S.foot.forWhom)}</h4><ul>${S.segs.map(s => a("/" + s.id, s.name)).join("")}</ul></div>
    <div><h4>${esc(S.foot.site)}</h4><ul>${NAV.map(k => a("/" + k, S.nav[k])).join("")}</ul></div>
    <div><h4>${esc(S.nav.contacts)}</h4><ul>${C.phone ? a("tel:" + C.phone.replace(/\s/g, ""), C.phone) : ""}${C.whatsapp ? a("https://wa.me/" + C.whatsapp, "WhatsApp", 1) : ""}${C.telegram ? a("https://t.me/" + C.telegram, "Telegram", 1) : ""}</ul></div>
  </div><div class="foot-bottom"><span>© ${new Date().getFullYear()} BolashaqMaman</span><span><a href="/legal#offer">${esc(S.foot.offer)}</a> · <a href="/legal#privacy">${esc(S.foot.privacy)}</a></span></div></div></footer>`;
}

/* ---------- общие куски ---------- */
const head = p => `<section class="page-head"><div class="wrap"><span class="eyebrow">${esc(p.eyebrow)}</span><h1>${esc(p.h1)}</h1><p class="lead">${esc(p.lead)}</p></div></section>`;
const segCards = skip => S.segs.filter(s => s.id !== skip).map(s => `<a class="card hover seg-card" href="/${s.id}"><span class="seg-ic" aria-hidden="true">${s.icon}</span><span class="eyebrow">${esc(s.name)}</span><h3>${esc(s.title)}</h3><p>${esc(s.text)}</p><b class="seg-go">${esc(s.cta)}</b></a>`).join("");
const fmtDate = d => window.I18N.date(new Date(d + "T12:00:00"));
const newsCard = n => `<article class="card news-card"><div class="news-meta"><span class="badge b-primary">${esc(n.tag)}</span><time datetime="${n.date}">${fmtDate(n.date)}</time></div><h3>${esc(n.title)}</h3><p>${esc(n.text)}</p><a class="seg-go" href="${n.link}">${esc(S.news.more)}</a></article>`;

/* ---------- лендинги ---------- */
function registerForm(p) {
  const consent = tr('Согласен(на) с <a href="/legal#privacy" target="_blank" rel="noopener">политикой конфиденциальности</a> и <a href="/legal#offer" target="_blank" rel="noopener">офертой</a>. Если мне нет 18 лет — согласие даёт родитель.');
  return `<div class="card auth-card" id="register"><h2>${esc(p.formTitle)}</h2><p class="muted" style="margin-bottom:18px">${esc(p.formSub)}</p>
    <form class="form" data-auth="register" novalidate><div class="form-error" role="alert" data-err="form"></div>
      <label class="field"><span>${tr("Имя")}</span><input name="name" type="text" required minlength="2" maxlength="60" autocomplete="given-name" placeholder="${esc(tr("Как к тебе обращаться"))}"><span class="field-err" data-err="name"></span></label>
      <label class="field">Email<input name="email" type="email" required maxlength="254" autocomplete="email" inputmode="email" placeholder="you@mail.kz"><span class="field-err" data-err="email"></span></label>
      <label class="field"><span>${tr("Пароль")}</span><span class="pw"><input name="password" type="password" required minlength="8" maxlength="128" autocomplete="new-password" placeholder="${esc(tr("Минимум 8 символов"))}"><button type="button" class="pw-toggle" data-pw aria-label="${esc(tr("Показать пароль"))}">${tr("Показать")}</button></span><span class="field-err" data-err="password"></span></label>
      <label class="check"><input type="checkbox" name="consent"> <span>${consent}</span></label><span class="field-err" data-err="consent"></span>
      <button class="btn btn-primary btn-lg btn-block" type="submit">${esc(p.cta)}</button>
    </form><p class="auth-switch">${tr('Уже есть аккаунт? <a href="/login">Войти</a>')}</p></div>`;
}
function leadForm(p) {
  const F = S.lead, grades = ["9 класс", "10 класс", "11 класс", "12 класс", "Студент"];
  const consent = esc(F.consent).replace("{offer}", `<a href="/legal#offer" target="_blank" rel="noopener">${esc(F.offer)}</a>`).replace("{privacy}", `<a href="/legal#privacy" target="_blank" rel="noopener">${esc(F.privacy)}</a>`);
  return `<div class="card auth-card" id="form"><h2>${esc(p.formTitle)}</h2><p class="muted" style="margin-bottom:18px">${esc(p.formSub)}</p>
    <form class="form" id="leadForm" novalidate><div class="form-error" role="alert" data-err="form"></div>
      <label class="field"><span>${esc(F.name)}</span><input name="name" type="text" maxlength="60" autocomplete="given-name"><span class="field-err" data-err="name"></span></label>
      <label class="field"><span>${esc(F.phone)}</span><input name="phone" type="tel" maxlength="20" inputmode="tel" autocomplete="tel" placeholder="+7 7__ ___ __ __"><span class="field-err" data-err="phone"></span></label>
      <label class="field"><span>${esc(F.child)}</span><select name="grade">${grades.map((g, i) => `<option value="${g}"${i === 2 ? " selected" : ""}>${esc(tr(g))}</option>`).join("")}</select></label>
      <label class="field"><span>${esc(F.question)}</span><textarea name="comment" maxlength="500"></textarea></label>
      <input type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px">
      <label class="check"><input type="checkbox" name="consent"> <span>${consent}</span></label><span class="field-err" data-err="consent"></span>
      <button class="btn btn-primary btn-lg btn-block" type="submit">${esc(F.send)}</button>
    </form><p class="auth-switch">${esc(F.orTry)} <a href="/school">${esc(F.tryLink)}</a></p></div>`;
}
function landing(id) {
  const p = S.lp[id], anchor = id === "parents" ? "#form" : "#register";
  return `<section class="hero land-hero"><div class="wrap hero-grid"><div>
      <span class="eyebrow">${esc(p.eyebrow)}</span><h1 style="margin-top:14px">${esc(p.h1)} <span class="hl">${esc(p.hl)}</span></h1><p class="lead">${esc(p.lead)}</p>
      <div class="trust">${p.trust.map(([b, t]) => `<div><b>${esc(b)}</b><span>${esc(t)}</span></div>`).join("")}</div>
    </div>${id === "parents" ? leadForm(p) : registerForm(p)}</div></section>
  <section class="section-sm"><div class="wrap"><h2>${esc(p.painsTitle)}</h2><ul class="pains">${p.pains.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div></section>
  <section class="section-sm"><div class="wrap"><h2>${esc(p.gainsTitle)}</h2><div class="grid g4 land-why">${p.gains.map(([h, t]) => `<div class="card"><h3>${esc(h)}</h3><p>${esc(t)}</p></div>`).join("")}</div></div></section>
  <section class="section-sm"><div class="wrap shot-row"><div><h2>${esc(p.shotTitle)}</h2><p class="lead">${esc(p.shotText)}</p><a class="btn btn-primary btn-lg" href="${anchor}">${esc(p.cta)}</a></div><img class="shot" src="${shot(p.shot)}" alt="${esc(p.shotTitle)}" width="1280" height="800" loading="lazy"></div></section>
  <section class="section-sm"><div class="wrap"><h2>${esc(p.stepsTitle)}</h2><ol class="steps-row">${p.steps.map(([h, t]) => `<li><b>${esc(h)}</b><span>${esc(t)}</span></li>`).join("")}</ol></div></section>
  <section class="section-sm"><div class="wrap narrow"><h2>${esc(p.faqTitle)}</h2><div class="faq">${p.faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}</div></div></section>
  <section class="section-sm"><div class="wrap"><div class="cta-band"><div><h2>${esc(p.ctaTitle)}</h2><p>${esc(p.ctaText)}</p></div><a class="btn btn-accent btn-lg" href="${anchor}">${esc(p.cta)}</a></div></div></section>
  <section class="section-sm"><div class="wrap"><h2>${esc(S.home.segEyebrow)}</h2><div class="grid g2">${segCards(id)}</div></div></section>`;
}

/* ---------- презентация ---------- */
function slide(d, i, n) {
  const body = d.kind === "list" ? `<ul>${d.items.map(x => `<li>${esc(x)}</li>`).join("")}</ul>`
    : d.kind === "cols" ? `<div class="sl-cols">${d.items.map(([h, t]) => `<div><b>${esc(h)}</b><span>${esc(t)}</span></div>`).join("")}</div>`
    : d.kind === "nums" ? `<div class="sl-nums n${d.items.length}">${d.items.map(([h, t]) => `<div><b>${esc(h)}</b><span>${esc(t)}</span></div>`).join("")}</div>`
    : `<p class="sl-sub">${esc(d.sub)}</p><p class="sl-note">${esc(d.note)}</p>`;
  return `<section class="slide s-${d.kind}" aria-label="${i + 1} / ${n}"><div class="sl-in">${d.kind === "cover" ? '<img src="/img/logo.svg" alt="" class="sl-logo">' : ""}<h2>${esc(d.title)}</h2>${body}${d.kind === "cover" ? "" : `<span class="sl-n">${i + 1}</span>`}</div></section>`;
}
const slides = () => S.deck.map((d, i) => slide(d, i, S.deck.length)).join("");

/* ---------- страницы ---------- */
const pages = {
  home: () => null,
  school: () => landing("school"), parents: () => landing("parents"), students: () => landing("students"),
  about: () => { const p = S.about; return head(p) + `
    <section class="section-sm"><div class="wrap"><h2>${esc(p.teamTitle)}</h2><div class="grid g3">${p.team.map(m => `<div class="card member"><span class="avatar avatar-lg">${esc(m.name.charAt(0))}</span><h3>${esc(m.name)}</h3><b class="role">${esc(m.role)}</b><p>${esc(m.text)}</p><a class="btn btn-light btn-sm" href="https://t.me/${m.tg}" target="_blank" rel="noopener">@${m.tg}</a></div>`).join("")}</div></div></section>
    <section class="section-sm"><div class="wrap"><div class="cta-band"><div><h2>${esc(p.missionTitle)}</h2><p>${esc(p.mission)}</p></div><a class="btn btn-accent btn-lg" href="/contacts">${esc(p.write)}</a></div></div></section>
    <section class="section-sm"><div class="wrap"><h2>${esc(p.valuesTitle)}</h2><div class="grid g3 land-why">${p.values.map(([h, t]) => `<div class="card"><h3>${esc(h)}</h3><p>${esc(t)}</p></div>`).join("")}</div></div></section>`; },
  project: () => { const p = S.project; return head(p) + `
    <div class="wrap"><nav class="chips toc">${["idea", "video", "deck"].map((k, i) => `<a class="chip" href="#${k}">${esc(p.toc[i])}</a>`).join("")}</nav></div>
    <section class="section-sm" id="idea"><div class="wrap"><h2>${esc(p.ideaTitle)}</h2><dl class="idea">${p.idea.map(([h, t]) => `<div class="card"><dt>${esc(h)}</dt><dd>${esc(t)}</dd></div>`).join("")}</dl></div></section>
    <section class="section-sm" id="video"><div class="wrap"><h2>${esc(p.videoTitle)}</h2><p class="lead">${esc(p.videoText)}</p><video class="shot" controls playsinline preload="none" poster="${shot("home")}" width="1280" height="800" src="/media/demo-${L}.mp4"></video></div></section>
    <section class="section-sm" id="deck"><div class="wrap"><h2>${esc(p.deckTitle)}</h2><p class="lead">${esc(p.deckText)}</p>
      <div class="deck" id="deckBox" tabindex="0" role="region" aria-roledescription="carousel" aria-label="${esc(p.deckTitle)}">${slides()}</div>
      <div class="deck-bar"><button class="btn btn-light" data-deck="-1">← ${esc(p.prev)}</button><span id="deckN" aria-live="polite"></span><button class="btn btn-primary" data-deck="1">${esc(p.next)} →</button><span class="deck-sp"></span><button class="btn btn-light" data-deck="full">${esc(p.full)}</button><a class="btn btn-light" href="/files/BolashaqMaman-${L}.pdf" download>${esc(p.download)}</a></div></div></section>`; },
  news: () => head(S.news) + `<section class="section-sm"><div class="wrap"><div class="grid g2">${S.news.items.map(newsCard).join("")}</div></div></section>`,
  gallery: () => head(S.gallery) + `<section class="section-sm"><div class="wrap"><div class="gal">${S.gallery.items.map(([k, t], i) => `<button type="button" class="gal-i" data-gal="${i}"><img src="${shot(k)}" alt="" width="1280" height="800" loading="${i < 3 ? "eager" : "lazy"}"><span>${esc(t)}</span></button>`).join("")}</div></div></section>`,
  contacts: () => { const p = S.contacts, q = encodeURIComponent(MAP_QUERY), hl = L;
    const row = (t, v, h, b) => `<div class="card contact"><div><small>${esc(t)}</small><b>${esc(v)}</b></div><a class="btn btn-light btn-sm" href="${h}"${/^http/.test(h) ? ' target="_blank" rel="noopener"' : ""}>${esc(b)}</a></div>`;
    return head(p) + `<section class="section-sm"><div class="wrap contact-grid"><div class="grid" style="gap:12px;align-content:start">
      ${row(p.phone, C.phone, "tel:" + C.phone.replace(/\s/g, ""), p.call)}${row(p.whatsapp, C.phone, "https://wa.me/" + C.whatsapp, p.write)}
      ${S.about.team.map(m => row(`${p.telegram} · ${m.name}, ${m.role.toLowerCase()}`, "@" + m.tg, "https://t.me/" + m.tg, p.write)).join("")}</div>
      <div class="card map-card"><iframe title="${esc(p.mapTitle)}" loading="lazy" src="https://www.google.com/maps?q=${q}&hl=${hl}&z=16&output=embed" referrerpolicy="no-referrer-when-downgrade"></iframe><div class="map-t"><small>${esc(p.place)}</small><h3>${esc(p.placeName)}</h3><p>${esc(p.address)}</p><p class="muted">${esc(p.placeNote)}</p><a class="btn btn-light btn-sm" href="https://www.google.com/maps/search/?api=1&query=${q}" target="_blank" rel="noopener">${esc(p.openMap)}</a></div></div></div></section>`; },
  deck: () => `<div class="deck-print">${slides()}</div>`
};

/* ---------- вывод ---------- */
if (page === "deck") { document.body.innerHTML = pages.deck(); document.title = "BolashaqMaman"; return; }
$("#siteHeader").outerHTML = header();
$("#siteFooter").outerHTML = footer();
const html = pages[page] && pages[page]();
if (html) { $("#main").innerHTML = html; const m = (S.lp[page] || S[page]).meta; if (m) document.title = m; }
const seg = $("#homeSegs");
if (seg) seg.innerHTML = `<div class="section-head"><div><span class="eyebrow">${esc(S.home.segEyebrow)}</span><h2>${esc(S.home.segTitle)}</h2></div></div><div class="grid g3">${segCards()}</div>`;
const hn = $("#homeNews");
if (hn) hn.innerHTML = `<div class="section-head"><div><span class="eyebrow">${esc(S.home.newsEyebrow)}</span><h2>${esc(S.home.newsTitle)}</h2></div><a class="btn btn-ghost" href="/news">${esc(S.home.allNews)}</a></div><div class="grid g3">${S.news.items.slice(0, 3).map(newsCard).join("")}</div>`;
if (location.hash.length > 1 && !/^#\//.test(location.hash)) { const t = document.getElementById(location.hash.slice(1)); if (t) setTimeout(() => t.scrollIntoView(), 60); }

/* ---------- меню ---------- */
const mb = $("#menuBtn"), nav = $("#siteNav");
const menu = o => { nav.classList.toggle("open", o); mb.setAttribute("aria-expanded", o); mb.textContent = o ? "✕" : "☰"; };
mb.addEventListener("click", () => menu(!nav.classList.contains("open")));
document.addEventListener("keydown", e => { if (e.key === "Escape") menu(false); });

/* ---------- презентация: листание ---------- */
const box = $("#deckBox");
if (box) {
  const sl = $$(".slide", box); let i = 0;
  const go = n => { i = Math.max(0, Math.min(sl.length - 1, n)); sl.forEach((s, k) => s.classList.toggle("on", k === i)); $("#deckN").textContent = `${i + 1} / ${sl.length}`; $('[data-deck="-1"]').disabled = i === 0; $('[data-deck="1"]').disabled = i === sl.length - 1; };
  $$("[data-deck]").forEach(b => b.addEventListener("click", () => { if (b.dataset.deck === "full") { if (box.requestFullscreen) box.requestFullscreen().then(() => box.focus()); } else go(i + +b.dataset.deck); }));
  box.addEventListener("keydown", e => { if (e.key === "ArrowRight" || e.key === " ") { e.preventDefault(); go(i + 1); } else if (e.key === "ArrowLeft") { e.preventDefault(); go(i - 1); } });
  let x0 = null; box.addEventListener("touchstart", e => { x0 = e.touches[0].clientX; }, { passive: true });
  box.addEventListener("touchend", e => { const d = e.changedTouches[0].clientX - x0; if (Math.abs(d) > 40) go(i + (d < 0 ? 1 : -1)); });
  window.addEventListener("bm:lang", e => { e.detail.deck = i; });
  go((window.I18N.state && I18N.state.deck) || 0);
}

/* ---------- галерея: просмотр ---------- */
if (page === "gallery") {
  const G = S.gallery, dlg = document.createElement("dialog"); dlg.className = "lightbox"; let i = 0;
  dlg.innerHTML = `<button class="lb-x" aria-label="${esc(G.close)}">✕</button><img alt=""><div class="lb-bar"><button class="btn btn-light btn-sm" data-lb="-1" aria-label="${esc(G.prev)}">←</button><span></span><button class="btn btn-light btn-sm" data-lb="1" aria-label="${esc(G.next)}">→</button></div>`;
  document.body.appendChild(dlg);
  const show = n => { i = (n + G.items.length) % G.items.length; const [k, t] = G.items[i]; const im = $("img", dlg); im.src = shot(k); im.alt = t; $("span", dlg).textContent = `${t} · ${i + 1}/${G.items.length}`; };
  $$("[data-gal]").forEach(b => b.addEventListener("click", () => { show(+b.dataset.gal); dlg.showModal(); }));
  $$("[data-lb]", dlg).forEach(b => b.addEventListener("click", () => show(i + +b.dataset.lb)));
  $(".lb-x", dlg).addEventListener("click", () => dlg.close());
  dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener("keydown", e => { if (e.key === "ArrowRight") show(i + 1); else if (e.key === "ArrowLeft") show(i - 1); });
}

/* ---------- заявка от родителя ---------- */
const lf = $("#leadForm");
if (lf) {
  const F = S.lead, el = n => lf.elements.namedItem(n), ph = el("phone");
  const err = (n, m) => { const b = $(`[data-err="${n}"]`, lf); b.textContent = m || ""; const f = el(n); if (f) f.setAttribute("aria-invalid", m ? "true" : "false"); };
  const sid = () => { try { return sessionStorage.getItem("bm_sid") || ""; } catch (e) { return ""; } };
  const ev = type => fetch("/api/event", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ type, sid: sid(), payload: "parents" }), keepalive: true }).catch(() => {});
  ph.addEventListener("input", () => { let d = ph.value.replace(/\D/g, ""); if (d.startsWith("8")) d = "7" + d.slice(1); if (d && !d.startsWith("7")) d = "7" + d; d = d.slice(0, 11); const p = [d.slice(1, 4), d.slice(4, 7), d.slice(7, 9), d.slice(9, 11)].filter(Boolean); ph.value = d ? "+7 " + p.join(" ") : ""; });
  lf.addEventListener("focusin", () => ev("order_open"), { once: true });
  lf.addEventListener("input", e => { if (e.target.name && $(`[data-err="${e.target.name}"]`, lf)) err(e.target.name, ""); err("form", ""); });
  lf.addEventListener("submit", async e => {
    e.preventDefault();
    const bad = [];
    if (el("name").value.trim().length < 2) { err("name", F.errName); bad.push("name"); }
    if (ph.value.replace(/\D/g, "").length < 11) { err("phone", F.errPhone); bad.push("phone"); }
    if (!el("consent").checked) { err("consent", F.errConsent); bad.push("consent"); }
    if (bad.length) { el(bad[0]).focus(); return; }
    const b = $("button[type=submit]", lf); b.disabled = true; b.textContent = F.sending;
    // Команда читает заявки по-русски, поэтому тариф и источник — всегда на русском.
    const body = { plan: "Career Pack", extra: "Лендинг для родителей", name: el("name").value.trim(), phone: ph.value, grade: "Родитель · " + el("grade").value, comment: el("comment").value.trim(), website: el("website").value };
    let ok = false;
    try { ok = (await fetch("/api/lead", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })).ok; } catch (x) { /* сообщение ниже */ }
    if (!ok) { err("form", F.errSend); b.disabled = false; b.textContent = F.send; return; }
    ev("order_sent");
    $("#form").innerHTML = `<div class="center" role="status"><h2>${esc(F.okTitle)}</h2><p>${esc(F.okText)}</p><div class="grid" style="gap:10px"><a class="btn btn-primary btn-block" href="https://wa.me/${C.whatsapp}" target="_blank" rel="noopener">WhatsApp</a><a class="btn btn-light btn-block" href="https://t.me/${C.telegram}" target="_blank" rel="noopener">Telegram</a></div></div>`;
  });
}
})();
