import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState, type ReactNode } from "react";
import { MAP14, MAP15, MindMap, type Reveal } from "../demos/MindMap";
import type { Lesson } from "../lessons";
import type { Step } from "../lib/repo";
import { Checks } from "./Tasks";
import { Rich, useStored } from "../lib/util";
import { Arrow, Btn, Fold, PenCheck, SectionHead, Segmented } from "./ui";

type Feature = "file" | "title" | "goal" | "props" | "form" | "model" | "style" | "check" | "saved";
// Що з'являється в документі після кожного кроку (комп'ютер / телефон)
const PC_FEAT: Feature[][] = [["file"], ["title"], ["goal"], ["props"], ["form"], ["model"], ["style"], ["check"], ["saved"]];
const PH_FEAT: Feature[][] = [["file", "title"], ["goal"], ["props"], ["form"], ["model"], ["style"], ["check", "saved"]];

export function Practice({ l }: { l: Lesson }) {
  const PRACTICE = l.prac;
  const NOTEBOOK = l.notebook;
  const key = `v2:${l.id}`;
  const [mode, setMode] = useStored<"pc" | "phone" | "book">(`${key}:mode`, "pc");
  const [cur, setCur] = useStored<number>(`${key}:pc:cur`, 0);
  const [done, setDone] = useStored<number[]>(`${key}:pc:done`, []);
  const [phDone, setPhDone] = useStored<number[]>(`${key}:ph:done`, []);
  const [list, setList] = useStored<boolean>("v2:view", false);

  const feats = new Set<Feature>((mode === "pc" ? done.map((i) => PC_FEAT[i]) : phDone.map((i) => PH_FEAT[i])).flat().filter(Boolean));
  const steps = PRACTICE.pc.steps;
  const safeCur = Math.min(Math.max(0, cur), steps.length - 1);
  const fileName = (PRACTICE.goal.match(/Файл — ([^.\s]+)/) || [])[1] || "";

  return (
    <div>
      <SectionHead title="Практична робота">
        Обери, де виконуватимеш. На комп'ютері й телефоні — «{PRACTICE.title.replace(/^Робота за комп'ютером\. /, "")}»{fileName && <>, файл <span className="typed">{fileName}</span></>}. У зошиті — письмові завдання. Оцінюється однаково, на 12 балів.
      </SectionHead>

      <Segmented
        id="mode"
        label="Де працюєш"
        value={mode}
        onChange={setMode}
        options={[
          { value: "pc", label: "Комп'ютер" },
          { value: "phone", label: "Телефон" },
          { value: "book", label: "Зошит" },
        ]}
      />

      <div className="mt-5 grid gap-6 min-[1000px]:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] min-[1000px]:items-start">
        <div className="space-y-4">
          {mode === "pc" ? (
            <>
              {PRACTICE.pc.note && <p className="m-0 text-[16px] text-ink-2"><Rich text={PRACTICE.pc.note} /></p>}
              <Fold title="Перш ніж почати: миша, клавіші, куди зберігати" icon={<PinIcon />}>
                <ul className="m-0 list-disc space-y-2.5 pl-5 text-[16px] marker:text-pen">
                  {PRACTICE.pc.prep.map((t) => (
                    <li key={t}>
                      <Rich text={t} />
                    </li>
                  ))}
                </ul>
              </Fold>
              {list ? (
                <StepList steps={steps} done={done} setDone={setDone} />
              ) : (
                <Stepper steps={steps} cur={safeCur} setCur={setCur} done={done} setDone={setDone} />
              )}
              <button onClick={() => setList(!list)} className="min-h-11 font-semibold text-pen underline decoration-2 underline-offset-4">
                {list ? "Показувати по одному кроку" : "Показати всі кроки списком"}
              </button>
              <Fold title="Якщо щось не виходить" icon={<HelpIcon />}>
                <dl className="m-0 space-y-3 text-[16px]">
                  {PRACTICE.pc.trouble.map(([q, a]) => (
                    <div key={q}>
                      <dt className="font-bold">{q}</dt>
                      <dd className="m-0 mt-0.5">
                        <Rich text={a} />
                      </dd>
                    </div>
                  ))}
                </dl>
              </Fold>
            </>
          ) : mode === "phone" ? (
            <PhoneList note={PRACTICE.phone.note} steps={PRACTICE.phone.steps} done={phDone} setDone={setPhDone} />
          ) : (
            <Notebook nb={NOTEBOOK} />
          )}
        </div>

        <aside className="space-y-4 min-[1000px]:sticky min-[1000px]:top-[84px]">
          {mode === "book" ? (
            <Criteria items={NOTEBOOK.criteria} />
          ) : (
            <>
              {l.preview === "doc13" && <DocPreview f={feats} />}
              {(l.preview === "map14" || l.preview === "map15") && <MapPreview which={l.preview} pc={mode === "pc"} done={mode === "pc" ? done : phDone} />}
              <Criteria items={PRACTICE.criteria} />
            </>
          )}
        </aside>
      </div>
      <p className="m-0 mt-6 text-center font-hand text-[22px] font-bold text-ink-2">Робота для самостійного виконання. Не списуй.</p>
    </div>
  );
}

