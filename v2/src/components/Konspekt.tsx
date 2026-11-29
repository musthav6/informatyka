import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Demo } from "../demos";
import { findDef, type Lesson } from "../lessons";
import type { Entry, Scheme as SchemeT } from "../lessons/types";
import { LIVE, whoFor, grade12, sendResult } from "../lib/net";
import { dateWords, useStored } from "../lib/util";
import { Identity } from "./Identity";
import { Btn, DefBox, Fold, PenCheck, StarIcon } from "./ui";

gsap.registerPlugin(useGSAP, DrawSVGPlugin);

/* Частина 2: конспект на 9 або на 12 — лише те, що треба переписати */
export function Konspekt({ l }: { l: Lesson }) {
  const [lvl, setLvl] = useStored<"9" | "12">(`v2:${l.id}:lvl`, "9");
  const [done, setDone] = useStored<string[]>(`v2:${l.id}:copied`, []);
  const lists = { "9": l.k9, "12": [...l.k9, ...l.k12plus] };
  const list = lists[lvl];
  const keyOf = (e: Entry, i: number) => `${i}-${e.kind}-${"term" in e ? e.term : "title" in e ? e.title : e.kind}`;
  const copyable = list.filter((e) => e.kind !== "demo");
  const count = list.filter((e, i) => e.kind !== "demo" && done.includes(keyOf(e, i))).length;
  const n12 = lists["12"].filter((e) => e.kind !== "demo").length;
  const n9 = lists["9"].filter((e) => e.kind !== "demo").length;

  return (
    <div>
      <h2 className="m-0 text-[clamp(26px,3.4vw,36px)] font-extrabold leading-[1.08]">Конспект</h2>
      <p className="m-0 mt-2 max-w-[720px] text-ink-2">Обери, на яку оцінку йдеш. Перепиши в зошит усе, що нижче, і став галочку біля кожного запису.</p>

      <div className="mt-5 grid max-w-[720px] grid-cols-2 gap-3" role="radiogroup" aria-label="На яку оцінку конспект">
        {(["9", "12"] as const).map((v) => {
          const on = lvl === v;
          return (
            <button
              key={v}
              role="radio"
              aria-checked={on}
              onClick={() => setLvl(v)}
              className={`relative rounded-2xl border-2 p-3.5 text-left transition-colors sm:p-4 ${on ? "border-pen" : "border-line bg-card hover:border-pen/60"}`}
            >
              {on && <motion.span layoutId="lvl-on" className={`absolute inset-0 rounded-[14px] ${v === "12" ? "bg-hl-soft" : "bg-pen-soft"}`} transition={{ type: "spring", stiffness: 420, damping: 36 }} />}
              <span className="relative flex items-center gap-2 font-hand text-[34px] font-bold leading-none text-pen">
                {v === "12" && <StarIcon className="h-7 w-7" />}На {v}
              </span>
              <span className="relative mt-1 block text-[15px] text-ink-2">
                {v === "9" ? `${n9} записів: основні визначення й схема` : `${n12} записів: усе з «на 9» + визначення з ⭐`}
              </span>
            </button>
          );
        })}
      </div>

      <div className="paper relative mt-6 overflow-hidden rounded-[22px] border-2 border-ink px-4 py-5 shadow-[6px_6px_0_var(--grid)] sm:py-7 sm:pl-16 sm:pr-8">
        <div className="absolute inset-y-0 left-11 hidden w-0.5 bg-margin/70 sm:block" aria-hidden />
        <div className="text-center">
          <p className="m-0 font-hand text-[28px] font-bold leading-tight text-pen">{dateWords()}</p>
          <p className="m-0 font-hand text-[28px] font-bold leading-tight text-pen">Класна робота</p>
          <p className="m-0 mt-1 font-hand text-[30px] font-bold leading-tight text-ink">Тема: {l.fullTitle}</p>
        </div>

        <AnimatePresence mode="wait" initial={false}>
          <motion.ol key={lvl} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} className="m-0 mt-6 list-none space-y-6 p-0">
            {list.map((e, i) => {
              const k = keyOf(e, i);
              const d = done.includes(k);
              if (e.kind === "demo")
                return (
                  <li key={k}>
                    <Fold title={<span className="font-hand text-[24px] font-bold text-pen">{e.title}</span>}>
                      <Demo what={e.what} spec={l.demos?.[e.what]} />
                    </Fold>
                  </li>
                );
              return (
                <motion.li
                  key={k}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.4, delay: Math.min(i, 3) * 0.06 }}
                  className="relative grid grid-cols-[minmax(0,1fr)_34px] items-start gap-2 sm:grid-cols-[minmax(0,1fr)_42px] sm:gap-3"
                >
                  <EntryView e={e} l={l} />
                  <button
                    role="checkbox"
                    aria-checked={d}
                    aria-label="Переписав у зошит"
                    title="Переписав у зошит"
                    onClick={() => setDone((x) => (d ? x.filter((y) => y !== k) : [...x, k]))}
                    className={`relative mt-1 grid h-[34px] w-[34px] place-items-center rounded-lg border-2 bg-card before:absolute before:-inset-1.5 before:content-[''] sm:h-[42px] sm:w-[42px] sm:rounded-xl ${d ? "border-ok text-ok" : "border-line"}`}
                  >
                    {d && <PenCheck className="h-6 w-6 sm:h-7 sm:w-7" />}
                  </button>
                </motion.li>
              );
            })}
          </motion.ol>
        </AnimatePresence>

        <div className="mt-6 flex items-center gap-3">
          <div className="h-3 flex-1 overflow-hidden rounded-full bg-grid">
            <motion.div className="h-full rounded-full bg-ok" animate={{ width: `${(count / copyable.length) * 100}%` }} />
          </div>
          <span className="font-hand text-[26px] font-bold text-ok">
            {count} з {copyable.length}
          </span>
        </div>
      </div>

      <div className="mt-8 rounded-[22px] border-2 border-line bg-card p-4 sm:p-5">
        <p className="m-0 font-hand text-[26px] font-bold leading-none text-pen">Дай відповідь усно</p>
        <ol className="m-0 mt-3 grid list-decimal gap-2 pl-6 text-[17px] marker:font-bold marker:text-pen sm:grid-cols-2 sm:gap-x-10">
          {l.q1.map((q) => (
            <li key={q}>{q}</li>
          ))}
        </ol>
      </div>

      <Quick l={l} />
    </div>
  );
}

