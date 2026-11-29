import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { findDef, type Lesson } from "../lessons";
import { Btn, PenIcon } from "./ui";


/* Частина 1: що розповісти за 15 хв і як показати «на пальцях» — без проєктора */
export function Teacher({ l }: { l: Lesson }) {
  const TEACH = l.teach;
  const [sec, setSec] = useState(0);
  const [run, setRun] = useState(false);
  const t0 = useRef(0);
  useEffect(() => {
    if (!run) return;
    t0.current = Date.now() - sec * 1000;
    const id = window.setInterval(() => setSec(Math.min(total * 60, Math.floor((Date.now() - t0.current) / 1000))), 500);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [run]);
  const min = sec / 60;
  const total = TEACH[TEACH.length - 1].to;
  const curIdx = sec > 0 ? TEACH.findIndex((b) => min >= b.from && min < b.to) : -1;
  const mmss = `${String(Math.floor(sec / 60)).padStart(2, "0")}:${String(sec % 60).padStart(2, "0")}`;

  return (
    <div>
      <div className="mb-6 grid gap-4 min-[900px]:grid-cols-[minmax(0,1fr)_auto] min-[900px]:items-end">
        <div className="max-w-[720px]">
          <h2 className="m-0 text-[clamp(26px,3.4vw,36px)] font-extrabold leading-[1.08]">Що розповісти за {total} хвилин</h2>
          <p className="m-0 mt-2 text-ink-2">Для вчителя. Без проєктора: розповідаєш і показуєш на дошці, на руках, на учневі. Діти слухають, а потім переписують конспект.</p>
        </div>
        <div className="flex items-center gap-3 rounded-2xl border-2 border-ink bg-card px-3 py-2 shadow-[4px_4px_0_var(--grid)]">
          <span className="font-hand text-[40px] font-bold leading-none tabular-nums text-pen">{mmss}</span>
          <Btn onClick={() => setRun(!run)} className="min-w-[92px]">
            {run ? "Пауза" : sec ? "Далі" : "Старт"}
          </Btn>
          {sec > 0 && (
            <Btn kind="ghost" onClick={() => { setRun(false); setSec(0); }}>
              Скинути
            </Btn>
          )}
        </div>
      </div>

      {/* Суть теми — щоб самому швидко згадати, про що урок */}
      <div className="mb-6 grid gap-4 min-[800px]:grid-cols-[minmax(0,1fr)_200px]">
        <div className="rounded-[22px] border-2 border-ink bg-hl-soft p-4 sm:p-5">
          <p className="m-0 font-hand text-[28px] font-bold leading-none text-ink">Суть теми</p>
          <p className="m-0 mt-2 text-[19px] font-semibold leading-snug">{l.core}</p>
          <p className="m-0 mt-3 text-[16px]">
            <strong>Запам'ятати:</strong> {l.key.join(" ")}
          </p>
        </div>
        {l.qr && (
          <figure className="m-0 grid content-start justify-items-center rounded-[22px] border-2 border-line bg-white p-3 text-center">
            <div className="w-[150px] [&>svg]:block [&>svg]:h-auto [&>svg]:w-full" dangerouslySetInnerHTML={{ __html: l.qr }} />
            <figcaption className="mt-1 text-[14px] font-semibold text-[#182033]">
              QR цього уроку
              <a href={`../qr.html?l=${l.id}`} className="block font-hand text-[21px] font-bold text-[#2346c8] underline underline-offset-4">
                на весь екран
              </a>
            </figcaption>
          </figure>
        )}
      </div>

      <div className="relative mb-6 flex h-3 overflow-hidden rounded-full bg-grid" aria-hidden>
        {TEACH.map((b, i) => (
          <div key={i} className={`h-full border-r-2 border-paper ${i <= curIdx ? "bg-pen" : ""}`} style={{ width: `${((b.to - b.from) / total) * 100}%` }} />
        ))}
      </div>

      <ol className="m-0 list-none space-y-4 p-0">
        {TEACH.map((b, i) => (
          <Block key={i} b={b} on={i === curIdx} l={l} />
        ))}
      </ol>

      <div className="mt-8 rounded-2xl border-2 border-dashed border-margin p-4">
        <p className="m-0 font-hand text-[28px] font-bold leading-none text-margin">На що звернути увагу</p>
        <ul className="m-0 mt-3 list-disc space-y-1.5 pl-5 text-[16px] marker:text-margin">
          {l.notes.map((n) => (
            <li key={n}>{n}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function Block({ b, on, l }: { b: Lesson["teach"][number]; on: boolean; l: Lesson }) {
  const [ans, setAns] = useState(false);
  return (
    <li className={`grid gap-3 rounded-[22px] border-2 p-4 transition-colors sm:grid-cols-[86px_minmax(0,1fr)] sm:p-5 ${on ? "border-pen bg-pen-soft" : "border-line bg-card"}`}>
      <div className="font-hand text-[30px] font-bold leading-none text-pen">
        {b.from}–{b.to}
        <span className="text-[22px]"> хв</span>
      </div>
      <div>
        <h3 className="m-0 text-[21px] font-bold leading-snug">{b.title}</h3>
        <div className="mt-2 space-y-1.5">
          {b.say.map((s) => (
            <p key={s} className="m-0 border-l-[3px] border-pen/40 pl-3 text-[17px]">
              {s}
            </p>
          ))}
        </div>

        {b.hands && (
          <div className="mt-3 flex gap-3 rounded-xl border-2 border-dashed border-pen/60 px-3.5 py-2.5">
            <HandIcon />
            <p className="m-0 text-[16px]">
              <span className="font-hand text-[23px] font-bold text-pen">Як показати: </span>
              {b.hands}
            </p>
          </div>
        )}

        {b.ask && (
          <div className="mt-3 rounded-xl bg-hl-soft px-3.5 py-2.5">
            <p className="m-0 text-[17px]">
              <span className="font-hand text-[23px] font-bold">Спитай клас: </span>
              {b.ask.q}
            </p>
            <button onClick={() => setAns(!ans)} className="mt-1 min-h-9 text-[15px] font-semibold text-pen underline underline-offset-4">
              {ans ? "Сховати відповідь" : "Відповідь"}
            </button>
            <AnimatePresence initial={false}>
              {ans && (
                <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="m-0 overflow-hidden text-[16px]">
                  {b.ask.a}
                </motion.p>
              )}
            </AnimatePresence>
          </div>
        )}

        {b.write && (
          <p className="m-0 mt-3 flex flex-wrap items-center gap-2 text-[15px] font-semibold">
            <PenIcon className="h-4 w-4 text-pen" /> Потім перепишуть:
            {b.write.map((k) => (
              <span key={k} className={`rounded-lg px-2 py-0.5 ${findDef(l, k).star ? "bg-hl-soft" : "bg-def"}`}>
                {findDef(l, k).star ? "⭐ " : ""}
                {k}
              </span>
            ))}
          </p>
        )}
      </div>
    </li>
  );
}

function HandIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="mt-0.5 h-6 w-6 shrink-0 text-pen" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M8 13V5.5a1.5 1.5 0 013 0V11" />
      <path d="M11 10.5V4a1.5 1.5 0 013 0v6.5" />
      <path d="M14 10.5V5.5a1.5 1.5 0 013 0V13" />
      <path d="M17 11a1.5 1.5 0 013 0v3a7 7 0 01-7 7h-1a7 7 0 01-6-3.4L3.6 14a1.5 1.5 0 012.5-1.6L8 15" />
    </svg>
  );
}
