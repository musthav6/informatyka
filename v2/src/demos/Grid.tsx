import { motion } from "motion/react";
import { useMemo, useState } from "react";
import { Btn } from "../components/ui";

const COLS = ["A", "B", "C", "D", "E"];
const ROWS = [1, 2, 3, 4, 5, 6];
const TARGETS = ["B3", "D2", "A5", "C6", "E1", "B4:D4", "A1:C2"];

/* Адреси клітинок: клацни клітинку — побачиш адресу; режим «знайди» — учень сам шукає клітинку чи діапазон */
export function Grid() {
  const [sel, setSel] = useState<{ c: number; r: number } | null>({ c: 1, r: 2 });
  const [drag, setDrag] = useState<{ c: number; r: number } | null>(null);
  const [task, setTask] = useState(0);
  const [msg, setMsg] = useState<"" | "ok" | "no">("");
  const [rangeMode, setRangeMode] = useState(false);
  const t = TARGETS[task % TARGETS.length];
  const range = useMemo(() => {
    if (!sel) return null;
    const a = sel, b = drag || sel;
    return { c1: Math.min(a.c, b.c), c2: Math.max(a.c, b.c), r1: Math.min(a.r, b.r), r2: Math.max(a.r, b.r) };
  }, [sel, drag]);
  const addr = range ? (range.c1 === range.c2 && range.r1 === range.r2 ? `${COLS[range.c1]}${ROWS[range.r1]}` : `${COLS[range.c1]}${ROWS[range.r1]}:${COLS[range.c2]}${ROWS[range.r2]}`) : "";
  const count = range ? (range.c2 - range.c1 + 1) * (range.r2 - range.r1 + 1) : 0;
  const pick = (c: number, r: number, shift: boolean) => {
    setMsg("");
    if (shift && sel) setDrag({ c, r });
    else {
      setSel({ c, r });
      setDrag(null);
    }
  };
  return (
    <div className="paper rounded-[22px] border-2 border-ink p-4 sm:p-5">
      <div className="flex flex-wrap items-center gap-3">
        <span className="rounded-lg border-2 border-ink bg-card px-3 py-1 font-mono text-[18px] font-bold" aria-live="polite">
          {addr || "—"}
        </span>
        <span className="text-[15px] text-ink-2">поле «Ім'я»{count > 1 ? ` · клітинок: ${count}` : ""}</span>
      </div>
      <p className="m-0 mt-2 text-[15px] text-ink-2">Клацни клітинку. Діапазон: клацни першу, потім другу з кнопкою «Діапазон».</p>
      <div className="mt-3 overflow-x-auto">
        <table className="border-collapse select-none bg-white text-[15px] text-[#182033]">
          <thead>
            <tr>
              <th className="h-9 w-8 border border-[#c9d2de] bg-[#eef1f5]" />
              {COLS.map((c, i) => (
                <th key={c} className={`h-9 w-12 border sm:w-16 border-[#c9d2de] ${range && i >= range.c1 && i <= range.c2 ? "bg-[#cfdcf7] text-[#2346c8]" : "bg-[#eef1f5]"}`}>
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ROWS.map((r, ri) => (
              <tr key={r}>
                <th className={`h-10 border border-[#c9d2de] ${range && ri >= range.r1 && ri <= range.r2 ? "bg-[#cfdcf7] text-[#2346c8]" : "bg-[#eef1f5]"}`}>{r}</th>
                {COLS.map((c, ci) => {
                  const inR = range && ci >= range.c1 && ci <= range.c2 && ri >= range.r1 && ri <= range.r2;
                  const active = sel && sel.c === ci && sel.r === ri;
                  return (
                    <td key={c} className="h-10 w-12 border sm:w-16 border-[#c9d2de] p-0">
                      <button
                        onClick={(e) => pick(ci, ri, e.shiftKey || rangeMode)}
                        aria-label={`${c}${r}`}
                        className={`block h-10 w-12 sm:w-16 ${inR ? "bg-[#e3ebfd]" : ""} ${active ? "outline outline-[3px] -outline-offset-[3px] outline-[#138a52]" : ""}`}
                      />
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <button
        onClick={() => setRangeMode((x) => !x)}
        aria-pressed={rangeMode}
        className={`mt-3 min-h-10 rounded-xl border-2 px-3 text-[15px] font-semibold ${rangeMode ? "border-pen bg-pen text-paper" : "border-line bg-card"}`}
      >
        {rangeMode ? "Діапазон: клацни другу клітинку" : "Діапазон (як Shift)"}
      </button>
      <div className="mt-4 flex flex-wrap items-center gap-3 rounded-2xl border-2 border-pen/40 bg-card p-3">
        <span className="text-[16px]">
          Знайди: <strong className="font-mono text-[18px] text-pen">{t}</strong>
        </span>
        <Btn
          onClick={() => {
            setMsg(addr === t ? "ok" : "no");
          }}
        >
          Перевірити
        </Btn>
        {msg === "ok" && (
          <motion.span initial={{ scale: 0.6 }} animate={{ scale: 1 }} className="font-hand text-[26px] font-bold text-ok">
            Правильно!
          </motion.span>
        )}
        {msg === "no" && <span className="text-[15px] font-semibold text-bad">Зараз виділено {addr || "нічого"}. Спробуй ще.</span>}
        <Btn kind="ghost" onClick={() => { setTask((x) => x + 1); setMsg(""); }}>
          Інше завдання
        </Btn>
      </div>
    </div>
  );
}
