/* Формат уроку v2. Визначення «на 9», практична, тренажер і QR підтягуються з файлів сайту (lib/repo.ts);
   тут — лише те, чого на сайті ще не було: пояснення для вчителя, склад конспекту, самоперевірки. */

export type Def = { term: string; text: string; star?: boolean };

export type TeachBlock = {
  from: number;
  to: number;
  title: string;
  say: string[];
  hands?: string;
  ask?: { q: string; a: string };
  write?: string[]; // терміни визначень, які потім перепишуть
};

export type Scheme =
  | { type: "chain"; boxes: string[]; loop?: string; caption: string }
  | { type: "tree"; root: string; kids: { t: string; sub?: string }[]; caption: string };

export type Entry =
  | { kind: "def"; term: string } // з DEFS уроку (базові — з lessons.js, ⭐ — з star)
  | { kind: "scheme"; s: Scheme }
  | { kind: "example"; title: string; lines: string[] }
  | { kind: "table"; title: string; rows: [string, string][] }
  | { kind: "demo"; what: string; title: string };

export type Quick = { q: string; opts: string[]; ok: number };

export type Check =
  | { kind: "sort"; title: string; groups: [string, string]; items: { t: string; g: 0 | 1 | 2; why?: string }[] } // 2 — обидві відповіді правильні
  | { kind: "tf"; title: string; items: { q: string; a: boolean; x: string }[] }
  | { kind: "order"; title: string; items: string[] };

export type CalcModel = {
  id: string;
  label: string;
  formula: string;
  res: { k: string; name: string; unit: string };
  ins: { k: string; name: string; unit: string; min: number; max: number; step: number; v: number }[];
  calc: (x: Record<string, number>) => number;
  show: (x: Record<string, number>) => string;
  sense: (r: number, x: Record<string, number>) => string;
};

/* Інтерактив у конспекті, описаний даними уроку */
export type DemoSpec =
  | { type: "sorter"; groups: string[]; items: { t: string; g: number; x: string }[] }
  | { type: "check"; check: Check }
  | { type: "calc"; models: CalcModel[] }
  | { type: "keys"; items: { k: string; what: string }[] }
  | { type: "grid" }
  | { type: "formula" };

export type V2Lesson = {
  id: string;
  title?: string; // коротша назва для шапки (повна — з lessons.js)
  subtitle?: string;
  star: Def[]; // ⭐ визначення з повного конспекту
  core: string;
  teach: TeachBlock[];
  notes: string[];
  k9: Entry[];
  k12plus: Entry[]; // «на 12» = k9 + це
  quick: Quick[];
  q1: string[];
  q7: string[];
  notebook: { tasks: string[]; criteria: [string, number][]; checks: Check[] };
  practice: string; // id практичної на сайті
  preview?: "doc13" | "map14" | "map15";
  test: string; // тренажер
  board: string[]; // три останні тренажери для таблиці лідерів
  extra?: { href: string; title: string; note: string }[]; // тематичне тощо — на старому рушії
  demos?: Record<string, DemoSpec>; // інтерактив уроку за ключем із Entry.demo.what
  alt?: string; // 5-А: власна нумерація
};
