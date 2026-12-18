// Проверка текстов сайта (site/js/content) и лендингов (landing/public/js/text): kk.js и en.js должны совпадать по структуре с ru.js.
// node scripts/check-content.mjs
import fs from "node:fs";
import vm from "node:vm";
const run = p => { const c = { window: {} }; vm.createContext(c); vm.runInContext(fs.readFileSync(new URL(p, import.meta.url), "utf8"), c); return c.window; };
const load = l => ({ SITE: run(`../site/js/content/${l}.js`).SITE, LAND: run(`../landing/public/js/text/${l}.js`).LAND[l] });
const ru = load("ru"); let bad = 0;
const KEEP = new Set(["id", "icon", "shot", "kind", "date", "link", "tg"]);
function cmp(a, b, p, lang) {
  const fail = m => { bad++; console.log(`  ✗ ${lang} ${p}: ${m}`); };
  if (typeof a !== typeof b || Array.isArray(a) !== Array.isArray(b)) return fail("другой тип");
  if (a && typeof a === "object") {
    const ka = Object.keys(a).join(), kb = Object.keys(b).join();
    if (ka !== kb) fail(`ключи/длина [${ka}] → [${kb}]`);
    for (const k of Object.keys(a)) if (k in b) cmp(a[k], b[k], p + "." + k, lang);
    return;
  }
  if (!String(b).trim()) return fail("пусто");
  if (KEEP.has(p.split(".").pop()) && a !== b) fail(`нельзя менять: ${a} → ${b}`);
  const ph = s => (String(s).match(/\{\w+\}/g) || []).sort().join();
  if (ph(a) !== ph(b)) fail("подстановки не совпадают");
  if (lang === "en" && /[а-яё]/i.test(b)) fail("кириллица: " + b);
}
for (const l of ["kk", "en"]) cmp(ru, load(l), "тексты", l);
console.log(bad ? `Ошибок: ${bad}` : "OK: kk и en совпадают со структурой ru");
process.exit(bad ? 1 : 0);
