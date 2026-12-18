// Снимает галерею, демо-видео и PDF презентации с локальной копии сайта на трёх языках.
// 1) npm run dev   2) создать на localhost тестовый аккаунт с пройденными тестами и избранным
// 3) DEMO_EMAIL=… DEMO_PASSWORD=… FFMPEG=путь\ffmpeg.exe node scripts/capture-media.mjs [ru kk en]
// Нужен Node 22+ и Microsoft Edge (или Chrome: переменная BROWSER).
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "site");
const BASE = "http://localhost:8788", W = 1280, H = 800, FPS = 15;
const EXE = process.env.BROWSER || "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";
const langs = process.argv.slice(2).length ? process.argv.slice(2) : ["ru", "kk", "en"];
const CAP = {
  ru: ["Регистрация — меньше минуты", "Тест об интересах: 15 коротких ситуаций", "Результат: твои интересы, характер и подходящие профессии", "100 профессий с поиском и процентом совпадения", "День из жизни специалиста — по часам", "Где учиться: вузы и баллы ЕНТ", "Сравнение профессий в одной таблице", "Личный кабинет: результаты и избранное", "bolashaqmaman.pages.dev"],
  kk: ["Тіркелу — бір минуттан аз", "Қызығушылық тесті: 15 қысқа жағдай", "Нәтиже: қызығушылығың, мінезің және сай мамандықтар", "Іздеуі мен сәйкестік пайызы бар 100 мамандық", "Маманның өмірінен бір күн — сағат бойынша", "Қайда оқу керек: ЖОО және ҰБТ баллдары", "Мамандықтарды бір кестеде салыстыру", "Жеке кабинет: нәтижелер мен таңдаулылар", "bolashaqmaman.pages.dev"],
  en: ["Sign up in less than a minute", "Interest test: 15 short situations", "Your result: interests, character and matching professions", "100 professions with search and match percentage", "A day in a specialist's life, hour by hour", "Where to study: universities and UNT scores", "Compare professions in one table", "Personal account: results and favourites", "bolashaqmaman.pages.dev"]
};
const QUERY = { ru: "врач", kk: "дәрігер", en: "doctor" };
const sleep = ms => new Promise(r => setTimeout(r, ms));

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "bm-media-"));
const br = spawn(EXE, ["--headless=new", "--remote-debugging-port=9333", `--user-data-dir=${tmp}/profile`, "--no-first-run", "--hide-scrollbars", `--window-size=${W},${H}`, "about:blank"], { stdio: "ignore" });
let target;
for (let i = 0; i < 50 && !target; i++) { await sleep(200); try { target = (await (await fetch("http://127.0.0.1:9333/json")).json()).find(t => t.type === "page"); } catch { /* браузер ещё запускается */ } }
if (!target) throw new Error("браузер не запустился");
const ws = new WebSocket(target.webSocketDebuggerUrl); await new Promise(r => ws.addEventListener("open", r));
let id = 0; const wait = new Map();
ws.addEventListener("message", e => { const m = JSON.parse(e.data); if (m.id) { const { ok, no } = wait.get(m.id); wait.delete(m.id); m.error ? no(new Error(m.error.message)) : ok(m.result); } });
const cdp = (method, params = {}) => new Promise((ok, no) => { wait.set(++id, { ok, no }); ws.send(JSON.stringify({ id, method, params })); });
const js = async expression => { const r = await cdp("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
const jpg = async q => Buffer.from((await cdp("Page.captureScreenshot", { format: "jpeg", quality: q })).data, "base64");
const goto = async u => { await cdp("Page.navigate", { url: "about:blank" }); await cdp("Page.navigate", { url: BASE + u }); for (let i = 0; i < 60; i++) { await sleep(150); if (await js("document.readyState === 'complete' && !!document.querySelector('#main > *, .deck-print')").catch(() => false)) break; } await js("document.fonts.ready.then(() => 1)"); await sleep(700); };
const top = (y = 0) => js(`document.documentElement.style.scrollBehavior='auto'; scrollTo(0, ${y}); document.querySelector('#toast')?.classList.remove('show'); 1`);
const tab = k => js(`document.querySelector('[data-act=tab][data-v=${k}]').click(); 1`);

try {
  await cdp("Page.enable"); await cdp("Emulation.setDeviceMetricsOverride", { width: W, height: H, deviceScaleFactor: 1, mobile: false });
  await goto("/legal");
  const st = await js(`fetch('/api/auth/login',{method:'POST',headers:{'Content-Type':'application/json'},body:${JSON.stringify(JSON.stringify({ email: process.env.DEMO_EMAIL, password: process.env.DEMO_PASSWORD }))}}).then(async r=>{const d=await r.json();if(d.user)ACCOUNT.use(d.user.id);return r.status})`); // без ACCOUNT.use приложение сочтёт кеш чужим и сотрёт список сравнения
  if (st !== 200) throw new Error("вход не удался: " + st);

  for (const lang of langs) {
    await js(`localStorage.setItem('bm_lang','${lang}'); localStorage.setItem('bm_cmp', JSON.stringify(['data-analyst','general-practitioner','ux-ui-designer'])); localStorage.removeItem('bm_career_progress'); 1`);
    const dir = path.join(ROOT, "img", "gallery", lang); fs.mkdirSync(dir, { recursive: true });
    const save = async n => fs.writeFileSync(path.join(dir, n + ".jpg"), await jpg(82));
    const frames = []; const fdir = path.join(tmp, lang); fs.mkdirSync(fdir);
    const frame = async sec => { const f = path.join(fdir, frames.length + ".jpg"); fs.writeFileSync(f, await jpg(90)); frames.push([f, sec]); };
    const cap = i => js(`(() => { let c = document.getElementById('cap'); if (!c) { c = document.createElement('div'); c.id = 'cap'; c.style.cssText = 'position:fixed;left:50%;bottom:34px;transform:translateX(-50%);z-index:9999;background:#1c2541;color:#fff;font:700 24px/1.35 Manrope,sans-serif;padding:14px 26px;border-radius:14px;border-bottom:5px solid #ffd04d;white-space:nowrap'; document.body.appendChild(c); } c.textContent = ${JSON.stringify(CAP[lang][i])}; return 1; })()`);
    const scroll = async (to, sec) => { const from = await js("scrollY"), n = Math.round(sec * FPS); for (let k = 1; k <= n; k++) { const t = k / n, e = t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; await js(`scrollTo(0, ${Math.round(from + (to - from) * e)}); 1`); await frame(1 / FPS); } };

    // главная страница сайта: её видит только гость, поэтому снимаем без cookie
    const { cookies } = await cdp("Network.getCookies", { urls: [BASE] }); await cdp("Network.clearBrowserCookies");
    await goto("/"); await top(); await cap(0); await frame(2.6); await scroll(620, 1.6); await frame(1.4);
    await cdp("Network.setCookies", { cookies: cookies.map(({ name, value, path, httpOnly, sameSite, expires }) => ({ name, value, path, httpOnly, sameSite, expires, url: BASE })) });
    // приложение: главная
    await goto("/app#/"); await top(); await save("home");
    // тест
    await goto("/app#/test/career"); await top(); await save("test"); await cap(1); await frame(1.8);
    for (let k = 0; k < 3; k++) { await js(`document.querySelectorAll(".opt")[${(k + 1) % 4}].click(); 1`); await sleep(250); await frame(.9); await js(`document.querySelector("[data-act=next]").click(); 1`); await sleep(400); await frame(.8); }
    await js("localStorage.removeItem('bm_career_progress'); 1");
    // результаты
    await goto("/app#/results"); await top(); await save("results"); await cap(2); await frame(2.4); await scroll(760, 1.8); await frame(1.8);
    // каталог
    await goto("/app#/professions"); await top(); await save("professions"); await cap(3); await frame(1.6);
    for (let k = 1; k <= QUERY[lang].length; k++) { await js(`(() => { const p = document.querySelector('#psearch'); p.value = ${JSON.stringify(QUERY[lang].slice(0, k))}; p.dispatchEvent(new Event('input', { bubbles: true })); return 1; })()`); await sleep(260); await frame(.14); }
    await frame(2);
    // профессия
    await goto("/app#/p/general-practitioner"); await top(); await save("profession");
    await tab("day"); await sleep(400); await top(430); await save("day"); await cap(4); await frame(2.6); await scroll(760, 1.2); await frame(1.2);
    await tab("study"); await sleep(400); await top(430); await js("document.getElementById('cap').remove(); 1"); await save("study"); await cap(5); await frame(3);
    // сравнение
    await goto("/app#/compare"); await top(); await save("compare"); await cap(6); await frame(2.2); await scroll(560, 1.6); await frame(1.6);
    // профиль
    await goto("/app#/profile"); await sleep(600); await top(); await save("profile"); await cap(7); await frame(3);
    // финал
    await goto("/app#/"); await top(); await cap(8); await frame(3);

    // видео
    const list = path.join(fdir, "list.txt");
    fs.writeFileSync(list, frames.map(([f, s]) => `file '${f.replace(/\\/g, "/")}'\nduration ${s.toFixed(4)}`).join("\n") + `\nfile '${frames.at(-1)[0].replace(/\\/g, "/")}'\n`);
    fs.mkdirSync(path.join(ROOT, "media"), { recursive: true });
    await new Promise((ok, no) => { const p = spawn(process.env.FFMPEG, ["-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", list, "-vf", `fps=${FPS},format=yuv420p`, "-c:v", "libx264", "-crf", "24", "-preset", "slow", "-movflags", "+faststart", path.join(ROOT, "media", `demo-${lang}.mp4`)], { stdio: "inherit" }); p.on("exit", c => c ? no(new Error("ffmpeg " + c)) : ok()); });

    // презентация в PDF
    await goto("/deck");
    const pdf = await cdp("Page.printToPDF", { printBackground: true, preferCSSPageSize: true });
    fs.mkdirSync(path.join(ROOT, "files"), { recursive: true });
    fs.writeFileSync(path.join(ROOT, "files", `BolashaqMaman-${lang}.pdf`), Buffer.from(pdf.data, "base64"));
    console.log(lang, "готово: кадров", frames.length, "секунд", Math.round(frames.reduce((a, f) => a + f[1], 0)));
  }
} finally { br.kill(); await sleep(800); try { fs.rmSync(tmp, { recursive: true, force: true }); } catch { /* временная папка системы */ } }
process.exit(0);
