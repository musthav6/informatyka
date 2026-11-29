import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { useMemo, useState, type ReactNode } from "react";
import type { Check } from "../lessons/types";
import { Btn, PenCheck, PenCross, StarIcon, Verdict } from "./ui";

function Task({ n, title, children, star }: { n: string; title: ReactNode; children: ReactNode; star?: boolean }) {
  return (
    <article className="relative border-t-2 border-dashed border-line pt-6 first:border-t-0 first:pt-0">
      <h3 className="m-0 flex flex-wrap items-baseline gap-x-3 text-[20px] font-bold leading-snug">
        <span className="font-hand text-[30px] leading-none text-pen">{n}</span>
        {star && <StarIcon className="h-6 w-6 self-center" />}
        <span className="basis-full sm:basis-auto">{title}</span>
      </h3>
      <div className="mt-4">{children}</div>
    </article>
  );
}

/* Самоперевірка після роботи в зошиті */
export function Checks({ checks }: { checks: Check[] }) {
  return (
    <div className="space-y-10">
      {checks.map((c) => (
        <Task key={c.title} n="✓" title={c.title}>
          {c.kind === "sort" ? <SortCheck c={c} /> : c.kind === "tf" ? <TfCheck c={c} /> : <OrderCheck c={c} />}
        </Task>
      ))}
    </div>
  );
}

export function Task7({ q }: { q: string[] }) {
  return (
    <Task n="Завдання 7" star title="Для тих, хто впорався швидше">
      <ol className="m-0 grid list-decimal gap-2 pl-6 text-[17px] marker:font-bold marker:text-pen">
        {q.map((x) => (
          <li key={x}>{x}</li>
        ))}
      </ol>
    </Task>
  );
}

