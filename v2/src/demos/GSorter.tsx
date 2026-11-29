import { motion } from "motion/react";
import { useState } from "react";
import { Btn, PenCheck, PenCross } from "../components/ui";

/* Розклади по групах — відповідь і пояснення видно одразу (будь-яка кількість груп) */
export function GSorter({ groups, items }: { groups: string[]; items: { t: string; g: number; x: string }[] }) {
  const [ans, setAns] = useState<Record<string, number>>({});
  const done = items.filter((i) => ans[i.t] !== undefined);
  const ok = done.filter((i) => ans[i.t] === i.g).length;
  return (
    <div className="paper rounded-[22px] border-2 border-ink p-4 sm:p-5">
      <div className="flex flex-wrap items-center gap-3">
        <p className="m-0 text-[15px] font-semibold text-ink-2">Для кожного рядка обери групу: {groups.join(" / ")}.</p>
        <span className="ml-auto font-hand text-[26px] font-bold text-ok">
          {ok} з {items.length}
        </span>
      </div>
      <ul className="m-0 mt-4 grid list-none gap-2.5 p-0 min-[700px]:grid-cols-2">
        {items.map((i) => {
          const a = ans[i.t];
          const has = a !== undefined;
          const good = a === i.g;
          return (
            <motion.li key={i.t} layout className={`rounded-2xl border-2 p-3 ${!has ? "border-line bg-card" : good ? "border-ok bg-ok-soft" : "border-bad bg-bad-soft"}`}>
              <div className="flex items-center gap-2">
                <span className="flex-1 text-[17px] font-semibold">{i.t}</span>
                {has && (good ? <PenCheck className="h-7 w-7 text-ok" /> : <PenCross className="h-6 w-6 text-bad" />)}
              </div>
              {!has ? (
                <div className="mt-2 flex flex-wrap gap-2">
                  {groups.map((g, k) => (
                    <button key={g} onClick={() => setAns((x) => ({ ...x, [i.t]: k }))} className="min-h-10 rounded-xl border-2 border-line bg-card px-3 text-[15px] font-semibold hover:border-pen">
                      {g}
                    </button>
                  ))}
                </div>
              ) : (
                <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="m-0 mt-1 text-[15px]">
                  <strong>{groups[i.g]}.</strong> {i.x}
                </motion.p>
              )}
            </motion.li>
          );
        })}
      </ul>
      {done.length > 0 && (
        <Btn kind="ghost" className="mt-3" onClick={() => setAns({})}>
          Ще раз
        </Btn>
      )}
    </div>
  );
}