/* ---------- По одному кроку ---------- */

const slide = {
  enter: (d: number) => ({ x: d * 36, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (d: number) => ({ x: -d * 36, opacity: 0 }),
};

function Stepper({ steps, cur, setCur, done, setDone }: { steps: Step[]; cur: number; setCur: (n: number) => void; done: number[]; setDone: (f: (d: number[]) => number[]) => void }) {
  const n = steps.length;
  const step = steps[cur];
  const [dir, setDir] = useState(1);
  const [how, setHow] = useState(false);
  useEffect(() => setHow(false), [cur]);
  const goTo = (i: number) => {
    if (i < 0 || i >= n) return;
    setDir(i > cur ? 1 : -1);
    setCur(i);
  };
  const finish = () => {
    setDone((d) => (d.includes(cur) ? d : [...d, cur]));
    if (cur < n - 1) goTo(cur + 1);
  };
  const allDone = done.length >= n;

  return (
    <div className="rounded-[22px] border-2 border-ink bg-card p-4 shadow-[6px_6px_0_var(--grid)] sm:p-5">
      <div className="flex flex-wrap gap-1.5" aria-label="Кроки">
        {steps.map((_, i) => {
          const d = done.includes(i);
          const on = i === cur;
          return (
            <button
              key={i}
              onClick={() => goTo(i)}
              aria-current={on ? "step" : undefined}
              aria-label={`Крок ${i + 1}${d ? ", виконано" : ""}`}
              className={`grid h-10 w-10 place-items-center rounded-full border-2 font-hand text-[23px] font-bold leading-none transition-colors ${
                d ? "border-ok bg-ok-soft text-ok" : on ? "border-pen bg-pen text-paper" : "border-line text-ink-2 hover:border-pen"
              } ${on && d ? "ring-2 ring-pen ring-offset-2 ring-offset-card" : ""}`}
            >
              {d ? <PenCheck className="h-6 w-6" /> : i + 1}
            </button>
          );
        })}
      </div>

      <div className="relative mt-4 min-h-[150px] overflow-hidden">
        <AnimatePresence mode="wait" custom={dir} initial={false}>
          <motion.div key={cur} custom={dir} variants={slide} initial="enter" animate="center" exit="exit" transition={{ duration: 0.2 }}>
            <p className="m-0 font-hand text-[25px] font-bold leading-none text-pen">
              крок {cur + 1} з {n}
            </p>
            <p className="m-0 mt-2 text-[21px] font-semibold leading-snug sm:text-[22px]">
              <Rich text={step.t} />
            </p>
            {step.how && (
              <div className="mt-3">
                <button
                  onClick={() => setHow(!how)}
                  aria-expanded={how}
                  className="min-h-11 rounded-xl border-2 border-dashed border-pen px-3 py-1.5 text-left text-[16px] font-semibold text-pen"
                >
                  {how ? "Сховати підказку" : "Не знаю, як це зробити — показати"}
                </button>
                <AnimatePresence initial={false}>
                  {how && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                      <ul className="m-0 mt-3 list-disc space-y-2 pl-5 text-[17px] marker:text-pen">
                        {step.how.map((h) => (
                          <li key={h}>
                            <Rich text={h} />
                          </li>
                        ))}
                      </ul>
                      {step.hint && (
                        <p className="m-0 mt-3 rounded-xl bg-hl-soft px-3 py-2 text-[16px]">
                          <strong>Підказка.</strong> <Rich text={step.hint} />
                        </p>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <Btn kind="ghost" onClick={() => goTo(cur - 1)} disabled={cur === 0}>
          <Arrow dir="left" className="h-5 w-5" /> Назад
        </Btn>
        <Btn kind={cur === n - 1 ? "ok" : "pen"} onClick={finish}>
          {cur === n - 1 ? "Зробив, усе готово" : "Зробив, далі"} {cur < n - 1 && <Arrow className="h-5 w-5" />}
        </Btn>
        {done.length > 0 && (
          <button onClick={() => { setDone(() => []); goTo(0); }} className="ml-auto min-h-11 px-1 text-[15px] text-ink-2 underline underline-offset-4">
            Скинути галочки
          </button>
        )}
      </div>
      <AnimatePresence>
        {allDone && (
          <motion.p initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="m-0 mt-3 rounded-xl bg-ok-soft px-3 py-2 font-semibold text-ok">
            Усі кроки виконано. Збережи файл і покажи роботу вчителеві.
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ---------- Усі кроки списком ---------- */

function StepList({ steps, done, setDone }: { steps: Step[]; done: number[]; setDone: (f: (d: number[]) => number[]) => void }) {
  return (
    <ol className="m-0 list-none space-y-2 p-0">
      {steps.map((s, i) => {
        const d = done.includes(i);
        return (
          <li key={i} className={`rounded-2xl border-2 p-3 ${d ? "border-ok bg-ok-soft" : "border-line bg-card"}`}>
            <div className="flex gap-3">
              <CheckBtn on={d} label={`Крок ${i + 1}`} onClick={() => setDone((x) => (x.includes(i) ? x.filter((y) => y !== i) : [...x, i]))} />
              <div className="flex-1">
                <p className="m-0 text-[17px] font-semibold">
                  <span className="mr-1 font-hand text-[22px] text-pen">{i + 1}.</span>
                  <Rich text={s.t} />
                </p>
                {s.how && (
                  <details className="mt-1">
                    <summary className="min-h-9 cursor-pointer py-1 text-[15px] font-semibold text-pen">Як саме?</summary>
                    <ul className="m-0 mt-1 list-disc space-y-1.5 pl-5 text-[16px] marker:text-pen">
                      {s.how.map((h) => (
                        <li key={h}>
                          <Rich text={h} />
                        </li>
                      ))}
                    </ul>
                    {s.hint && (
                      <p className="m-0 mt-2 rounded-xl bg-hl-soft px-3 py-2 text-[15px]">
                        <strong>Підказка.</strong> <Rich text={s.hint} />
                      </p>
                    )}
                  </details>
                )}
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

function PhoneList({ note, steps, done, setDone }: { note: string; steps: Step[]; done: number[]; setDone: (f: (d: number[]) => number[]) => void }) {
  return (
    <div className="rounded-[22px] border-2 border-ink bg-card p-4 shadow-[6px_6px_0_var(--grid)] sm:p-5">
      {note && <p className="m-0 text-[16px] text-ink-2"><Rich text={note} /></p>}
      <ol className="m-0 mt-3 list-none space-y-2 p-0">
        {steps.map((st, i) => {
          const d = done.includes(i);
          return (
            <li key={i} className="flex items-start gap-3">
              <CheckBtn on={d} label={`Крок ${i + 1}`} onClick={() => setDone((x) => (x.includes(i) ? x.filter((y) => y !== i) : [...x, i]))} />
              <p className={`m-0 pt-1.5 text-[17px] ${d ? "text-ink-2" : ""}`}>
                <span className="mr-1 font-hand text-[22px] font-bold text-pen">{i + 1}.</span>
                <Rich text={st.t} />
              </p>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function CheckBtn({ on, label, onClick }: { on: boolean; label: string; onClick: () => void }) {
  return (
    <button
      role="checkbox"
      aria-checked={on}
      aria-label={label}
      onClick={onClick}
      className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl border-2 ${on ? "border-ok bg-card text-ok" : "border-line bg-card"}`}
    >
      {on && <PenCheck className="h-7 w-7" />}
    </button>
  );
}

/* ---------- «Що має вийти»: документ росте разом із галочками ---------- */

function Block({ show, children }: { show: boolean; children: ReactNode }) {
  return (
    <AnimatePresence initial={false}>
      {show && (
        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.3 }} className="overflow-hidden">
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function DocPreview({ f }: { f: Set<Feature> }) {
  const st = f.has("style");
  const th = `border border-[#9aa6b8] px-2 py-1 text-left ${st ? "bg-[#dce6f4] font-bold" : "font-normal"}`;
  const td = "border border-[#9aa6b8] px-2 py-1";
  const h = "m-0 mt-3 text-[15px] font-bold text-[#2f5496]";
  const empty = f.size === 0;

  return (
    <figure className="m-0">
      <figcaption className="mb-2 font-hand text-[26px] font-bold leading-none text-pen">Що має вийти</figcaption>
      <div className="overflow-hidden rounded-2xl border-2 border-ink bg-[#e9ecf1] shadow-[6px_6px_0_var(--grid)]">
        <div className="flex items-center gap-2 bg-[#2b579a] px-3 py-1.5 text-[14px] text-white">
          <span className="grid h-5 w-5 place-items-center rounded-[4px] bg-white text-[12px] font-black text-[#2b579a]" aria-hidden>
            W
          </span>
          <span className="truncate font-semibold">{f.has("file") ? "Вибір_Прізвище.docx" : "Документ1"}</span>
          <AnimatePresence>
            {f.has("saved") && (
              <motion.span initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="ml-auto rounded bg-white/20 px-1.5 text-[13px]">
                збережено
              </motion.span>
            )}
          </AnimatePresence>
        </div>
        <div className="flex gap-3 border-b border-[#cfd5de] bg-[#f6f7f9] px-3 py-1 text-[13px] text-[#4a5160]" aria-hidden>
          <span>Файл</span>
          <span className="font-semibold text-[#2b579a]">Основне</span>
          <span>Вставлення</span>
          <span className="hidden sm:inline">Конструктор таблиць</span>
        </div>
        <div className="max-h-[520px] overflow-auto p-3 sm:p-4">
          <div className="mx-auto min-h-[240px] max-w-[460px] bg-white px-4 py-4 text-[13px] leading-snug text-[#1d1d1f] shadow-[0_1px_4px_rgba(0,0,0,.18)] sm:px-6">
            {empty && <p className="m-0 mt-16 text-center font-hand text-[22px] text-[#8a93a6]">Тут з'являтиметься твій документ — став галочки біля кроків.</p>}
            <Block show={f.has("title")}>
              <p className="m-0 border-b border-[#2f5496]/40 pb-1 text-[19px] font-light tracking-tight text-[#1d1d1f]">Інформаційна модель: смартфон для навчання</p>
            </Block>
            <Block show={f.has("goal")}>
              <p className={h}>1. Мета</p>
              <p className="m-0 mt-1">Вибрати смартфон для навчання, який коштує не більше 8000 грн.</p>
            </Block>
            <Block show={f.has("props")}>
              <p className={h}>2. Істотні й неістотні властивості</p>
              <table className="mt-1.5 w-full border-collapse">
                <thead>
                  <tr>
                    <th className={th}>Істотні</th>
                    <th className={th}>Неістотні</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    ["ціна", "колір коробки"],
                    ["обсяг пам'яті", "назва магазину"],
                    ["батарея", "ім'я продавця"],
                    ["розмір екрана", "мелодія дзвінка"],
                    ["камера", "наліпки в комплекті"],
                  ].map(([a, b]) => (
                    <tr key={a}>
                      <td className={td}>{a}</td>
                      <td className={td}>{b}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Block>
            <Block show={f.has("form")}>
              <p className={h}>3. Форма подання</p>
              <p className="m-0 mt-1">Таблична — щоб порівняти смартфони за однаковими властивостями.</p>
            </Block>
            <Block show={f.has("model")}>
              <p className={h}>4. Модель</p>
              <div className="overflow-x-auto">
                <table className="mt-1.5 w-full border-collapse whitespace-nowrap">
                  <thead>
                    <tr>
                      {["Властивість", "Смартфон А", "Смартфон Б", "Смартфон В"].map((x) => (
                        <th key={x} className={th}>
                          {x}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      ["Ціна, грн", "7500", "9200", "6800"],
                      ["Пам'ять, ГБ", "128", "256", "64"],
                      ["Батарея, мА·год", "5000", "4500", "5000"],
                      ["Камера, Мп", "50", "108", "13"],
                    ].map((r) => (
                      <tr key={r[0]}>
                        {r.map((c, i) => (
                          <td key={i} className={`${td} ${i ? "text-right tabular-nums" : ""}`}>
                            {c}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Block>
            <Block show={f.has("check")}>
              <p className={h}>5. Перевірка</p>
              <p className="m-0 mt-1">
                Смартфон Б не підходить — дорожчий за 8000 грн. З А і В обираю А: більше пам'яті й краща камера за ту саму батарею. Модель допомогла
                вибрати, отже, вона досягає мети.
              </p>
            </Block>
          </div>
        </div>
      </div>
    </figure>
  );
}

function Notebook({ nb: NOTEBOOK }: { nb: Lesson["notebook"] }) {
  return (
    <div className="space-y-4">
      <div className="paper rounded-[22px] border-2 border-ink p-4 shadow-[6px_6px_0_var(--grid)] sm:p-5">
        <p className="m-0 text-[16px] text-ink-2">Виконай письмово завдання з конспекту. Потім перевір себе тут і покажи зошит учителеві.</p>
        <ol className="m-0 mt-3 list-none space-y-3 p-0">
          {NOTEBOOK.tasks.map((t) => {
            const [n, ...rest] = t.split(". ");
            return (
              <li key={t} className="rounded-xl bg-card p-3 text-[17px] shadow-[var(--shadow)]">
                <span className="font-hand text-[24px] font-bold text-pen">{n}. </span>
                {rest.join(". ")}
              </li>
            );
          })}
        </ol>
      </div>
      <Fold title="Виконав у зошиті? Перевір себе тут">
        <Checks checks={NOTEBOOK.checks} />
      </Fold>
    </div>
  );
}

function Criteria({ items }: { items: [string, number][] }) {
  const total = items.reduce((a, [, b]) => a + b, 0);
  return (
    <div className="rounded-2xl border-2 border-line bg-card p-3 sm:p-4">
      <p className="m-0 font-bold">Критерії оцінювання</p>
      <table className="mt-2 w-full border-collapse text-[15px]">
        <tbody>
          {items.map(([c, b]) => (
            <tr key={c} className="border-t border-line">
              <td className="py-1.5 pr-3">{c}</td>
              <td className="py-1.5 text-right font-hand text-[22px] font-bold whitespace-nowrap text-pen">{b}</td>
            </tr>
          ))}
          <tr className="border-t-2 border-ink">
            <td className="py-1.5 font-bold">Разом</td>
            <td className="py-1.5 text-right font-hand text-[24px] font-bold whitespace-nowrap text-pen">{total} балів</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

function PinIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="h-5 w-5 shrink-0 text-margin" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 3h6l-1 6 4 3H6l4-3z" />
      <path d="M12 12v9" />
    </svg>
  );
}
function HelpIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="h-5 w-5 shrink-0 text-margin" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="9" />
      <path d="M9.5 9.5a2.6 2.6 0 015 1c0 1.8-2.5 2.2-2.5 4" />
      <path d="M12 17.5v.01" />
    </svg>
  );
}

/* Прев'ю карти знань для практичних 7-14 і 7-15: карта «росте» з галочками кроків */
function MapPreview({ which, pc, done }: { which: "map14" | "map15"; pc: boolean; done: number[] }) {
  const d = (i: number) => done.includes(i);
  let r: Reveal;
  if (which === "map14")
    r = pc
      ? { center: d(2), branches: d(4) ? 4 : d(3) ? 1 : 0, colored: d(5), lines: d(6), subs: Array(4).fill(d(7)) }
      : { center: d(1), branches: d(2) ? 4 : 0, colored: d(2), lines: d(3), subs: Array(4).fill(d(4)) };
  else
    r = pc
      ? { center: d(1), branches: d(2) ? 5 : 0, colored: d(2), lines: d(3), subs: [d(4), d(5), d(6), d(7), d(8)] }
      : { center: d(1), branches: d(2) ? 5 : 0, colored: d(2), lines: d(4), subs: Array(5).fill(d(3)) };
  const empty = !r.center && !r.branches;
  return (
    <figure className="m-0">
      <figcaption className="mb-2 font-hand text-[26px] font-bold leading-none text-pen">Що має вийти</figcaption>
      <div className="relative">
        <MindMap d={which === "map14" ? MAP14 : MAP15} reveal={r} animate={false} />
        {empty && (
          <p className="absolute inset-0 m-0 grid place-items-center p-6 text-center font-hand text-[22px] text-[#8a93a6]">Тут з'являтиметься твоя карта — став галочки біля кроків.</p>
        )}
      </div>
    </figure>
  );
}
