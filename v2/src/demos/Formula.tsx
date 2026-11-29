import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";

const ITEMS = [
  { t: "Зошит", p: 25, n: 6 },
  { t: "Ручка", p: 18, n: 4 },
  { t: "Гумка", p: 12, n: 3 },
];

/* Міні-таблиця «Покупки»: зміни ціну чи кількість — вартість за формулою =B*C перерахується сама */
export function Formula() {
  const [rows, setRows] = useState(ITEMS);
  const [cell, setCell] = useState("D2");
  const total = rows.reduce((a, r) => a + r.p * r.n, 0);
  const fx = cell === "D5" ? "=D2+D3+D4" : cell.startsWith("D") ? `=B${cell.slice(1)}*C${cell.slice(1)}` : String((() => { const r = rows[Number(cell.slice(1)) - 2]; return cell[0] === "B" ? r.p : r.n; })());
  const set = (i: number, k: "p" | "n", v: number) => setRows((rs) => rs.map((r, j) => (j === i ? { ...r, [k]: Math.max(0, v) } : r)));
  const td = "border border-[#c9d2de] px-1 py-1 sm:px-2 sm:py-1.5";
  return (
    <div className="paper rounded-[22px] border-2 border-ink p-3 sm:p-5">
      <div className="flex flex-wrap items-center gap-2 rounded-lg border-2 border-[#c9d2de] bg-white px-2 py-1 text-[#182033]">
        <span className="rounded bg-[#eef1f5] px-2 font-mono font-bold">{cell}</span>
        <span className="font-mono font-bold text-[#7a5800]">fx</span>
        <span className="font-mono text-[17px]">{fx}</span>
      </div>
      <div className="mt-3 overflow-x-auto">
        <table className="border-collapse bg-white text-[14px] text-[#182033] sm:text-[16px]">
          <thead>
            <tr className="bg-[#eef1f5] text-[14px]">
              <th className={td} />
              {["A", "B", "C", "D"].map((c) => (
                <th key={c} className={td}>
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              <th className={`${td} bg-[#eef1f5] text-[14px]`}>1</th>
              <td className={`${td} font-bold`}>Товар</td>
              <td className={`${td} font-bold`}>Ціна</td>
              <td className={`${td} font-bold`}>К-сть</td>
              <td className={`${td} font-bold`}>Вартість</td>
            </tr>
            {rows.map((r, i) => (
              <tr key={r.t}>
                <th className={`${td} bg-[#eef1f5] text-[14px]`}>{i + 2}</th>
                <td className={td}>{r.t}</td>
                {(["p", "n"] as const).map((k) => (
                  <td key={k} className={`${td} p-0`}>
                    <input
                      type="number"
                      inputMode="numeric"
                      id={`f-${k}-${i}`}
                      value={r[k]}
                      onFocus={() => setCell(`${k === "p" ? "B" : "C"}${i + 2}`)}
                      onChange={(e) => set(i, k, Number(e.target.value))}
                      className="h-10 w-[44px] bg-[#fffbe6] px-1 text-right text-[16px] tabular-nums sm:w-24"
                    />
                  </td>
                ))}
                <td className={`${td} text-right tabular-nums`}>
                  <button onClick={() => setCell(`D${i + 2}`)} className={`w-full text-right ${cell === `D${i + 2}` ? "font-bold text-[#138a52]" : ""}`}>
                    <Num v={r.p * r.n} />
                  </button>
                </td>
              </tr>
            ))}
            <tr>
              <th className={`${td} bg-[#eef1f5] text-[14px]`}>5</th>
              <td className={`${td} font-bold`} colSpan={3}>
                Разом
              </td>
              <td className={`${td} text-right font-bold tabular-nums`}>
                <button onClick={() => setCell("D5")} className="w-full text-right">
                  <Num v={total} />
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <p className="m-0 mt-3 text-[15px] text-ink-2">Жовті клітинки — вхідні дані: зміни число. Клацни клітинку у стовпці «Вартість» — у рядку формул побачиш формулу з адресами.</p>
    </div>
  );
}

function Num({ v }: { v: number }) {
  return (
    <AnimatePresence mode="popLayout" initial={false}>
      <motion.span key={v} initial={{ y: 8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -8, opacity: 0 }} className="inline-block">
        {v}
      </motion.span>
    </AnimatePresence>
  );
}
