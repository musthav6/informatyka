import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { whoFor, grade12, LIVE, prefetchBoards, sendResult, type Who } from "../lib/net";
import { load, save } from "../lib/util";
import { Identity } from "./Identity";
import { Leaders, type Me } from "./Leaders";
import { Arrow, Btn, PenCheck, PenCross } from "./ui";

type QB =
  | { type: "single"; q: string; opts: string[]; ok: string; x: string }
  | { type: "order"; q: string; items: string[]; x: string }
  | { type: "sort"; q: string; groups: string[]; items: [string, string][]; x: string };
type Q = QB & { slot: number }; // slot — номер слота в тесті (як у «Неправильні №»)
// відповідь учня й правильна — текстом, для докладного PDF-звіту вчителя
type OnAnswer = (ok: boolean, mine: string, correct: string) => void;

const shuffle = <T,>(a: T[]) => {
  const r = a.slice();
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function parse(v: any): QB | null {
  if (Array.isArray(v)) return { type: "single", q: v[0], opts: shuffle(v[1] as string[]), ok: v[1][0], x: v[2] || "" };
  if ("tf" in v) return { type: "single", q: v.q, opts: ["Так", "Ні"], ok: v.tf ? "Так" : "Ні", x: v.x || "" };
  if (v.type === "order") return { type: "order", q: v.q, items: v.items, x: v.x || "" };
  if (v.type === "sort") return { type: "sort", q: v.q, groups: v.groups, items: v.items, x: v.x || "" };
  return null; // spot, keys, probe — схеми інтерфейсу є лише в тренажері на старому рушії
}

type Phase = "intro" | "run" | "done";

/* Тренажер уроку — ті самі питання й варіанти, що на сайті; результат іде в ту саму таблицю */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function Trainer({ test: TEST, board }: { test: any; board: string[] }) {
  const [who, setWhoState] = useState<Who | null>(whoFor(TEST.grade));
  const [phase, setPhase] = useState<Phase>("intro");
  const [qs, setQs] = useState<Q[]>([]);
  const [i, setI] = useState(0);
  const [res, setRes] = useState<boolean[]>([]);
  const [answered, setAnswered] = useState(false);
  const [viol, setViol] = useState(0);
  const [me, setMe] = useState<Me | null>(null);
  const started = useRef(0);
  const det = useRef<(string | number | null)[][]>([]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const usable = (TEST.slots as any[][]).filter((s) => s.some((v) => parse(v))).length;
  const attKey = who ? `v2:att:${TEST.id}:${who.cls}:${who.name.toLowerCase()}` : "";

  // Вихід з вкладки під час тесту — фіксуємо, як і на сайті
  useEffect(() => {
    if (phase !== "run") return;
    const on = () => document.visibilityState === "hidden" && setViol((v) => v + 1);
    document.addEventListener("visibilitychange", on);
    return () => document.removeEventListener("visibilitychange", on);
  }, [phase]);

  const begin = () => {
    const qs: Q[] = [];
    (TEST.slots as unknown[][]).forEach((s, si) => {
      const ok = s.map(parse).filter(Boolean) as QB[];
      if (ok.length) qs.push({ ...ok[Math.floor(Math.random() * ok.length)], slot: si + 1 });
    });
    det.current = [];
    setQs(qs);
    setI(0);
    setRes([]);
    setAnswered(false);
    setViol(0);
    started.current = Date.now();
    setPhase("run");
    if (who) prefetchBoards(board, who.cls); // поки учень відповідає, таблиця лідерів уже вантажиться
  };

  const answer: OnAnswer = (ok, mine, correct) => {
    det.current.push([qs[i].slot, qs[i].q, mine, correct, ok ? 1 : 0]);
    setRes((r) => [...r, ok]);
    setAnswered(true);
  };

  const next = async () => {
    if (i < qs.length - 1) {
      setI(i + 1);
      setAnswered(false);
      return;
    }
    const score = res.filter(Boolean).length;
    const total = qs.length;
    const sec = Math.round((Date.now() - started.current) / 1000);
    const att = load<number>(attKey, 0) + 1;
    save(attKey, att);
    setMe({ name: who!.name, score, total, min: Math.round(sec / 6) / 10, first: att === 1 });
    setPhase("done");
    await sendResult({
      ts: new Date().toISOString(), testId: TEST.id, test: TEST.title, kind: TEST.kind, cls: who!.cls, name: who!.name, attempt: att,
      score, total, grade12: grade12(score, total), violations: viol, durationSec: sec, note: "сторінка уроку v2",
      wrong: res.map((ok, k) => (ok ? "" : String(qs[k].slot))).filter(Boolean).join(", "),
      details: JSON.stringify(det.current),
    });
  };

  if (!who || phase === "intro")
    return (
      <div className="rounded-[22px] border-2 border-ink bg-card p-4 shadow-[6px_6px_0_var(--grid)] sm:p-6">
        <h3 className="m-0 text-[22px] font-bold">{TEST.title}</h3>
        <p className="m-0 mt-1 text-[16px] text-ink-2">
          {usable} питань, близько 10 хвилин. Відповідь перевіряється одразу. Не виходь з вкладки — це бачить учитель. Робота для самостійного виконання. Не списуй.
        </p>
        {usable < TEST.slots.length && (
          <p className="m-0 mt-2 text-[15px] text-ink-2">
            Ще {TEST.slots.length - usable} завдань із клацанням по вікну програми — у{" "}
            <a className="font-semibold text-pen underline underline-offset-4" href={`../test.html?t=${TEST.id}`}>
              повному тренажері
            </a>
            . Пройти можна будь-який із двох.
          </p>
        )}
        {!LIVE && <p className="m-0 mt-2 rounded-lg bg-hl-soft px-3 py-1.5 text-[15px]">Це перегляд поза сайтом: результат нікуди не надсилається, таблиця лідерів — зразок.</p>}
        <div className="mt-4">
          {who ? (
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-[17px]">
                Ти — <strong>{who.name}</strong>, {who.cls}
              </span>
              <Btn onClick={begin}>
                Почати тренажер <Arrow className="h-5 w-5" />
              </Btn>
              <button onClick={() => setWhoState(null)} className="min-h-11 text-[15px] text-ink-2 underline underline-offset-4">
                Це не я
              </button>
            </div>
          ) : (
            <Identity cta="Далі" grade={TEST.grade} onDone={(w) => setWhoState(w)} />
          )}
        </div>
      </div>
    );

  if (phase === "done" && me)
    return (
      <div className="space-y-6">
        <div className="rounded-[22px] border-2 border-ink bg-card p-4 shadow-[6px_6px_0_var(--grid)] sm:p-6">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <motion.span initial={{ scale: 0.4, rotate: -10, opacity: 0 }} animate={{ scale: 1, rotate: -3, opacity: 1 }} transition={{ type: "spring", stiffness: 260, damping: 14 }} className="font-hand text-[64px] font-bold leading-none text-pen">
              {me.score} з {me.total}
            </motion.span>
            <div className="text-[17px]">
              <p className="m-0 font-semibold">{me.score === me.total ? "Без жодної помилки!" : `Помилок: ${me.total - me.score}`}</p>
              <p className="m-0 text-ink-2">
                Час: {String(me.min).replace(".", ",")} хв{viol ? ` · виходів із вкладки: ${viol}` : ""}
              </p>
              {!me.first && <p className="m-0 text-ink-2">Це повторна спроба — у таблиці лідерів рахується лише перша.</p>}
            </div>
            <Btn kind="ghost" onClick={begin} className="ml-auto">
              Пройти ще раз
            </Btn>
          </div>
          {res.some((r) => !r) && (
            <p className="m-0 mt-3 text-[15px] text-ink-2">
              Помилки в питаннях: {res.map((ok, k) => (ok ? null : k + 1)).filter(Boolean).join(", ")}. Повтори ці місця в конспекті.
            </p>
          )}
        </div>
        <Leaders cls={who.cls} me={me} board={board} testId={TEST.id} />
      </div>
    );

  const q = qs[i];
  return (
    <div className="rounded-[22px] border-2 border-ink bg-card p-4 shadow-[6px_6px_0_var(--grid)] sm:p-6">
      <div className="flex flex-wrap gap-1" aria-label="Прогрес">
        {qs.map((_, k) => (
          <span key={k} className={`h-2.5 flex-1 rounded-full ${k < res.length ? (res[k] ? "bg-ok" : "bg-bad") : k === i ? "bg-pen" : "bg-grid"}`} />
        ))}
      </div>
      <p className="m-0 mt-4 font-hand text-[25px] font-bold leading-none text-pen">
        питання {i + 1} з {qs.length}
      </p>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={i} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.2 }}>
          <h3 className="m-0 mt-2 text-[21px] font-bold leading-snug">{q.q}</h3>
          <div className="mt-4">
            {q.type === "single" && <Single q={q} onAnswer={answer} />}
            {q.type === "order" && <Order q={q} onAnswer={answer} />}
            {q.type === "sort" && <Sort q={q} onAnswer={answer} />}
          </div>
          {answered && (
            <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="mt-4 flex flex-wrap items-center gap-3">
              <p className={`m-0 flex-1 rounded-xl px-3 py-2 text-[16px] ${res[i] ? "bg-ok-soft" : "bg-bad-soft"}`}>
                <strong className={res[i] ? "text-ok" : "text-bad"}>{res[i] ? "Правильно. " : "Неправильно. "}</strong>
                {q.x}
              </p>
              <Btn onClick={next}>
                {i < qs.length - 1 ? "Далі" : "Завершити"} <Arrow className="h-5 w-5" />
              </Btn>
            </motion.div>
          )}
        </motion.div>
      </AnimatePresence>
      {viol > 0 && <p className="m-0 mt-3 text-[14px] font-semibold text-bad">Вихід із вкладки зафіксовано: {viol}</p>}
    </div>
  );
}

