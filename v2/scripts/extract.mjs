// Витягує з файлів сайту лише те, що потрібно сторінкам v2, у src/generated/repo.json.
// Запускається сам перед кожною збіркою (npm run build). Уроки v2 — у списку IDS.
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const ROOT = path.resolve(import.meta.dirname, "../..");
const IDS = ["7-12", "7-13", "7-14", "7-15"];
const read = (p) => fs.readFileSync(path.join(ROOT, p), "utf8");
function run(file, extra = {}) {
  const ctx = { window: {}, ...extra };
  vm.runInNewContext(read(file), ctx, { filename: file });
  return ctx.window;
}

const lessons = run("lessons.js").LESSONS.filter((l) => IDS.includes(l.id)).map(({ id, n, book, title, defs, brief, key }) => ({ id, n, book, title, defs, brief, key }));
const { PRACTICE_PREP: PREP, PRACTICE_HELP: HELP } = run("practice/index.js");
const asText = (x) => (typeof x === "string" ? x : x && x.t ? x.t : "");
const asStep = (s) => (typeof s === "string" ? { t: s } : { t: s.t, how: s.how, hint: Array.isArray(s.hint) ? s.hint.join(" ") : s.hint });
const practices = [];
const tests = [];
const qr = {};
for (const id of IDS) {
  run(`practice/${id}.js`, { PRACTICE: { add: (p) => practices.push(p) } });
  const [g, n] = id.split("-");
  run(`tests/${g}-l${Number(n)}.js`, { TESTS: { add: (t) => tests.push(t) } });
  qr[id] = read(`qr/${id}.svg`);
}
const flat = practices.map((p) => {
  const pc = p.modes.pc || {}, ph = p.modes.phone || {};
  return {
    id: p.id, title: p.title, goal: p.goal, criteria: p.criteria || [],
    pc: {
      note: pc.note || "",
      prep: (pc.prep || []).map((k) => (typeof k === "string" && PREP[k] ? asText(PREP[k]) : asText(k))).filter(Boolean),
      steps: (pc.steps || []).map(asStep),
      trouble: (pc.trouble || []).map((k) => (typeof k === "string" && HELP[k] ? [HELP[k].q, [].concat(HELP[k].a).join(" ")] : Array.isArray(k) ? [k[0], k[1]] : null)).filter(Boolean),
    },
    phone: { note: ph.note || "", steps: (ph.steps || []).map(asStep) },
  };
});
fs.mkdirSync(path.join(import.meta.dirname, "../src/generated"), { recursive: true });
fs.writeFileSync(path.join(import.meta.dirname, "../src/generated/repo.json"), JSON.stringify({ lessons, practices: flat, tests, qr }));
console.log(`repo.json: ${lessons.length} уроки, ${flat.length} практичні, ${tests.length} тренажери, ${Object.keys(qr).length} QR`);
