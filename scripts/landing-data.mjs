// Собирает landing/public/js/prof.js — профессии для интерактива на лендингах — из данных продукта.
// Запускать после правок site/js/data: node scripts/landing-data.mjs
import fs from "node:fs";
import vm from "node:vm";
const IDS = ["ux-ui-designer", "architect", "journalist", "general-practitioner", "psychologist", "primary-teacher", "frontend-developer", "robotics-engineer", "data-analyst", "financial-analyst", "lawyer", "marketer", "entrepreneur", "project-manager", "biotechnologist", "veterinarian"];
const root = new URL("../site/js/data/", import.meta.url), out = {};
for (const l of ["ru", "kk", "en"]) {
  const c = { window: {} }; vm.createContext(c);
  for (let i = 1; i <= 4; i++) vm.runInContext(fs.readFileSync(new URL((l === "ru" ? "" : l + "/") + `prof-${i}.js`, root), "utf8"), c);
  out[l] = {};
  for (const id of IDS) {
    const p = c.window.PROF.find(x => x.id === id); if (!p) throw new Error(`${l}: нет профессии ${id}`);
    out[l][id] = { name: p.name, emoji: p.emoji, tagline: p.tagline, day: p.day, salary: p.salary, ent: p.ent, years: p.years, pro: p.pros[0], con: p.cons[0] };
  }
}
fs.writeFileSync(new URL("../landing/public/js/prof.js", import.meta.url), "/* Создан командой node scripts/landing-data.mjs — руками не править. */\nwindow.LAND_PROF = " + JSON.stringify(out, null, 1) + ";\n");
console.log("landing/public/js/prof.js:", IDS.length, "профессий × 3 языка");
