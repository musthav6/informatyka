import { flatPractice, getQr, getTest, REPO_LESSONS, type FlatPractice } from "../lib/repo";
import { L712 } from "./7-12";
import { L713 } from "./7-13";
import { L714 } from "./7-14";
import { L715 } from "./7-15";
import type { Def, V2Lesson } from "./types";

export type Lesson = V2Lesson & {
  n: number;
  grade: number;
  book: string;
  fullTitle: string;
  head: string; // заголовок у шапці
  defs: Def[];
  key: string[];
  qr: string;
  prac: FlatPractice;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  trainer: any;
};

function build(v: V2Lesson): Lesson {
  const r = REPO_LESSONS.find((l) => l.id === v.id);
  if (!r) throw new Error(`Немає уроку ${v.id} у lessons.js`);
  const prac = flatPractice(v.practice);
  if (!prac) throw new Error(`Немає практичної ${v.practice}`);
  return {
    ...v,
    n: r.n,
    grade: Number(v.id.split("-")[0]),
    book: r.book,
    fullTitle: r.title,
    head: v.title ?? r.title,
    defs: [...r.defs.map(([term, text]) => ({ term, text })), ...v.star],
    key: r.key,
    qr: getQr(v.id),
    prac,
    trainer: getTest(v.test),
  };
}

export const LESSONS: Lesson[] = [L712, L713, L714, L715].map(build);
export const findDef = (l: Lesson, term: string): Def => {
  // ⭐ має пріоритет: якщо термін є і в базових, і в ⭐ (як «Істотні властивості» в уроці 12) — беремо ⭐
  const d = l.star.find((x) => x.term === term) || l.defs.find((x) => x.term === term);
  if (!d) throw new Error(`Немає визначення «${term}» в уроці ${l.id}`);
  return d;
};
export function currentLesson(): Lesson {
  const id = new URLSearchParams(location.search).get("l");
  return LESSONS.find((l) => l.id === id) || LESSONS.find((l) => l.id === "7-13")!;
}