function SortCheck({ c }: { c: Extract<Check, { kind: "sort" }> }) {
  const [ans, setAns] = useState<(number | null)[]>(() => c.items.map(() => null));
  const [checked, setChecked] = useState(false);
  const right = (i: number) => c.items[i].g === 2 || c.items[i].g === ans[i];
  const okCount = c.items.filter((_, i) => right(i)).length;
  return (
    <div>
      <div className="overflow-x-auto rounded-2xl border-2 border-ink bg-card">
        <table className="w-full border-collapse text-[16px]">
          <thead>
            <tr className="bg-def">
              <th className="px-3 py-2 text-left font-bold">Що</th>
              {c.groups.map((g) => (
                <th key={g} className="w-[92px] border-l border-line px-1 py-2 text-center text-[14px] font-bold leading-tight sm:w-[110px] sm:text-[15px]">
                  {g}
                </th>
              ))}
              <th className="w-[40px] border-l border-line" aria-label="Перевірка" />
            </tr>
          </thead>
          <tbody>
            {c.items.map((it, i) => (
              <tr key={it.t} className="border-t border-line" role="radiogroup" aria-label={it.t}>
                <td className="px-3 py-1.5">
                  {it.t}
                  {checked && it.why && <span className="mt-0.5 block text-[14px] leading-snug text-ink-2">{it.why}</span>}
                </td>
                {[0, 1].map((v) => (
                  <td key={v} className="border-l border-line p-0 text-center">
                    <button
                      role="radio"
                      aria-checked={ans[i] === v}
                      aria-label={c.groups[v]}
                      onClick={() => {
                        setChecked(false);
                        setAns((a) => a.map((x, j) => (j === i ? v : x)));
                      }}
                      className="grid h-12 w-full place-items-center"
                    >
                      <span className={`grid h-8 w-8 place-items-center rounded-full border-2 ${ans[i] === v ? "border-pen" : "border-line"}`}>{ans[i] === v && <PenCheck className="h-6 w-6 text-pen" />}</span>
                    </button>
                  </td>
                ))}
                <td className="border-l border-line text-center">{checked && (right(i) ? <PenCheck className="mx-auto h-7 w-7 text-ok" /> : <PenCross className="mx-auto h-6 w-6 text-bad" />)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <Btn onClick={() => setChecked(true)} disabled={ans.some((a) => a === null)}>
          Перевірити
        </Btn>
        {ans.some((a) => a !== null) && (
          <Btn kind="ghost" onClick={() => { setAns(c.items.map(() => null)); setChecked(false); }}>
            Почати знову
          </Btn>
        )}
      </div>
      {checked && (
        <div className="mt-3">
          <Verdict ok={okCount} total={c.items.length} />
        </div>
      )}
    </div>
  );
}

function OrderCheck({ c }: { c: Extract<Check, { kind: "order" }> }) {
  const mix = useMemo(() => {
    const m = c.items.map((_, i) => i);
    for (let i = m.length - 1; i > 0; i--) {
      const j = (i * 7 + 3) % (i + 1);
      [m[i], m[j]] = [m[j], m[i]];
    }
    return m.every((v, k) => v === k) ? m.reverse() : m;
  }, [c]);
  const [picked, setPicked] = useState<number[]>([]);
  const [checked, setChecked] = useState(false);
  const pool = mix.filter((i) => !picked.includes(i));
  return (
    <LayoutGroup id={c.title}>
      <div className="grid gap-4 min-[900px]:grid-cols-2">
        <div>
          <p className="m-0 mb-2 text-[15px] font-semibold text-ink-2">Торкайся карток у правильному порядку.</p>
          <ul className="m-0 flex min-h-[64px] list-none flex-col gap-2 rounded-2xl border-2 border-dashed border-line p-2">
            {pool.map((i) => (
              <motion.li key={i} layoutId={`${c.title}-${i}`} layout="position">
                <button onClick={() => { setChecked(false); setPicked((p) => [...p, i]); }} className="w-full rounded-xl border-2 border-line bg-card px-3 py-2.5 text-left text-[16px] hover:border-pen">
                  {c.items[i]}
                </button>
              </motion.li>
            ))}
            {pool.length === 0 && <li className="px-2 py-3 text-[15px] text-ink-2">Усі картки розставлено.</li>}
          </ul>
        </div>
        <ol className="m-0 flex list-none flex-col gap-2 p-0">
          {c.items.map((_, k) => {
            const i = picked[k];
            const has = i !== undefined;
            return (
              <li key={k} className="flex items-stretch gap-2">
                <span className="grid w-9 shrink-0 place-items-center font-hand text-[28px] font-bold text-pen">{k + 1}</span>
                {has ? (
                  <motion.button
                    layoutId={`${c.title}-${i}`}
                    layout="position"
                    onClick={() => { setChecked(false); setPicked((p) => p.filter((x) => x !== i)); }}
                    className={`flex-1 rounded-xl border-2 px-3 py-2.5 text-left text-[16px] ${checked ? (i === k ? "border-ok bg-ok-soft" : "border-bad bg-bad-soft") : "border-pen bg-pen-soft"}`}
                  >
                    {c.items[i]}
                  </motion.button>
                ) : (
                  <span className="flex-1 rounded-xl border-2 border-dashed border-line" />
                )}
              </li>
            );
          })}
        </ol>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <Btn onClick={() => setChecked(true)} disabled={picked.length < c.items.length}>
          Перевірити
        </Btn>
        {picked.length > 0 && (
          <Btn kind="ghost" onClick={() => { setPicked([]); setChecked(false); }}>
            Почати знову
          </Btn>
        )}
      </div>
      {checked && (
        <div className="mt-3">
          <Verdict ok={picked.filter((v, k) => v === k).length} total={c.items.length} />
        </div>
      )}
    </LayoutGroup>
  );
}

function TfCheck({ c }: { c: Extract<Check, { kind: "tf" }> }) {
  const [ans, setAns] = useState<(boolean | null)[]>(() => c.items.map(() => null));
  const done = ans.every((a) => a !== null);
  const okCount = c.items.filter((t, i) => ans[i] === t.a).length;
  return (
    <div>
      <ol className="m-0 grid list-none gap-2.5 p-0 min-[900px]:grid-cols-2">
        {c.items.map((t, i) => {
          const a = ans[i];
          const answered = a !== null;
          const good = answered && a === t.a;
          return (
            <li key={t.q} className={`rounded-2xl border-2 p-3 ${!answered ? "border-line bg-card" : good ? "border-ok bg-ok-soft" : "border-bad bg-bad-soft"}`}>
              <p className="m-0 text-[16px]">
                <span className="mr-1 font-hand text-[22px] font-bold text-pen">{i + 1})</span>
                {t.q}
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                {[true, false].map((v) => {
                  const chosen = a === v;
                  return (
                    <button
                      key={String(v)}
                      disabled={answered}
                      onClick={() => setAns((x) => x.map((y, j) => (j === i ? v : y)))}
                      className={`min-h-10 min-w-[64px] rounded-xl border-2 px-3 text-[15px] font-bold ${
                        chosen ? (good ? "border-ok bg-ok text-paper" : "border-bad bg-bad text-paper") : answered ? "border-line text-ink-2" : "border-line bg-card hover:border-pen"
                      }`}
                    >
                      {v ? "Так" : "Ні"}
                    </button>
                  );
                })}
                {answered && (good ? <PenCheck className="h-7 w-7 text-ok" /> : <PenCross className="h-6 w-6 text-bad" />)}
              </div>
              <AnimatePresence>
                {answered && (
                  <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="m-0 mt-2 overflow-hidden text-[15px] text-ink-2">
                    {t.x}
                  </motion.p>
                )}
              </AnimatePresence>
            </li>
          );
        })}
      </ol>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        {done && <Verdict ok={okCount} total={c.items.length} badText="Прочитай пояснення під червоними картками." />}
        {ans.some((a) => a !== null) && (
          <Btn kind="ghost" onClick={() => setAns(c.items.map(() => null))}>
            Пройти ще раз
          </Btn>
        )}
      </div>
    </div>
  );
}
