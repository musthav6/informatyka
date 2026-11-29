import { flatPractice, getQr, getTest, REPO_LESSONS, type FlatPractice } from "../lib/repo";
import { L512 } from "./5-12";
import { L513 } from "./5-13";
import { L514 } from "./5-14";
import { L515 } from "./5-15";
import { L612 } from "./6-12";
import { L613 } from "./6-13";
import { L614 } from "./6-14";
import { L615 } from "./6-15";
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
    alt: r.alt || v.alt,
    fullTitle: r.title,
    head: v.title ?? r.title,
    defs: [...r.defs.map(([term, text]) => ({ term, text })), ...v.star],
    key: r.key,
    qr: getQr(v.id),
    prac,
    trainer: getTest(v.test),
  };
}

export const LESSONS: Lesson[] = [L512, L513, L514, L515, L612, L613, L614, L615, L712, L713, L714, L715].map(build);
export const findDef = (l: Lesson, term: string): Def => {
  // ⭐ має пріоритет: якщо термін є і в базових, і в ⭐ (як «Істотні властивості» в уроці 12) — беремо ⭐
  const d = l.star.find((x) => x.term === term) || l.defs.find((x) => x.term === term);
  if (!d) throw new Error(`Немає визначення «${term}» в уроці ${l.id}`);
  return d;
};
export function currentLesson(): Lesson | null {
  const id = new URLSearchParams(location.search).get("l");
  return LESSONS.find((l) => l.id === id) || null;
}
