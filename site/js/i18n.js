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
    try { fetch("/api/event", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ type: "lang", payload: l, sid: sessionStorage.getItem("bm_sid") || "" }), keepalive: true }); } catch (e) {}
    var u = new URL(location.href); u.searchParams.delete("lang");
    location.replace(u.pathname + u.search + u.hash);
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

  var V = "16";
  window.I18N = {
    lang: lang, langs: LANGS, locale: LANGS[lang].locale, t: t, apply: apply, setLang: setLang, mountSwitchers: mountSwitchers,
    // Подключить словарь и файлы данных нужного языка (вызывается из <script> во время загрузки страницы).
    writeDict: function () { if (lang !== "ru") document.write('<script src="/js/i18n/' + lang + '.js?v=' + V + '"><\/script>'); },
    writeData: function (files) {
      for (var i = 0; i < files.length; i++) {
        var f = files[i], src = lang === "ru" || f === "legal" ? "/js/data/" + f + ".js" : "/js/data/" + lang + "/" + f + ".js";
        if (f === "legal") src = lang === "ru" ? "/js/legal.js" : "/js/i18n/legal-" + lang + ".js";
        document.write('<script src="' + src + "?v=" + V + '"><\/script>');
      }
    }
  };

  function ready() { apply(document); mountSwitchers(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", ready); else ready();
})();
