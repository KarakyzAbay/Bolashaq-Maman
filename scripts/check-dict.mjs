// Проверка словаря интерфейса site/js/i18n/<lang>.js против списка ключей.
// node scripts/check-dict.mjs <kk|en> <keys.json>
// Проверяет: все ключи есть, значения — непустые строки, подстановки {…} и HTML-теги совпадают с ключом,
// для en — нет кириллицы, для kk — нет непереведённых русских фраз (значение ≠ ключ, кроме допустимых).
import fs from "node:fs";
import vm from "node:vm";
const [lang, keysFile] = process.argv.slice(2);
const keys = JSON.parse(fs.readFileSync(keysFile, "utf8"));
const ctx = { window: {} }; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(`site/js/i18n/${lang}.js`, "utf8"), ctx);
const D = ctx.window.I18N_DICT || {};
const ph = s => (s.match(/\{[\w/]+\}/g) || []).sort().join(" ");
const tags = s => (s.match(/<\/?[a-z]+(?:\s[^>]*)?>/gi) || []).map(x => x.replace(/>$/, "")).sort().join(" ");
const errs = [];
for (const k of keys) {
  if (!(k in D)) { errs.push("нет ключа: " + k.slice(0, 80)); continue; }
  const v = D[k];
  if (typeof v !== "string" || !v.trim()) { errs.push("пустой перевод: " + k.slice(0, 80)); continue; }
  if (ph(k) !== ph(v)) errs.push(`подстановки не совпадают: ${k.slice(0, 60)} → ${v.slice(0, 60)}`);
  if (tags(k) !== tags(v)) errs.push(`HTML-теги не совпадают: ${k.slice(0, 60)} → ${v.slice(0, 60)}`);
  if (lang === "en" && /[а-яё]/i.test(v.replace(/Қазақша|русский/g, ""))) errs.push("кириллица в en: " + v.slice(0, 80));
}
const same = keys.filter(k => D[k] === k && /[а-яё]/i.test(k) && k.length > 12);
console.log(`${lang}: ключей ${keys.length}, в словаре ${Object.keys(D).length}, ошибок ${errs.length}, совпадает с русским (длинные) ${same.length}`);
errs.slice(0, 40).forEach(e => console.log("  ✗ " + e));
same.slice(0, 20).forEach(e => console.log("  ? " + e.slice(0, 80)));
process.exit(errs.length || same.length ? 1 : 0);
