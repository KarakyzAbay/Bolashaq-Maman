/* Публичный сайт: О проекте, О нас, Новости, Галерея, Контакты (лендинги — отдельный сайт, папка landing/). Страница определяется атрибутом <body data-page="…">,
   тексты — в js/content/<lang>.js (window.SITE). */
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
  const cta = page === "home" ? "#register" : "/#register";
  return `<header class="header"><div class="wrap nav">
    <a class="brand" href="/"><img src="/img/logo.svg" alt="" width="38" height="38"><span>Bolashaq<b>Maman</b></span></a>
    <nav class="navlinks" id="siteNav" aria-label="${esc(S.nav.menu)}">${NAV.map(k => `<a href="/${k}"${page === k ? ' class="active" aria-current="page"' : ""}>${esc(S.nav[k])}</a>`).join("")}</nav>
    <div class="lang-switch" data-lang-switch></div>
    <a class="btn btn-light btn-sm site-login" href="/login">${esc(S.nav.login)}</a>
    <a class="btn btn-primary btn-sm site-cta" href="${cta}">${esc(S.nav.start)}</a>
    <button class="menu-btn" id="menuBtn" aria-label="${esc(S.nav.menu)}" aria-expanded="false" aria-controls="siteNav">☰</button>
  </div></header>`;
}
function footer() {
  const a = (h, t, ext) => `<li><a href="${h}"${ext ? ' target="_blank" rel="noopener"' : ""}>${esc(t)}</a></li>`;
  return `<footer><div class="wrap"><div class="foot">
    <div><a class="brand" href="/"><img src="/img/logo.svg" alt="" width="38" height="38"><span>Bolashaq<b>Maman</b></span></a><p style="margin-top:14px;max-width:300px">${esc(S.foot.about)}</p></div>
    <div><h4>${esc(S.foot.site)}</h4><ul>${NAV.map(k => a("/" + k, S.nav[k])).join("")}</ul></div>
    <div><h4>${esc(S.nav.contacts)}</h4><ul>${C.phone ? a("tel:" + C.phone.replace(/\s/g, ""), C.phone) : ""}${C.whatsapp ? a("https://wa.me/" + C.whatsapp, "WhatsApp", 1) : ""}${C.telegram ? a("https://t.me/" + C.telegram, "Telegram", 1) : ""}</ul></div>
  </div><div class="foot-bottom"><span>© ${new Date().getFullYear()} BolashaqMaman</span><span><a href="/legal#offer">${esc(S.foot.offer)}</a> · <a href="/legal#privacy">${esc(S.foot.privacy)}</a></span></div></div></footer>`;
}

/* ---------- общие куски ---------- */
const head = p => `<section class="page-head"><div class="wrap"><span class="eyebrow">${esc(p.eyebrow)}</span><h1>${esc(p.h1)}</h1><p class="lead">${esc(p.lead)}</p></div></section>`;
const fmtDate = d => window.I18N.date(new Date(d + "T12:00:00"));
const newsCard = n => `<article class="card news-card"><div class="news-meta"><span class="badge b-primary">${esc(n.tag)}</span><time datetime="${n.date}">${fmtDate(n.date)}</time></div><h3>${esc(n.title)}</h3><p>${esc(n.text)}</p>${n.stats ? `<dl class="post-stats">${n.stats.map(([b, t]) => `<div><dt>${esc(b)}</dt><dd>${esc(t)}</dd></div>`).join("")}</dl>` : ""}<a class="seg-go" href="${n.link}">${esc(S.news.more)}</a></article>`;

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
  news: () => { const p = S.news; return head(p) + `<section class="section-sm"><div class="wrap"><div class="kpi-band"><h2>${esc(p.kpiTitle)}</h2><dl>${p.kpi.map(([b, t]) => `<div><dt>${esc(b)}</dt><dd>${esc(t)}</dd></div>`).join("")}</dl><p>${esc(p.kpiNote)}</p></div></div></section><section class="section-sm"><div class="wrap"><div class="grid g2">${p.items.map(newsCard).join("")}</div></div></section>`; },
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
if (html) { $("#main").innerHTML = html; const m = S[page].meta; if (m) document.title = m; }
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

})();