function EntryView({ e, l }: { e: Exclude<Entry, { kind: "demo" }>; l: Lesson }) {
  if (e.kind === "def") return <DefBox d={findDef(l, e.term)} className="mt-3" />;
  if (e.kind === "scheme") return <Scheme s={e.s} />;
  if (e.kind === "example")
    return (
      <div>
        <p className="m-0 font-hand text-[26px] font-bold leading-none text-margin">{e.title}:</p>
        {e.lines.map((x) => (
          <p key={x} className="m-0 font-hand text-[25px] font-semibold leading-snug text-pen">
            {x}
          </p>
        ))}
      </div>
    );
  return (
    <div>
      <p className="m-0 font-hand text-[26px] font-bold leading-none text-margin">{e.title}</p>
      <dl className="m-0 mt-2 overflow-hidden rounded-lg border-2 border-pen/50 bg-card text-[16px] sm:grid sm:grid-cols-[max-content_minmax(0,1fr)]">
        {e.rows.map(([a, b], i) => (
          <div key={a} className={`px-3 py-1.5 sm:contents ${i ? "border-t-2 border-pen/30" : ""}`}>
            <dt className={`font-bold sm:px-3 sm:py-1.5 ${i ? "sm:border-t-2 sm:border-pen/30" : ""}`}>{a}</dt>
            <dd className={`m-0 leading-snug sm:border-l-2 sm:border-pen/30 sm:px-3 sm:py-1.5 ${i ? "sm:border-t-2" : ""}`}>{b}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/* Схема, яку діти перемальовують: ручка «малює» її, коли запис з'являється на екрані */
function Scheme({ s }: { s: SchemeT }) {
  const ref = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({ paused: true });
        tl.from(".sb", { drawSVG: "0%", duration: 0.35, stagger: 0.16, ease: "none" })
          .from(".st", { opacity: 0, duration: 0.2, stagger: 0.16 }, 0.15)
          .from(".sa", { drawSVG: "0%", duration: 0.25, stagger: 0.16 }, 0.3);
        if (s.type === "chain" && s.loop) tl.from(".loop", { drawSVG: "0%", duration: 0.7 }).from(".lt", { opacity: 0, duration: 0.3 });
        const io = new IntersectionObserver(
          ([en]) => {
            if (en.isIntersecting) {
              tl.play();
              io.disconnect();
            }
          },
          { threshold: 0.4 },
        );
        io.observe(ref.current!);
        return () => io.disconnect();
      });
    },
    { scope: ref },
  );

  return (
    <div ref={ref}>
      <p className="m-0 font-hand text-[26px] font-bold leading-none text-margin">{s.caption}</p>
      <div className="mt-2 overflow-x-auto">{s.type === "chain" ? <Chain s={s} /> : <Tree s={s} />}</div>
    </div>
  );
}

function Chain({ s }: { s: Extract<SchemeT, { type: "chain" }> }) {
  const W = 136, G = 22, H = 46, top = 20;
  const n = s.boxes.length;
  const VW = 6 + n * W + (n - 1) * G + 6;
  return (
    <svg viewBox={`0 0 ${VW} ${s.loop ? 140 : 80}`} className="block h-auto w-full min-w-[560px]" role="img" aria-label={s.boxes.join(" → ")}>
      {s.boxes.map((t, i) => {
        const x = 6 + i * (W + G);
        return (
          <g key={t}>
            <rect className="sb stroke-pen" x={x} y={top} width={W} height={H} rx="10" fill="var(--card)" strokeWidth="2.6" />
            <text className="st fill-pen font-hand" x={x + W / 2} y={top + 31} textAnchor="middle" fontSize={t.length > 11 ? 20 : 23} fontWeight="700">
              {t}
            </text>
            {i < n - 1 && <path className="sa stroke-pen" d={`M${x + W + 4} ${top + H / 2}h${G - 10}m-7 -6l7 6-7 6`} fill="none" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />}
          </g>
        );
      })}
      {s.loop && (
        <>
          <path
            className="loop stroke-margin"
            d={`M${6 + (n - 1) * (W + G) + W / 2} ${top + H + 4}C${6 + (n - 1) * (W + G) + W / 2} 128 ${6 + (W + G) + W / 2} 128 ${6 + (W + G) + W / 2} ${top + H + 8}m-7 9l7-9 7 9`}
            fill="none"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <text className="lt fill-margin font-hand" x={VW / 2} y="132" textAnchor="middle" fontSize="23" fontWeight="700">
            {s.loop}
          </text>
        </>
      )}
    </svg>
  );
}

function Tree({ s }: { s: Extract<SchemeT, { type: "tree" }> }) {
  const VW = 720, cx = VW / 2, n = s.kids.length;
  const colW = VW / n;
  return (
    <svg viewBox={`0 0 ${VW} 210`} className="block h-auto w-full min-w-[560px]" role="img" aria-label={`${s.root}: ${s.kids.map((k) => k.t).join(", ")}`}>
      <ellipse className="sb stroke-pen" cx={cx} cy="36" rx="120" ry="28" fill="var(--hl-soft)" strokeWidth="2.8" />
      <text className="st fill-pen font-hand" x={cx} y="45" textAnchor="middle" fontSize="26" fontWeight="700">
        {s.root}
      </text>
      {s.kids.map((k, i) => {
        const x = colW * i + colW / 2;
        return (
          <g key={k.t}>
            <path className="sa stroke-pen" d={`M${cx + (x - cx) * 0.25} 62 Q ${(cx + x) / 2} 96 ${x} 112`} fill="none" strokeWidth="2.4" strokeLinecap="round" />
            <rect className="sb stroke-pen" x={x - colW / 2 + 10} y="112" width={colW - 20} height="42" rx="10" fill="var(--card)" strokeWidth="2.4" />
            <text className="st fill-pen font-hand" x={x} y="140" textAnchor="middle" fontSize="22" fontWeight="700">
              {k.t}
            </text>
            {k.sub && (
              <text className="st fill-ink-2 font-hand" x={x} y="186" textAnchor="middle" fontSize="20" fontWeight="600">
                {k.sub}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}

/* Самоперевірка після конспекту: три питання, усе з першої спроби — +1 бонусний бал */
function Quick({ l }: { l: Lesson }) {
  const QUICK = l.quick;
  const [ans, setAns] = useState<(number | null)[]>(QUICK.map(() => null));
  const [who, setWhoState] = useState(whoFor(l.grade));
  const [sent, setSent] = useStored<boolean>(`v2:${l.id}:quick-bonus`, false);
  const [failed, setFailed] = useStored<boolean>(`v2:${l.id}:quick-failed`, false);
  const done = ans.every((a) => a !== null);
  const ok = QUICK.filter((q, i) => ans[i] === q.ok).length;
  const perfect = done && ok === QUICK.length && !failed;
  useEffect(() => {
    if (done && ok < QUICK.length && !failed) setFailed(true);
  }, [done, ok, failed, setFailed, QUICK.length]);

  const claim = async () => {
    if (!who || sent) return;
    await sendResult({
      ts: new Date().toISOString(), testId: `${l.grade}-k${l.n}`, test: `Конспект ${l.n}: самоперевірка`, kind: "bonus", cls: who.cls, name: who.name,
      attempt: 1, score: ok, total: QUICK.length, grade12: grade12(ok, QUICK.length), violations: 0, durationSec: 0, note: "🎁 +1 бонус за конспект", wrong: "",
    });
    setSent(true);
  };

  return (
    <div className="mt-8 rounded-[22px] border-2 border-ink bg-card p-4 shadow-[6px_6px_0_var(--grid)] sm:p-5">
      <h3 className="m-0 flex flex-wrap items-baseline gap-x-3 text-[21px] font-bold">
        Перевір себе
        <span className="font-hand text-[25px] text-ok">усе правильно з першого разу — +1 бонусний бал</span>
      </h3>
      <ol className="m-0 mt-3 list-none space-y-3 p-0">
        {QUICK.map((q, i) => (
          <li key={q.q}>
            <p className="m-0 text-[17px] font-semibold">
              {i + 1}. {q.q}
            </p>
            <div className="mt-1.5 flex flex-wrap gap-2">
              {q.opts.map((o, j) => {
                const chosen = ans[i] === j;
                const locked = ans[i] !== null;
                const right = j === q.ok;
                return (
                  <motion.button
                    key={o}
                    disabled={locked}
                    whileTap={{ scale: 0.96 }}
                    animate={chosen && !right ? { x: [0, -5, 5, -3, 0] } : {}}
                    onClick={() => setAns((a) => a.map((x, k) => (k === i ? j : x)))}
                    className={`min-h-11 rounded-xl border-2 px-3 text-[16px] font-semibold ${
                      locked && right ? "border-ok bg-ok-soft text-ok" : chosen ? "border-bad bg-bad-soft text-bad" : locked ? "border-line text-ink-2" : "border-line bg-card hover:border-pen"
                    }`}
                  >
                    {o}
                  </motion.button>
                );
              })}
            </div>
          </li>
        ))}
      </ol>
      <AnimatePresence>
        {done && (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className={`mt-4 rounded-xl p-3.5 ${ok === QUICK.length ? "bg-ok-soft" : "bg-bad-soft"}`}>
            {perfect ? (
              sent ? (
                <p className="m-0 font-semibold text-ok">{LIVE ? "Бонус записано — учитель побачить його в таблиці." : "Бонус зараховано. (У перегляді поза сайтом нічого не надсилається.)"}</p>
              ) : who ? (
                <div className="flex flex-wrap items-center gap-3">
                  <span className="font-hand text-[30px] font-bold text-ok">+1 бал!</span>
                  <Btn kind="ok" onClick={claim}>
                    Записати бонус: {who.name}, {who.cls}
                  </Btn>
                </div>
              ) : (
                <div>
                  <p className="m-0 mb-2 font-semibold text-ok">Усе правильно! Напиши, хто ти, щоб учитель зарахував бонус.</p>
                  <Identity grade={l.grade} onDone={setWhoState} />
                </div>
              )
            ) : (
              <div className="flex flex-wrap items-center gap-3">
                <p className={`m-0 font-semibold ${ok === QUICK.length ? "text-ok" : "text-bad"}`}>
                  {ok === QUICK.length ? "Тепер усе правильно! Бонус дають лише за першу спробу, але повторити було корисно." : `Правильно ${ok} з ${QUICK.length}. Бонус — лише з першої спроби, але повторити корисно.`}
                </p>
                <Btn kind="ghost" onClick={() => setAns(QUICK.map(() => null))}>
                  Ще раз
                </Btn>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
