import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { DEFS, PHONES } from "../data";
import { Arrow, DefBox, SectionHead } from "./ui";

type Phone = (typeof PHONES)[number];
type Req = {
  id: "price" | "mem" | "battery";
  vague: string;
  name: string;
  op: "≤" | "≥";
  unit: string;
  options: number[];
  get: (p: Phone) => number;
};

const REQS: Req[] = [
  { id: "price", vague: "не дуже дорогий", name: "ціна", op: "≤", unit: "грн", options: [7000, 8000, 9000, 10000], get: (p) => p.price },
  { id: "mem", vague: "з великою пам'яттю", name: "пам'ять", op: "≥", unit: "ГБ", options: [64, 128, 256], get: (p) => p.mem },
  { id: "battery", vague: "батарея тримає довго", name: "батарея", op: "≥", unit: "мА·год", options: [4500, 5000, 5500], get: (p) => p.battery },
];

// 4-значні числа без пробілу (7500), як у конспекті; від 10 000 — з нерозривним пробілом
const fmt = (n: number) => (Math.abs(n) >= 10000 ? n.toLocaleString("uk-UA").replace(/[\u202f\u00a0 ]/g, "\u00a0") : String(n));

export function Star() {
  return (
    <div>
      <SectionHead title="Для 12 балів" star>
        Ці визначення є в повному конспекті. Хто їх знає, може отримати найвищий бал.
      </SectionHead>
      <div className="grid items-start gap-6 min-[900px]:grid-cols-2">
        <div className="space-y-6">
          <DefBox d={DEFS.adequacy} />
          <p className="m-0 text-[16px] text-ink-2">
            Згадай етап перевірки вище: новенький дійшов за схемою до ліцею лише після того, як на ній з'явився перехід. Схема без переходу була неадекватною.
          </p>
        </div>
        <DefBox d={DEFS.formal} />
      </div>
      <Formalizer />
    </div>
  );
}

/* Формалізація: «не дуже дорогий» → «ціна ≤ 8000 грн», і модель одразу може перевірити смартфони */
export function Formalizer() {
  const [val, setVal] = useState<Record<Req["id"], number | null>>({ price: 8000, mem: null, battery: null });

  const check = (r: Req, p: Phone): boolean | null => {
    const v = val[r.id];
    if (v == null) return null;
    return r.op === "≤" ? r.get(p) <= v : r.get(p) >= v;
  };
  const verdict = (p: Phone) => {
    const res = REQS.map((r) => check(r, p));
    if (res.some((x) => x === false)) return "no" as const;
    if (res.some((x) => x === null)) return "unknown" as const;
    return "yes" as const;
  };

  return (
    <div className="paper mt-8 rounded-[22px] border-2 border-ink p-4 shadow-[6px_6px_0_var(--grid)] sm:p-5">
      <h3 className="m-0 text-[22px] font-bold leading-tight">Формалізуй вимоги до смартфона</h3>
      <p className="m-0 mt-1 text-[16px] text-ink-2">
        «Звичайними словами» смартфон перевірити неможливо. Обери для кожної вимоги точне число — і модель сама скаже, хто підходить.
      </p>

      <div className="mt-4 grid gap-6 min-[900px]:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
        <ul className="m-0 list-none space-y-3 p-0">
          {REQS.map((r) => {
            const v = val[r.id];
            return (
              <li key={r.id} className="rounded-2xl border-2 border-line bg-card p-3">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span className="font-hand text-[24px] font-bold leading-none text-ink-2">«{r.vague}»</span>
                  <Arrow className="h-6 w-6 text-pen" />
                  <span className="text-[18px] font-bold whitespace-nowrap">
                    {r.name} {r.op}{" "}
                    <span className={v == null ? "text-bad" : "text-pen"}>{v == null ? "?" : fmt(v)}</span> {r.unit}
                  </span>
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5" role="radiogroup" aria-label={`Поріг: ${r.name}`}>
                  {r.options.map((o) => {
                    const on = v === o;
                    return (
                      <button
                        key={o}
                        role="radio"
                        aria-checked={on}
                        onClick={() => setVal((m) => ({ ...m, [r.id]: on ? null : o }))}
                        className={`min-h-10 rounded-full border-2 px-3 text-[15px] font-semibold tabular-nums transition-colors ${
                          on ? "border-pen bg-pen text-paper" : "border-line text-ink hover:border-pen"
                        }`}
                      >
                        {fmt(o)}
                      </button>
                    );
                  })}
                </div>
              </li>
            );
          })}
        </ul>

        <div className="grid content-start gap-3">
          {PHONES.map((p) => {
            const vd = verdict(p);
            return (
              <div key={p.id} className="relative rounded-2xl border-2 border-ink bg-card p-3">
                <div className="flex items-center gap-2">
                  <span className="text-[17px] font-bold">{p.name}</span>
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.span
                      key={vd}
                      initial={{ scale: 1.6, opacity: 0, rotate: -8 }}
                      animate={{ scale: 1, opacity: 1, rotate: -4 }}
                      exit={{ opacity: 0 }}
                      transition={{ type: "spring", stiffness: 500, damping: 22 }}
                      className={`ml-auto rounded-lg border-2 px-2 py-0.5 font-hand text-[21px] font-bold leading-none ${
                        vd === "yes" ? "border-ok text-ok" : vd === "no" ? "border-bad text-bad" : "border-line text-ink-2"
                      }`}
                    >
                      {vd === "yes" ? "підходить" : vd === "no" ? "не підходить" : "ще не ясно"}
                    </motion.span>
                  </AnimatePresence>
                </div>
                <ul className="m-0 mt-2 flex list-none flex-wrap gap-1.5 p-0">
                  {REQS.map((r) => {
                    const c = check(r, p);
                    return (
                      <li
                        key={r.id}
                        className={`rounded-lg px-2 py-0.5 text-[15px] tabular-nums whitespace-nowrap ${
                          c === true ? "bg-ok-soft text-ok" : c === false ? "bg-bad-soft text-bad" : "bg-def text-ink-2"
                        }`}
                      >
                        {fmt(r.get(p))} {r.unit} {c === true ? "✓" : c === false ? "✗" : "?"}
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