function Single({ q, onAnswer }: { q: Extract<Q, { type: "single" }>; onAnswer: OnAnswer }) {
  const [pick, setPick] = useState<string | null>(null);
  return (
    <div className="grid gap-2">
      {q.opts.map((o) => {
        const locked = pick !== null;
        const right = o === q.ok;
        const chosen = pick === o;
        return (
          <motion.button
            key={o}
            disabled={locked}
            whileTap={{ scale: 0.98 }}
            animate={chosen && !right ? { x: [0, -6, 6, -3, 0] } : {}}
            onClick={() => {
              setPick(o);
              onAnswer(right, o, q.ok);
            }}
            className={`flex min-h-12 items-center gap-3 rounded-xl border-2 px-3.5 py-2 text-left text-[17px] ${
              locked && right ? "border-ok bg-ok-soft" : chosen ? "border-bad bg-bad-soft" : locked ? "border-line text-ink-2" : "border-line hover:border-pen"
            }`}
          >
            <span className="flex-1">{o}</span>
            {locked && right && <PenCheck className="h-7 w-7 shrink-0 text-ok" />}
            {chosen && !right && <PenCross className="h-6 w-6 shrink-0 text-bad" />}
          </motion.button>
        );
      })}
    </div>
  );
}

function Order({ q, onAnswer }: { q: Extract<Q, { type: "order" }>; onAnswer: OnAnswer }) {
  const mix = useMemo(() => {
    let m = shuffle(q.items.map((_, k) => k));
    if (m.every((v, k) => v === k)) m = m.reverse();
    return m;
  }, [q]);
  const [picked, setPicked] = useState<number[]>([]);
  const [done, setDone] = useState(false);
  const pool = mix.filter((k) => !picked.includes(k));
  return (
    <LayoutGroup id={q.q}>
      <p className="m-0 mb-2 text-[15px] text-ink-2">Торкайся карток по черзі — від першого етапу до останнього.</p>
      <div className="grid gap-3 min-[800px]:grid-cols-2">
        <ul className="m-0 flex min-h-12 list-none flex-col gap-2 rounded-xl border-2 border-dashed border-line p-2">
          {pool.map((k) => (
            <motion.li key={k} layoutId={`t-${k}`} layout="position">
              <button disabled={done} onClick={() => setPicked((p) => [...p, k])} className="w-full rounded-lg border-2 border-line bg-card px-3 py-2 text-left text-[16px] hover:border-pen">
                {q.items[k]}
              </button>
            </motion.li>
          ))}
        </ul>
        <ol className="m-0 flex list-none flex-col gap-2 p-0">
          {picked.map((k, pos) => (
            <motion.li key={k} layoutId={`t-${k}`} layout="position" className="flex items-center gap-2">
              <span className="w-7 font-hand text-[24px] font-bold text-pen">{pos + 1}</span>
              <button
                disabled={done}
                onClick={() => setPicked((p) => p.filter((x) => x !== k))}
                className={`flex-1 rounded-lg border-2 px-3 py-2 text-left text-[16px] ${done ? (k === pos ? "border-ok bg-ok-soft" : "border-bad bg-bad-soft") : "border-pen bg-pen-soft"}`}
              >
                {q.items[k]}
              </button>
            </motion.li>
          ))}
        </ol>
      </div>
      {!done && (
        <Btn
          className="mt-3"
          disabled={picked.length < q.items.length}
          onClick={() => {
            setDone(true);
            onAnswer(picked.every((v, k) => v === k), picked.map((k) => q.items[k]).join(" → "), q.items.join(" → "));
          }}
        >
          Відповісти
        </Btn>
      )}
    </LayoutGroup>
  );
}

