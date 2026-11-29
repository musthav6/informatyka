import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { Segmented } from "../components/ui";

type In = { k: string; name: string; unit: string; min: number; max: number; step: number; v: number };
type Model = { id: string; label: string; formula: string; res: { k: string; name: string; unit: string }; ins: In[]; calc: (x: Record<string, number>) => number; show: (x: Record<string, number>) => string; sense: (r: number) => string };

const MODELS: Model[] = [
  {
    id: "buy",
    label: "Покупка",
    formula: "C = p · n",
    res: { k: "C", name: "вартість", unit: "грн" },
    ins: [
      { k: "p", name: "ціна зошита", unit: "грн", min: 5, max: 60, step: 5, v: 25 },
      { k: "n", name: "кількість", unit: "шт.", min: 1, max: 20, step: 1, v: 6 },
    ],
    calc: (x) => x.p * x.n,
    show: (x) => `${x.p} · ${x.n}`,
    sense: (r) => (r > 1000 ? "Дорогувато для зошитів — перевір кількість." : "Має сенс: звичайна шкільна покупка."),
  },
  {
    id: "train",
    label: "Потяг",
    formula: "t = s / v",
    res: { k: "t", name: "час у дорозі", unit: "год" },
    ins: [
      { k: "s", name: "відстань", unit: "км", min: 20, max: 600, step: 10, v: 260 },
      { k: "v", name: "швидкість", unit: "км/год", min: 20, max: 160, step: 2, v: 104 },
    ],
    calc: (x) => x.s / x.v,
    show: (x) => `${x.s} / ${x.v}`,
    sense: (r) => (r > 24 ? "Понад добу в потязі? Перевір дані." : "Має сенс. Але модель не враховує зупинок — це її межі застосування."),
  },
  {
    id: "fence",
    label: "Паркан",
    formula: "P = 2 · (a + b)",
    res: { k: "P", name: "довжина сітки", unit: "м" },
    ins: [
      { k: "a", name: "довжина городу", unit: "м", min: 2, max: 40, step: 1, v: 12 },
      { k: "b", name: "ширина городу", unit: "м", min: 2, max: 40, step: 1, v: 8 },
    ],
    calc: (x) => 2 * (x.a + x.b),
    show: (x) => `2 · (${x.a} + ${x.b})`,
    sense: () => "Має сенс: сітку купують з невеликим запасом.",
  },
];

const fmt = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(2).replace(/0+$/, "").replace(".", ","));

/* Математична модель у дії: міняєш вхідні дані — результат рахується сам (так працює комп'ютерна модель) */
export function Calc() {
  const [id, setId] = useState("train");
  const m = MODELS.find((x) => x.id === id)!;
  const [vals, setVals] = useState<Record<string, Record<string, number>>>(() => Object.fromEntries(MODELS.map((x) => [x.id, Object.fromEntries(x.ins.map((i) => [i.k, i.v]))])));
  const x = vals[id];
  const r = m.calc(x);
  return (
    <div className="paper rounded-[22px] border-2 border-ink p-4 sm:p-5">
      <Segmented id="calc" label="Ситуація" value={id} onChange={setId} options={MODELS.map((x) => ({ value: x.id, label: x.label }))} />
      <div className="mt-4 grid gap-5 min-[760px]:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="space-y-4">
          {m.ins.map((i) => (
            <label key={i.k} className="block rounded-2xl border-2 border-pen/40 bg-card p-3">
              <span className="flex items-baseline justify-between gap-2">
                <span className="text-[15px] font-semibold">
                  <span className="mr-1 rounded-md bg-pen-soft px-1.5 font-bold text-pen">{i.k}</span> {i.name} <span className="text-ink-2">— вхідні дані</span>
                </span>
                <span className="font-hand text-[28px] font-bold whitespace-nowrap text-pen">
                  {x[i.k]} {i.unit}
                </span>
              </span>
              <input
                type="range"
                id={`calc-${m.id}-${i.k}`}
                min={i.min}
                max={i.max}
                step={i.step}
                value={x[i.k]}
                onChange={(e) => setVals((v) => ({ ...v, [id]: { ...v[id], [i.k]: Number(e.target.value) } }))}
                className="mt-2 h-8 w-full accent-[var(--pen)]"
              />
            </label>
          ))}
        </div>
        <div className="grid content-center justify-items-center rounded-2xl border-2 border-ok bg-ok-soft p-4 text-center">
          <p className="m-0 font-hand text-[34px] font-bold leading-none text-ink">{m.formula}</p>
          <p className="m-0 mt-2 text-[18px] tabular-nums">
            {m.res.k} = {m.show(x)} =
          </p>
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.p key={fmt(r)} initial={{ y: 14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -14, opacity: 0 }} transition={{ duration: 0.18 }} className="m-0 mt-1 text-[clamp(36px,6vw,52px)] font-extrabold leading-none text-ok tabular-nums">
              {fmt(r)} {m.res.unit}
            </motion.p>
          </AnimatePresence>
          <p className="m-0 mt-1 text-[15px] font-semibold text-ok">
            {m.res.name} — результат
          </p>
          <p className="m-0 mt-3 text-[15px] text-ink-2">{m.sense(r)}</p>
        </div>
      </div>
    </div>
  );
}
