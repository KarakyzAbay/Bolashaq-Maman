// Проверка перевода файла данных: структура, id, числа, ссылки и эмодзи должны совпадать с русским оригиналом.
// Запуск: node scripts/check-i18n.mjs <lang> <file>     например: node scripts/check-i18n.mjs en prof-1
//         node scripts/check-i18n.mjs <lang>             — все файлы, для которых есть перевод
import fs from "node:fs";
import vm from "node:vm";
import path from "node:path";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1")), "..", "site", "js", "data");
const FILES = ["tests", "prof-1", "prof-2", "prof-3", "prof-4", "universities", "abroad", "opportunities"];
// Поля, которые НЕ переводятся (значения должны совпасть с оригиналом).
const KEEP = new Set(["id", "cat", "riasec", "emoji", "unis", "iso", "flag", "link", "site", "img", "k", "rev", "cats", "founded", "dorm", "demand", "years", "salary", "max"]);
const CYR = /[а-яё]/i;          // русские буквы (казахский тоже кириллица — для kk проверяем только наличие ә/ғ/қ/ң/ө/ұ/ү/һ/і хоть где-то)
const KK = /[әғқңөұүһі]/i;

function load(file) {
  const ctx = { window: {} };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(file, "utf8"), ctx, { filename: file });
  return ctx.window;
}

function compare(a, b, p, errs, stats, keep) {
  if (typeof a !== typeof b || Array.isArray(a) !== Array.isArray(b)) { errs.push(`${p}: тип ${Array.isArray(a) ? "array" : typeof a} → ${Array.isArray(b) ? "array" : typeof b}`); return; }
  if (Array.isArray(a)) {
    if (a.length !== b.length) errs.push(`${p}: длина массива ${a.length} → ${b.length}`);
    for (let i = 0; i < Math.min(a.length, b.length); i++) compare(a[i], b[i], `${p}[${i}]`, errs, stats, keep || isTypeTuple(p, i));
    return;
  }
  if (a && typeof a === "object") {
    const ka = Object.keys(a).join(","), kb = Object.keys(b).join(",");
    if (ka !== kb) errs.push(`${p}: ключи [${ka}] → [${kb}]`);
    for (const k of Object.keys(a)) if (k in b) compare(a[k], b[k], `${p}.${k}`, errs, stats, keep || KEEP.has(k));
    return;
  }
  if (typeof a === "string") {
    if (keep) { if (a !== b) errs.push(`${p}: значение нельзя менять: "${a}" → "${b}"`); return; }
    stats.strings++;
    if (/^https?:\/\//.test(a) && a !== b) errs.push(`${p}: ссылка изменена`);
    if (a === b && CYR.test(a)) stats.same.push(p);
    if (stats.lang === "en" && CYR.test(b)) stats.cyr.push(`${p}: "${b.slice(0, 60)}"`);
    if (stats.lang === "kk" && KK.test(b)) stats.kkLetters++;
    return;
  }
  if (a !== b) errs.push(`${p}: ${JSON.stringify(a)} → ${JSON.stringify(b)}`);
}
// В CAREER_TEST варианты ответа — пары [тип RIASEC, текст]: первый элемент не переводится.
const isTypeTuple = (p, i) => /CAREER_TEST\[\d+\]\.o\[\d+\]$/.test(p) && i === 0;
// время в «дне из жизни» ([время, текст]) не переводится
const keepTime = (p) => /\.day\[\d+\]\[0\]$/.test(p);

function check(lang, name) {
  const ru = path.join(ROOT, name + ".js"), tr = path.join(ROOT, lang, name + ".js");
  if (!fs.existsSync(tr)) return null;
  const errs = [], stats = { lang, strings: 0, same: [], cyr: [], kkLetters: 0 };
  let A, B;
  try { A = load(ru); B = load(tr); } catch (e) { return { name, errs: ["не загружается: " + e.message], stats }; }
  for (const k of Object.keys(A)) {
    if (!(k in B)) { errs.push(`window.${k} отсутствует`); continue; }
    compare(A[k], B[k], k, errs, stats, false);
  }
  // время в day должно совпасть
  if (A.PROF) A.PROF.forEach((p, i) => (p.day || []).forEach((d, j) => { const t = B.PROF[i]?.day?.[j]?.[0]; if (t !== d[0]) errs.push(`PROF[${i}].day[${j}][0]: время "${d[0]}" → "${t}"`); }));
  return { name, errs, stats };
}

const [lang, only] = process.argv.slice(2);
if (!["en", "kk"].includes(lang)) { console.error("usage: node scripts/check-i18n.mjs <en|kk> [file]"); process.exit(2); }
let bad = 0;
for (const name of only ? [only] : FILES) {
  const r = check(lang, name);
  if (!r) { if (only) { console.log(`${name}: перевода нет`); bad++; } continue; }
  const { errs, stats } = r;
  // Имена собственные, которые по-казахски пишутся так же (Астана, Алматы, Германия…), — не ошибка.
  // То же для предметов ҰБТ (Математика, Физика…) и названий профессий (Хирург, Психолог…).
  const properNounKk = p => lang === "kk" && (/\.city$/.test(p) || /^ABROAD\[\d+\]\.name$/.test(p) || /\.ent\[\d+\]$/.test(p) || /^PROF\[\d+\]\.name$/.test(p));
  const untranslated = stats.same.filter(p => !keepTime(p) && !properNounKk(p));
  const ok = !errs.length && untranslated.length <= Math.max(2, stats.strings * 0.01) && !stats.cyr.length && (lang !== "kk" || stats.kkLetters > 0);
  if (!ok) bad++;
  console.log(`${ok ? "OK  " : "FAIL"} ${lang}/${name}.js — строк: ${stats.strings}, ошибок структуры: ${errs.length}, не переведено: ${untranslated.length}${lang === "en" ? `, кириллица в en: ${stats.cyr.length}` : ""}`);
  errs.slice(0, 15).forEach(e => console.log("   ✗ " + e));
  untranslated.slice(0, 10).forEach(e => console.log("   ? не переведено: " + e));
  stats.cyr.slice(0, 10).forEach(e => console.log("   ? кириллица: " + e));
}
process.exit(bad ? 1 : 0);
