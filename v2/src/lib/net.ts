/* Зв'язок із Google Таблицею — той самий Apps Script, що й у тренажерів сайту.
   На github.io — справжні дані. В артефакті Claude чи офлайн-копії мережа до Google закрита,
   тому там нічого не надсилаємо, а таблиця лідерів показує зразок (так і підписано). */

import { load, save } from "./util";

export const SHEETS_URL =
  "https://script.google.com/macros/s/AKfycbxftaG3c06yORiGb5FiO9F41gOwTfcZkRsEBadRWKntDQRBcxjgj6Z2EMR6kW1YpgAWFg/exec";
export const CLASSES = ["5-А", "5-Б", "5-В", "6-А", "6-Б", "6-В", "7-А", "7-Б", "7-В", "7-Г"];
export const classesOf = (grade?: number) => (grade ? CLASSES.filter((c) => c.startsWith(`${grade}-`)) : CLASSES);
/* Учень з іншої паралелі на тому самому пристрої — питаємо ще раз */
export const whoFor = (grade?: number) => { const w = getWho(); return w && (!grade || w.cls.startsWith(`${grade}-`)) ? w : null; };

export const LIVE = typeof location !== "undefined" && /github\.io$/.test(location.hostname);

export type Who = { cls: string; name: string };
export const getWho = () => load<Who | null>("qz:who", null);
export const setWho = (w: Who) => save("qz:who", w);

export type ResultRow = {
  ts: string;
  testId: string;
  test: string;
  kind: string;
  cls: string;
  name: string;
  attempt: number;
  score: number;
  total: number;
  grade12: number;
  violations: number;
  durationSec: number;
  note: string;
  wrong: string;
  details?: string; // JSON [[№ слота, питання, відповідь учня, правильна, 1/0], …]
};

/* Черга, як у engine.js: якщо інтернет зник — надішлеться наступного разу */
export async function sendResult(row: ResultRow) {
  if (!LIVE) return false;
  const box = load<ResultRow[]>("qz:outbox", []);
  box.push(row);
  save("qz:outbox", box);
  return flush();
}
export async function flush() {
  let box = load<ResultRow[]>("qz:outbox", []);
  while (box.length) {
    try {
      await fetch(SHEETS_URL, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(box[0]) });
      box.shift();
      save("qz:outbox", box);
    } catch {
      return false;
    }
  }
  return true;
}

export type BoardRow = { name: string; score: number; total: number; min: number; bonus?: boolean };

/* Лідери за тестом і класом (Code.gs → board_): лише перша спроба кожного учня */
export async function fetchBoard(test: string, cls: string): Promise<BoardRow[] | null> {
  if (!LIVE) return null;
  try {
    const r = await fetch(SHEETS_URL, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ action: "board", test, cls }) });
    const j = await r.json();
    return j && j.ok ? (j.rows as BoardRow[]) : null;
  } catch {
    return null;
  }
}

/* «Софія Коваленко» → «Софія К.» (у таблиці лідерів повних прізвищ не показуємо) */
export function short(name: string) {
  const w = name.trim().split(/\s+/);
  if (w.length < 2) return w[0] || "";
  // у журналі пишуть «Прізвище Ім'я», тож ім'я — друге слово
  return `${w[1]} ${w[0].charAt(0)}.`;
}

export const grade12 = (score: number, total: number) => Math.max(1, Math.round((score / total) * 12));

/* Лідери швидше: запит стартує ще на початку тренажера (prefetch), відповідь кешується в пам'яті
   й у localStorage — наступного разу таблиця з'являється одразу, а свіжі дані доїжджають слідом. */
const boardMem = new Map<string, Promise<BoardRow[] | null>>();
const bkey = (test: string, cls: string) => `v2:board:${test}:${cls}`;
export function boardCached(test: string, cls: string, fresh = false) {
  const k = bkey(test, cls);
  if (!fresh && boardMem.has(k)) return boardMem.get(k)!;
  const p = fetchBoard(test, cls).then((r) => {
    if (r) save(k, r);
    return r;
  });
  boardMem.set(k, p);
  return p;
}
export const boardStored = (test: string, cls: string) => load<BoardRow[] | null>(bkey(test, cls), null);
export const prefetchBoards = (tests: string[], cls: string) => {
  if (LIVE) tests.forEach((t) => boardCached(t, cls, true));
};
