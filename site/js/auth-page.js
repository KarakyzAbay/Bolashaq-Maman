/* Формы регистрации (/) и входа (/login): проверка на клиенте, отправка, понятные ошибки.
   Сервер проверяет всё ещё раз — клиентская проверка только для удобства. */
(function () {
"use strict";
const tr = window.I18N ? window.I18N.t : (x => x);
const EMAIL_RE = /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]{2,}$/;
const form = document.querySelector("form[data-auth]");
const y = document.getElementById("year"); if (y) y.textContent = new Date().getFullYear();

// Пришёл с лендинга (отдельный сайт): ?from=сегмент&sid=номер визита. Номер тот же, поэтому человек в статистике один.
const SEGS = ["school", "parents", "students"];
(function fromLanding() {
  const u = new URL(location.href), from = u.searchParams.get("from"), sid = u.searchParams.get("sid") || "";
  if (!from) return;
  try {
    if (SEGS.includes(from)) sessionStorage.setItem("bm_from", from);
    if (SEGS.includes(from) && /^[a-z0-9]{6,16}$/.test(sid)) { sessionStorage.setItem("bm_sid", sid); sessionStorage.setItem("bm_ev_visit", "1"); } // визит уже записал лендинг
  } catch (e) { /* без хранилища просто не узнаем источник */ }
  u.searchParams.delete("from"); u.searchParams.delete("sid"); history.replaceState(null, "", u);
})();
const source = () => { try { return sessionStorage.getItem("bm_from"); } catch (e) { return null; } };

// Визит — для воронки «визит → тест → заявка» (без персональных данных).
(function visit() {
  try {
    let sid = sessionStorage.getItem("bm_sid");
    if (!sid) { sid = Math.random().toString(36).slice(2, 12); sessionStorage.setItem("bm_sid", sid); }
    if (sessionStorage.getItem("bm_ev_visit")) return;
    sessionStorage.setItem("bm_ev_visit", "1");
    fetch("/api/event", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ type: "visit", sid, payload: document.body.dataset.page || "login" }), keepalive: true }).catch(() => {});
  } catch (e) { /* статистика не важнее входа */ }
})();

document.querySelectorAll("[data-pw]").forEach(b => b.addEventListener("click", () => {
  const inp = b.parentElement.querySelector("input"), show = inp.type === "password";
  inp.type = show ? "text" : "password";
  b.textContent = show ? tr("Скрыть") : tr("Показать");
  b.setAttribute("aria-label", show ? tr("Скрыть пароль") : tr("Показать пароль"));
}));

if (!form) return;
const mode = form.dataset.auth; // register | login
const btn = form.querySelector("button[type=submit]");
let btnText = "";

function setErr(name, msg) {
  const box = form.querySelector(`[data-err="${name}"]`); if (box) box.textContent = msg || "";
  const inp = form.querySelector(`[name="${name}"]`);
  if (inp) { inp.setAttribute("aria-invalid", msg ? "true" : "false"); if (box) inp.setAttribute("aria-describedby", box.id || (box.id = "err-" + name)); }
}
function clearErrs() { form.querySelectorAll("[data-err]").forEach(b => setErr(b.dataset.err, "")); }

const MSG = {
  name: "Введите имя — минимум 2 символа",
  email: "Введите корректный email, например aruzhan@mail.kz",
  password: "Пароль должен быть не короче 8 символов",
  consent: "Нужно согласие с политикой конфиденциальности",
  taken: "Этот email уже зарегистрирован. Войдите в аккаунт."
};
function validate(d) {
  const e = {};
  if (mode === "register" && d.name.trim().length < 2) e.name = tr(MSG.name);
  if (!EMAIL_RE.test(d.email.trim())) e.email = tr(MSG.email);
  if (mode === "register") {
    if (d.password.length < 8) e.password = tr(MSG.password);
    else if (d.password.length > 128) e.password = tr("Пароль слишком длинный — максимум 128 символов");
    if (!d.consent) e.consent = tr(MSG.consent);
  } else if (!d.password) e.password = tr("Введите пароль");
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
    ? { name: d.name.trim(), email: d.email.trim(), password: d.password, consent: d.consent, src: source() || document.body.dataset.page || "" }
    : { email: d.email.trim(), password: d.password };

  btnText = btn.textContent;
  btn.disabled = true; btn.textContent = mode === "register" ? tr("Создаём аккаунт…") : tr("Входим…");
  let r, data = {};
  try {
    r = await fetch("/api/auth/" + mode, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    data = await r.json().catch(() => ({}));
  } catch (e) {
    setErr("form", tr("Нет связи с сервером. Проверь интернет и попробуй ещё раз."));
    btn.disabled = false; btn.textContent = btnText; return;
  }
  if (r.ok && data.redirect) {
    if (data.user && window.ACCOUNT) window.ACCOUNT.use(data.user.id); // данные прошлого аккаунта в этом браузере не нужны
    // Старые ссылки вида /#/p/... ведут на ту же страницу внутри приложения.
    const keep = data.redirect === "/app" && /^#\/[\w\-/?=&%.]*$/.test(location.hash) ? location.hash : "";
    location.replace(data.redirect + keep);
    return;
  }
  // Ответ сервера переводим по коду и полю (сам сервер пишет по-русски).
  if (data.fields) Object.keys(data.fields).forEach(k => setErr(k, tr(k === "email" && r.status === 409 ? MSG.taken : (MSG[k] || data.fields[k]))));
  if (!data.fields || !form.querySelector(`[name="${Object.keys(data.fields)[0]}"]`)) {
    const byStatus = r.status === 401 ? "Неверный email или пароль"
      : r.status === 429 ? (mode === "register" ? "Слишком много регистраций с этого устройства. Попробуйте через час." : "Слишком много попыток входа. Попробуйте через 15 минут.")
      : r.status >= 500 ? "Сервер временно недоступен. Попробуй позже." : "Не получилось. Попробуй ещё раз.";
    setErr("form", tr(byStatus));
  }
  btn.disabled = false; btn.textContent = btnText;
});

// /#register — сразу к форме
if (location.hash === "#register") { const n = form.querySelector("input"); if (n) setTimeout(() => n.focus(), 50); }
})();
