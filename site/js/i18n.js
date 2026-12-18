/* Переводы интерфейса: русский (исходный), қазақша, English.
   Ключ перевода — сам русский текст (как в gettext): I18N.t("Тесты") → «Тесттер» / «Tests».
   Словари: js/i18n/kk.js, js/i18n/en.js (window.I18N_DICT). Данные (профессии, вузы, тесты) —
   отдельные файлы js/data/<lang>/*.js той же структуры, что и русские js/data/*.js.
   Язык: ?lang=kk в адресе → сохранённый выбор → язык браузера → русский. */
(function () {
  "use strict";
  var LANGS = { ru: { label: "RU", name: "Русский", locale: "ru-RU" }, kk: { label: "ҚАЗ", name: "Қазақша", locale: "kk-KZ" }, en: { label: "EN", name: "English", locale: "en-GB" } };
  var lang = "";
  try { lang = new URLSearchParams(location.search).get("lang") || ""; } catch (e) {}
  if (!LANGS[lang]) { try { lang = localStorage.getItem("bm_lang") || ""; } catch (e) {} }
  if (!LANGS[lang]) { var n = (navigator.language || "").toLowerCase(); lang = n.indexOf("kk") === 0 ? "kk" : n.indexOf("en") === 0 ? "en" : "ru"; }
  try { localStorage.setItem("bm_lang", lang); } catch (e) {}
  document.documentElement.lang = lang;

  function t(s, vars) {
    var d = window.I18N_DICT || {}, r = lang === "ru" ? s : (Object.prototype.hasOwnProperty.call(d, s) ? d[s] : s);
    if (vars) r = String(r).replace(/\{([\w\/]+)\}/g, function (m, k) { return Object.prototype.hasOwnProperty.call(vars, k) ? vars[k] : m; });
    return r;
  }

  // Перевод статичной разметки: data-i18n (текст), data-i18n-html (HTML внутри), data-i18n-attr="placeholder,aria-label,title".
  // Дата словами. Браузеры часто не знают казахских месяцев и пишут «2026 M12 17», поэтому для kk — свой список.
  var KK_M = ["қаңтар", "ақпан", "наурыз", "сәуір", "мамыр", "маусым", "шілде", "тамыз", "қыркүйек", "қазан", "қараша", "желтоқсан"];
  function date(d) {
    if (lang === "kk") return d.getFullYear() + " жылғы " + d.getDate() + " " + KK_M[d.getMonth()];
    return d.toLocaleDateString(LANGS[lang].locale, { day: "numeric", month: "long", year: "numeric" });
  }

  function apply(root) {
    if (lang === "ru") return;
    root = root || document;
    var i, els = root.querySelectorAll("[data-i18n]");
    for (i = 0; i < els.length; i++) { var k = els[i].getAttribute("data-i18n") || els[i].textContent.trim(); els[i].textContent = t(k); }
    els = root.querySelectorAll("[data-i18n-html]");
    for (i = 0; i < els.length; i++) els[i].innerHTML = t(els[i].innerHTML.trim().replace(/\s+/g, " "));
    els = root.querySelectorAll("[data-i18n-attr]");
    for (i = 0; i < els.length; i++) {
      var names = els[i].getAttribute("data-i18n-attr").split(",");
      for (var j = 0; j < names.length; j++) { var a = names[j].trim(), v = els[i].getAttribute(a); if (v) els[i].setAttribute(a, t(v)); }
    }
    var title = document.querySelector("title[data-i18n]"); if (title) document.title = t(title.getAttribute("data-i18n") || document.title);
  }

  function setLang(l) {
    if (!LANGS[l] || l === lang) return;
    try { localStorage.setItem("bm_lang", l); } catch (e) {}
    remember();
    try { fetch("/api/event", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ type: "lang", payload: l, sid: sessionStorage.getItem("bm_sid") || "" }), keepalive: true }); } catch (e) {}
    var u = new URL(location.href); u.searchParams.delete("lang");
    // Данные у каждого языка свои, поэтому страница перезагружается, а место и введённое возвращает restore().
    history.scrollRestoration = "manual";
    history.replaceState(null, "", u.pathname + u.search + u.hash);
    location.reload();
  }

  // Запомнить, что человек видит: верхний элемент на экране, раскрытые вопросы, заполненные поля (кроме паролей).
  var FIELDS = "form input:not([type=password]):not([type=hidden]), form textarea, form select";
  function list(sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); }
  function val(f) { return f.type === "checkbox" ? f.checked : f.value; }
  function remember() {
    var all = list("#main *"), s = { path: location.pathname + location.hash, y: scrollY, h: document.documentElement.scrollHeight, n: all.length, i: -1 };
    for (var i = 0; i < all.length && scrollY > 0; i++) {
      var r = all[i].getBoundingClientRect();
      if (r.height && !all[i].children.length && r.top >= 70) { s.i = i; s.top = r.top; break; }
    }
    s.open = list("#main details").map(function (d) { return d.open; });
    s.fields = list(FIELDS).map(val);
    window.dispatchEvent(new CustomEvent("bm:lang", { detail: s })); // страница может дописать своё (вкладка, слайд)
    try { sessionStorage.setItem("bm_lang_state", JSON.stringify(s)); } catch (e) {}
  }
  var state = null;
  try { state = JSON.parse(sessionStorage.getItem("bm_lang_state")); sessionStorage.removeItem("bm_lang_state"); } catch (e) {}
  if (state && state.path !== location.pathname + location.hash) state = null;
  function restore() {
    if (!state) return;
    list("#main details").forEach(function (d, i) { d.open = !!state.open[i]; });
    var f = list(FIELDS);
    if (f.length === state.fields.length) f.forEach(function (x, i) { if (x.type === "checkbox") x.checked = state.fields[i]; else x.value = state.fields[i]; });
    var stop = false;
    function go() {
      if (stop || !state.y) return;
      var all = list("#main *"), el = all.length === state.n && state.i >= 0 ? all[state.i] : null;
      scrollTo({ top: el ? scrollY + el.getBoundingClientRect().top - state.top : state.y / state.h * document.documentElement.scrollHeight, behavior: "instant" });
    }
    ["wheel", "touchstart", "keydown", "mousedown"].forEach(function (e) { addEventListener(e, function () { stop = true; }, { once: true, passive: true }); });
    go(); // картинки, шрифты и данные аккаунта догружаются и сдвигают страницу — поправляем ещё несколько раз
    [60, 250, 600, 1200].forEach(function (ms) { setTimeout(go, ms); });
    addEventListener("load", go);
    setTimeout(function () { history.scrollRestoration = "auto"; }, 1300);
  }

  // Переключатель: <div class="lang-switch" data-lang-switch></div> в любом месте страницы.
  function mountSwitchers() {
    var boxes = document.querySelectorAll("[data-lang-switch]");
    for (var i = 0; i < boxes.length; i++) {
      var html = "";
      for (var l in LANGS) html += '<button type="button" lang="' + l + '" data-set-lang="' + l + '" aria-pressed="' + (l === lang) + '" title="' + LANGS[l].name + '"' + (l === lang ? ' class="on"' : "") + ">" + LANGS[l].label + "</button>";
      boxes[i].innerHTML = html;
      boxes[i].setAttribute("role", "group"); boxes[i].setAttribute("aria-label", "Language / Тіл / Язык");
    }
  }
  document.addEventListener("click", function (e) { var b = e.target.closest && e.target.closest("[data-set-lang]"); if (b) setLang(b.getAttribute("data-set-lang")); });

  var V = "20";
  window.I18N = {
    lang: lang, langs: LANGS, locale: LANGS[lang].locale, t: t, date: date, apply: apply, setLang: setLang, state: state, mountSwitchers: mountSwitchers,
    // Подключить словарь и файлы данных нужного языка (вызывается из <script> во время загрузки страницы).
    writeDict: function () { if (lang !== "ru") document.write('<script src="/js/i18n/' + lang + '.js?v=' + V + '"><\/script>'); },
    // Тексты публичного сайта и лендингов (window.SITE)
    writeContent: function () { document.write('<script src="/js/content/' + lang + '.js?v=' + V + '"><\/script>'); },
    writeData: function (files) {
      for (var i = 0; i < files.length; i++) {
        var f = files[i], src = lang === "ru" || f === "legal" ? "/js/data/" + f + ".js" : "/js/data/" + lang + "/" + f + ".js";
        if (f === "legal") src = lang === "ru" ? "/js/legal.js" : "/js/i18n/legal-" + lang + ".js";
        document.write('<script src="' + src + "?v=" + V + '"><\/script>');
      }
    }
  };

  function ready() { apply(document); mountSwitchers(); restore(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", ready); else ready();
})();
