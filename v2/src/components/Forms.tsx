import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { FORMS, PHONES, type FormId } from "../data";
import { SectionHead } from "./ui";

const BUDGET = 8000;
// 4-значні числа без пробілу (7500), як у конспекті; від 10 000 — з нерозривним пробілом
const fmt = (n: number) => (Math.abs(n) >= 10000 ? n.toLocaleString("uk-UA").replace(/[\u202f\u00a0 ]/g, "\u00a0") : String(n));
const minus = (n: number) => (n < 0 ? `−${fmt(-n)}` : fmt(n));

/* Одна й та сама модель «Смартфони А, Б, В» у чотирьох формах подання */
export function Forms({ bare }: { bare?: boolean }) {
  const [form, setForm] = useState<FormId>("table");
  const cur = FORMS.find((f) => f.id === form)!;

  return (
    <div>
      {!bare && (
        <SectionHead title="Форми подання й інструменти">
          Одну модель можна подати по-різному. Обери форму — і подивись, як виглядає та сама модель трьох смартфонів.
        </SectionHead>
      )}

      <div className="grid gap-5 min-[900px]:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <div role="tablist" aria-label="Форма подання" className="flex flex-col gap-2">
          {FORMS.map((f) => {
            const on = f.id === form;
            return (
              <button
                key={f.id}
                role="tab"
                id={`tab-${f.id}`}
                aria-selected={on}
                aria-controls="form-panel"
                onClick={() => setForm(f.id)}
                className="relative rounded-2xl p-3.5 text-left"
              >
                {on && (
                  <motion.span
                    layoutId="form-on"
                    className="absolute inset-0 rounded-2xl border-2 border-pen bg-pen-soft"
                    transition={{ type: "spring", stiffness: 420, damping: 38 }}
                  />
                )}
                {!on && <span className="absolute inset-0 rounded-2xl border-2 border-line bg-card" />}
                <span className="relative block">
                  <span className="text-[18px] font-bold">{f.name}</span>
                  <span className="text-[16px] text-ink-2"> ({f.sub})</span>
                  <span className="mt-1 grid gap-x-3 gap-y-0.5 text-[16px] sm:grid-cols-[auto_minmax(0,1fr)]">
                    <span className="font-hand text-[21px] font-bold leading-6 text-pen">коли зручна</span>
                    <span>{f.when}</span>
                    <span className="font-hand text-[21px] font-bold leading-6 text-pen">чим створити</span>
                    <span>{f.tools}</span>
                  </span>
                </span>
              </button>
            );
          })}
          <p className="m-0 px-1 text-[16px] text-ink-2">
            <strong className="text-ink">Змішана</strong> форма поєднує кілька: наприклад, схема з підписами + короткий опис.
          </p>
        </div>

        <div
          id="form-panel"
          role="tabpanel"
          aria-labelledby={`tab-${form}`}
          className="paper relative flex min-h-[340px] flex-col rounded-[22px] border-2 border-ink p-4 shadow-[6px_6px_0_var(--grid)] sm:p-5"
        >
          <p className="m-0 text-[15px] font-semibold text-ink-2">Модель «Смартфони для навчання» — форма: {cur.name.toLowerCase()}</p>
          <div className="relative mt-3 flex-1">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={form}
                initial={{ opacity: 0, y: 10, filter: "blur(3px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: -8, filter: "blur(3px)" }}
                transition={{ duration: 0.22 }}
              >
                {form === "word" && <WordForm />}
                {form === "table" && <TableForm />}
                {form === "graph" && <GraphForm />}
                {form === "math" && <MathForm />}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}

function Note({ children }: { children: string }) {
  return <p className="m-0 mt-4 font-hand text-[24px] font-bold leading-tight text-pen">{children}</p>;
}

function WordForm() {
  return (
    <div className="rounded-xl bg-card p-4 text-[17px] shadow-[var(--shadow)]">
      <p className="m-0">
        Смартфон А коштує 7500 грн, має 128 ГБ пам'яті, батарею на 5000 мА·год і камеру 50 Мп. Смартфон Б коштує 9200 грн, має 256 ГБ пам'яті,
        батарею на 4500 мА·год і камеру 108 Мп. Смартфон В коштує 6800 грн, має 64 ГБ пам'яті, батарею на 5000 мА·год і камеру 13 Мп.
      </p>
      <Note>Усе є, але порівнювати незручно — доводиться перечитувати.</Note>
    </div>
  );
}

function TableForm() {
  const rows: [string, (p: (typeof PHONES)[number]) => number][] = [
    ["Ціна, грн", (p) => p.price],
    ["Пам'ять, ГБ", (p) => p.mem],
    ["Батарея, мА·год", (p) => p.battery],
    ["Камера, Мп", (p) => p.camera],
  ];
  return (
    <div>
      <div className="overflow-x-auto rounded-xl border-2 border-ink bg-card">
        <table className="w-full border-collapse text-[16px]">
          <thead>
            <tr className="bg-pen-soft">
              <th className="border-b-2 border-ink px-3 py-2 text-left font-bold">Властивість</th>
              {PHONES.map((p) => (
                <th key={p.id} className="border-b-2 border-l border-ink px-3 py-2 text-right font-bold whitespace-nowrap">
                  {p.name.replace("Смартфон ", "")}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(([name, get]) => (
              <tr key={name} className="border-t border-line">
                <td className="px-3 py-2 font-semibold">{name}</td>
                {PHONES.map((p) => (
                  <td key={p.id} className="border-l border-line px-3 py-2 text-right tabular-nums">
                    {fmt(get(p))}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Note>Однакові властивості стоять в одному рядку — порівнювати легко.</Note>
    </div>
  );
}

function GraphForm() {
  const max = 10000;
  return (
    <div className="rounded-xl bg-card p-4 shadow-[var(--shadow)]">
      <p className="m-0 mb-3 text-[15px] font-semibold text-ink-2">Ціна, грн</p>
      <div className="relative space-y-3 text-[15px]">
        <div className="pointer-events-none absolute inset-y-[-8px] z-10 border-l-[3px] border-dashed border-bad" style={{ left: `calc(6.6em + (100% - 6.6em - 4.6em) * ${BUDGET / max})` }}>
          <span className="absolute -top-7 -translate-x-1/2 whitespace-nowrap font-hand text-[21px] font-bold text-bad">бюджет 8000</span>
        </div>
        {PHONES.map((p, i) => (
          <div key={p.id} className="grid grid-cols-[6.6em_minmax(0,1fr)_4.6em] items-center gap-0">
            <span className="font-semibold">{p.name}</span>
            <div className="h-7 rounded-r-lg bg-grid">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${(p.price / max) * 100}%` }}
                transition={{ duration: 0.6, delay: i * 0.08, ease: "easeOut" }}
                className={`h-full rounded-r-lg ${p.price > BUDGET ? "bg-bad" : "bg-pen"}`}
              />
            </div>
            <span className="pl-2 text-right tabular-nums whitespace-nowrap">{fmt(p.price)}</span>
          </div>
        ))}
      </div>
      <Note>Одразу видно, хто дорожчий за бюджет.</Note>
    </div>
  );
}

function MathForm() {
  return (
    <div className="rounded-xl bg-card p-4 shadow-[var(--shadow)]">
      <p className="m-0 text-[20px] font-bold">
        Залишок = 8000 − ціна
      </p>
      <ul className="m-0 mt-3 list-none space-y-2 p-0 text-[17px] tabular-nums">
        {PHONES.map((p) => {
          const r = BUDGET - p.price;
          return (
            <li key={p.id} className="flex flex-wrap items-baseline gap-x-2">
              <span className="w-[2.2em] font-semibold">{p.name.replace("Смартфон ", "")}:</span>
              <span className="whitespace-nowrap">
                8000 − {fmt(p.price)} = <strong className={r < 0 ? "text-bad" : "text-ok"}>{minus(r)} грн</strong>
              </span>
              {r < 0 && <span className="font-hand text-[21px] font-bold text-bad">не вистачає</span>}
            </li>
          );
        })}
      </ul>
      <Note>Формула дає точну відповідь: на Б грошей не вистачить.</Note>
    </div>
  );
}
