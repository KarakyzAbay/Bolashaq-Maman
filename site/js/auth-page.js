/* Формы регистрации (/) и входа (/login): проверка на клиенте, отправка, понятные ошибки.
   Сервер проверяет всё ещё раз — клиентская проверка только для удобства. */
(function () {
"use strict";
const EMAIL_RE = /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]{2,}$/;
const form = document.querySelector("form[data-auth]");
const y = document.getElementById("year"); if (y) y.textContent = new Date().getFullYear();

// Визит на лендинг — для воронки «визит → тест → заявка» (без персональных данных).
(function visit() {
  try {
    let sid = sessionStorage.getItem("bm_sid");
    if (!sid) { sid = Math.random().toString(36).slice(2, 12); sessionStorage.setItem("bm_sid", sid); }
    if (sessionStorage.getItem("bm_ev_visit")) return;
    sessionStorage.setItem("bm_ev_visit", "1");
    fetch("/api/event", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ type: "visit", sid }), keepalive: true }).catch(() => {});
  } catch (e) { /* статистика не важнее входа */ }
})();

document.querySelectorAll("[data-pw]").forEach(b => b.addEventListener("click", () => {
  const inp = b.parentElement.querySelector("input"), show = inp.type === "password";
  inp.type = show ? "text" : "password";
  b.textContent = show ? "Скрыть" : "Показать";
  b.setAttribute("aria-label", show ? "Скрыть пароль" : "Показать пароль");
}));

if (!form) return;
const mode = form.dataset.auth; // register | login
const btn = form.querySelector("button[type=submit]"), btnText = btn.textContent;

function setErr(name, msg) {
  const box = form.querySelector(`[data-err="${name}"]`); if (box) box.textContent = msg || "";
  const inp = form.querySelector(`[name="${name}"]`);
  if (inp) { inp.setAttribute("aria-invalid", msg ? "true" : "false"); if (box) inp.setAttribute("aria-describedby", box.id || (box.id = "err-" + name)); }
}
function clearErrs() { form.querySelectorAll("[data-err]").forEach(b => setErr(b.dataset.err, "")); }

function validate(d) {
  const e = {};
  if (mode === "register" && d.name.trim().length < 2) e.name = "Введите имя — минимум 2 символа";
  if (!EMAIL_RE.test(d.email.trim())) e.email = "Введите корректный email, например aruzhan@mail.kz";
  if (mode === "register") {
    if (d.password.length < 8) e.password = "Пароль должен быть не короче 8 символов";
    else if (d.password.length > 128) e.password = "Пароль слишком длинный — максимум 128 символов";
    if (!d.consent) e.consent = "Нужно согласие с политикой конфиденциальности";
  } else if (!d.password) e.password = "Введите пароль";
  return e;
}

form.addEventListener("input", e => { if (e.target.name) setErr(e.target.name, ""); setErr("form", ""); });

form.addEventListener("submit", async ev => {
  ev.preventDefault();
  clearErrs();
  const el = n => form.elements.namedItem(n); // form.name — это имя самой формы, поэтому через elements
  const d = {
    name: el("name") ? el("name").value : "",
    email: el("email").value,
    password: el("password").value,
    consent: el("consent") ? el("consent").checked : false
  };
  const errs = validate(d);
  if (Object.keys(errs).length) {
    Object.entries(errs).forEach(([k, v]) => setErr(k, v));
    const first = form.querySelector(`[name="${Object.keys(errs)[0]}"]`); if (first) first.focus();
    return;
  }
  const body = mode === "register"
    ? { name: d.name.trim(), email: d.email.trim(), password: d.password, consent: d.consent }
    : { email: d.email.trim(), password: d.password };

  btn.disabled = true; btn.textContent = mode === "register" ? "Создаём аккаунт…" : "Входим…";
  let r, data = {};
  try {
    r = await fetch("/api/auth/" + mode, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    data = await r.json().catch(() => ({}));
  } catch (e) {
    setErr("form", "Нет связи с сервером. Проверь интернет и попробуй ещё раз.");
    btn.disabled = false; btn.textContent = btnText; return;
  }
  if (r.ok && data.redirect) {
    // Старые ссылки вида /#/p/... ведут на ту же страницу внутри приложения.
    const keep = data.redirect === "/app" && /^#\/[\w\-/?=&%.]*$/.test(location.hash) ? location.hash : "";
    location.replace(data.redirect + keep);
    return;
  }
  if (data.fields) Object.entries(data.fields).forEach(([k, v]) => setErr(k, v));
  if (!data.fields || !form.querySelector(`[name="${Object.keys(data.fields)[0]}"]`)) {
    setErr("form", data.error || (r.status >= 500 ? "Сервер временно недоступен. Попробуй позже." : "Не получилось. Попробуй ещё раз."));
  }
  btn.disabled = false; btn.textContent = btnText;
});

// /#register — сразу к форме
if (location.hash === "#register") { const n = form.querySelector("input"); if (n) setTimeout(() => n.focus(), 50); }
})();