function Sort({ q, onAnswer }: { q: Extract<Q, { type: "sort" }>; onAnswer: OnAnswer }) {
  const items = useMemo(() => shuffle(q.items), [q]);
  const [ans, setAns] = useState<Record<string, string>>({});
  const [done, setDone] = useState(false);
  return (
    <div>
      <ul className="m-0 list-none space-y-2 p-0">
        {items.map(([t, g]) => (
          <li key={t} className={`flex flex-wrap items-center gap-2 rounded-xl border-2 px-3 py-1.5 ${done ? (ans[t] === g ? "border-ok bg-ok-soft" : "border-bad bg-bad-soft") : "border-line"}`}>
            <span className="min-w-[160px] flex-1 text-[16px] font-semibold">{t}</span>
            {q.groups.map((gr) => (
              <button
                key={gr}
                disabled={done}
                aria-pressed={ans[t] === gr}
                onClick={() => setAns((a) => ({ ...a, [t]: gr }))}
                className={`min-h-10 rounded-lg border-2 px-3 text-[15px] font-semibold ${ans[t] === gr ? "border-pen bg-pen text-paper" : "border-line bg-card"}`}
              >
                {gr}
              </button>
            ))}
          </li>
        ))}
      </ul>
      {!done && (
        <Btn
          className="mt-3"
          disabled={Object.keys(ans).length < items.length}
          onClick={() => {
            setDone(true);
            onAnswer(items.every(([t, g]) => ans[t] === g), items.map(([t]) => `${t} → ${ans[t]}`).join("; "), items.map(([t, g]) => `${t} → ${g}`).join("; "));
          }}
        >
          Відповісти
        </Btn>
      )}
    </div>
  );
}
