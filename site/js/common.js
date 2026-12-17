/* Общее для всех страниц: чей кеш лежит в браузере и чтобы шапка никогда не налезала сама на себя. */
(function () {
"use strict";

/* ---------- данные аккаунта в localStorage ----------
   Результаты тестов, избранное и сравнение кешируются в браузере. Кеш принадлежит одному аккаунту (bm_uid):
   вошёл другой человек — старое стирается, своё он получит с сервера. */
const KEYS = ["psy", "career", "psy_progress", "career_progress", "favs", "cmp", "orders", "dirty"];
const get = k => { try { return localStorage.getItem("bm_" + k); } catch (e) { return null; } };
window.ACCOUNT = {
  uid: () => get("uid"),
  clear() { try { KEYS.concat("uid").forEach(k => localStorage.removeItem("bm_" + k)); } catch (e) {} },
  // Вызывать сразу после входа и при загрузке приложения. true — кеш был чужой и очищен.
  use(id) {
    if (get("uid") === String(id)) return false;
    this.clear();
    try { localStorage.setItem("bm_uid", String(id)); } catch (e) {}
    return true;
  }
};

/* ---------- шапка: если меню не помещается, прячем его под ☰ (data-fit="menu") ----------
   Зависит от языка и ширины окна, поэтому измеряем, а не угадываем брейкпоинтом. */
function fit() {
  const h = document.querySelector(".header"), nav = h && h.querySelector(".nav"); if (!nav) return;
  const links = nav.querySelector(".navlinks"); if (links && links.classList.contains("open")) return;
  h.dataset.fit = "full";
  if (nav.scrollWidth > nav.clientWidth + 1) h.dataset.fit = "menu";
}
function start() {
  fit();
  const nav = document.querySelector(".header .nav");
  if (nav) new MutationObserver(fit).observe(nav, { childList: true, subtree: true });
  window.addEventListener("resize", fit);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
