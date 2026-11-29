// Витягує з файлів сайту лише те, що потрібно сторінкам v2, у src/generated/repo.json.
// Запускається сам перед кожною збіркою (npm run build). Уроки v2 — у списку IDS.
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const ROOT = path.resolve(import.meta.dirname, "../..");
const IDS = ["5-12", "5-13", "5-14", "5-15", "6-12", "6-13", "6-14", "6-15", "7-12", "7-13", "7-14", "7-15"];
const read = (p) => fs.readFileSync(path.join(ROOT, p), "utf8");
function run(file, extra = {}) {
  const ctx = { window: {}, ...extra };
  vm.runInNewContext(read(file), ctx, { filename: file });
  return ctx.window;
}

const ALL = run("lessons.js").LESSONS;
const lessons = ALL.filter((l) => IDS.includes(l.id)).map(({ id, n, book, title, defs, brief, key, alt }) => ({ id, n, book, title, defs, brief, key, alt }));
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
/* Перелік усіх уроків для головної: назва, номер, що є на уроці */
const tmeta = {};
for (const f of run("tests/index.js").TEST_FILES) run(`tests/${f}`, { TESTS: { add: (t) => (tmeta[t.id] = { title: t.title, kind: t.kind, sim: !!t.sim, n: (t.questions || t.slots || []).length }) } });
const pmeta = {};
for (const f of run("practice/index.js").PRACTICE_FILES) run(`practice/${f}`, { PRACTICE: { add: (p) => (pmeta[p.id] = { title: p.title }) } });
const catalog = ALL.map((l) => ({
  id: l.id, grade: l.grade, n: l.n, alt: l.alt || "", title: l.title, v2: IDS.includes(l.id),
  acts: (l.acts || []).map((a) => (a.test ? { k: "test", id: a.test, ...(tmeta[a.test] || {}) } : a.practice ? { k: "practice", id: a.practice, ...(pmeta[a.practice] || {}) } : a.tool ? { k: "tool", id: a.tool } : null)).filter(Boolean),
  quest: l.quest || "",
}));
fs.mkdirSync(path.join(import.meta.dirname, "../src/generated"), { recursive: true });
fs.writeFileSync(path.join(import.meta.dirname, "../src/generated/repo.json"), JSON.stringify({ lessons, practices: flat, tests, qr, catalog }));
console.log(`repo.json: ${lessons.length} уроки, ${flat.length} практичні, ${tests.length} тренажери, ${Object.keys(qr).length} QR`);
