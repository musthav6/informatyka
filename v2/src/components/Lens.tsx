import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { useState } from "react";
import { SUBJECTS, type Prop, type Subject } from "../data";
import { tilt } from "../lib/util";
import { Arrow, Segmented } from "./ui";

/* Головна картинка уроку: мета «пропускає» в модель лише істотні властивості */
export function Lens({ start = "student" }: { start?: Subject["id"] }) {
  const [subjId, setSubjId] = useState<Subject["id"]>(start);
  const subj = SUBJECTS.find((s) => s.id === subjId)!;
  const [goalBySubj, setGoalBySubj] = useState<Record<string, string>>({ student: "nurse", phone: "study" });
  const goal = subj.goals.find((g) => g.id === goalBySubj[subj.id]) ?? subj.goals[0];
  const keep = new Set(goal.keep);
  const cloud = subj.props.filter((p) => !keep.has(p.id));
  const model = goal.keep.map((id) => subj.props.find((p) => p.id === id)!);

  return (
    <div className="relative rounded-[24px] border-2 border-ink bg-card/70 p-3 shadow-[6px_6px_0_var(--grid)] sm:p-5">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
        <Segmented
          id="subject"
          label="Об'єкт-оригінал"
          value={subjId}
          onChange={setSubjId}
          options={SUBJECTS.map((s) => ({ value: s.id, label: s.label }))}
        />
        <div role="radiogroup" aria-label="Мета моделювання" className="flex flex-wrap items-center gap-2">
          <span className="font-hand text-[26px] font-bold leading-none text-pen">мета:</span>
          {subj.goals.map((g) => {
            const on = g.id === goal.id;
            return (
              <button
                key={g.id}
                role="radio"
                aria-checked={on}
                onClick={() => setGoalBySubj((m) => ({ ...m, [subj.id]: g.id }))}
                className={`relative min-h-10 rounded-full border-2 px-3.5 py-1 text-[15px] font-semibold transition-colors sm:text-[16px] ${
                  on ? "border-pen text-pen" : "border-line text-ink-2 hover:border-pen/60 hover:text-ink"
                }`}
              >
                {on && (
                  <motion.span
                    layoutId="goal-mark"
                    className="absolute inset-0 rounded-full bg-hl-mark"
                    transition={{ type: "spring", stiffness: 480, damping: 36 }}
                  />
                )}
                <span className="relative">{g.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={subj.id}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.22 }}
        >
          <LayoutGroup id={subj.id}>
            <div className="mt-4 grid items-stretch gap-3 md:grid-cols-[minmax(0,1.2fr)_76px_minmax(0,1fr)] md:gap-2">
              {/* Оригінал */}
              <section aria-label="Оригінал" className="paper relative rounded-2xl border-2 border-dashed border-line p-3 sm:p-4">
                <div className="flex items-center gap-3">
                  <Figure id={subj.id} />
                  <div>
                    <p className="m-0 font-hand text-[24px] font-bold leading-none text-ink">Оригінал</p>
                    <p className="m-0 mt-1 text-[14px] leading-snug text-ink-2">{subj.caption}</p>
                  </div>
                </div>
                <ul className="m-0 mt-3 flex list-none flex-wrap gap-2 p-0">
                  {cloud.map((p) => (
                    <Sticker key={p.id} p={p} subj={subj.id} />
                  ))}
                </ul>
              </section>

              {/* Фільтр мети */}
              <div className="flex items-center justify-center gap-2 text-pen md:flex-col" aria-hidden>
                <span className="font-hand text-[21px] font-semibold leading-[0.95] md:text-center">
                  лише
                  <br className="hidden md:block" /> істотне
                </span>
                <Arrow className="hidden h-12 w-12 md:block" />
                <Arrow dir="down" className="h-9 w-9 md:hidden" />
              </div>

              {/* Модель */}
              <section aria-label="Модель" aria-live="polite" className="relative rounded-2xl border-2 border-ink bg-card p-3 shadow-[var(--shadow)] sm:p-4">
                <p className="m-0 text-[14px] font-semibold text-ink-2">Модель</p>
                <AnimatePresence mode="wait" initial={false}>
                  <motion.h3
                    key={goal.id}
                    initial={{ opacity: 0, x: -6 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 6 }}
                    transition={{ duration: 0.18 }}
                    className="m-0 mb-1 border-b-2 border-margin/70 pb-2 text-[19px] font-bold leading-tight"
                  >
                    {goal.title}
                  </motion.h3>
                </AnimatePresence>
                <ul className="m-0 list-none p-0">
                  {model.map((p) => (
                    <motion.li
                      key={p.id}
                      layoutId={`${subj.id}-${p.id}`}
                      layout="position"
                      transition={{ type: "spring", stiffness: 360, damping: 32 }}
                      className="flex items-baseline gap-3 border-b-2 border-dotted border-line py-2"
                    >
                      <span className="text-[15px] font-semibold text-ink-2">{p.name}</span>
                      <span className="ml-auto whitespace-nowrap font-hand text-[25px] font-bold leading-none text-pen">{p.value}</span>
                    </motion.li>
                  ))}
                </ul>
                <p className="m-0 mt-3 text-[14px] leading-snug text-ink-2">
                  Решта властивостей для цієї мети неістотні — у модель вони не потрапили.
                </p>
              </section>
            </div>
          </LayoutGroup>
        </motion.div>
      </AnimatePresence>

      <AnimatePresence mode="wait" initial={false}>
        <motion.p
          key={goal.note}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="m-0 mt-3 font-hand text-[24px] font-semibold leading-tight text-bad"
        >
          {goal.note}
        </motion.p>
      </AnimatePresence>
    </div>
  );
}

function Sticker({ p, subj }: { p: Prop; subj: string }) {
  return (
    <motion.li
      layoutId={`${subj}-${p.id}`}
      layout="position"
      transition={{ type: "spring", stiffness: 360, damping: 32 }}
      style={{ rotate: tilt(p.id) }}
      className="rounded-xl border-2 border-line bg-card px-2.5 pb-1 pt-1.5 shadow-[var(--shadow)]"
    >
      <span className="block text-[13px] font-semibold leading-tight text-ink-2">{p.name}</span>
      <span className="block whitespace-nowrap font-hand text-[22px] font-bold leading-none text-pen">{p.value}</span>
    </motion.li>
  );
}

/* Мальовані оригінали: учениця з рюкзаком і смартфон */
function Figure({ id }: { id: Subject["id"] }) {
  if (id === "phone")
    return (
      <svg viewBox="0 0 80 80" className="h-[72px] w-[72px] shrink-0" aria-hidden>
        <ellipse cx="40" cy="74" rx="20" ry="3.5" fill="var(--grid)" />
        <rect x="22" y="6" width="36" height="66" rx="8" fill="#1f2638" />
        <rect x="25" y="11" width="30" height="56" rx="5" fill="#5b8cff" />
        <path d="M25 50 L55 30 L55 62 a5 5 0 0 1 -5 5 H30 a5 5 0 0 1 -5 -5z" fill="#3f6fe8" />
        <rect x="35" y="13.5" width="10" height="3" rx="1.5" fill="#1f2638" />
        <rect x="58" y="22" width="2.4" height="10" rx="1" fill="#1f2638" />
        <rect x="23.5" y="7.5" width="33" height="2" rx="1" fill="#ffffff" opacity=".25" />
        <circle cx="33" cy="30" r="4" fill="#ffe35a" />
      </svg>
    );
  return (
    <svg viewBox="0 0 80 80" className="h-[72px] w-[72px] shrink-0" aria-hidden>
      <ellipse cx="40" cy="76" rx="24" ry="3.5" fill="var(--grid)" />
      <path d="M14 76c0-15 11-24 26-24s26 9 26 24z" fill="#2346c8" />
      <path d="M31 53l9 10 9-10" fill="#ffffff" />
      <path d="M40 63v13" stroke="#16308f" strokeWidth="2" />
      <rect x="18" y="56" width="7" height="20" rx="3" fill="#ef5466" />
      <rect x="55" y="56" width="7" height="20" rx="3" fill="#ef5466" />
      <path d="M58 22c8 3 10 14 6 24-2-6-5-9-9-10z" fill="#5a3726" />
      <circle cx="40" cy="31" r="15" fill="#f2c9a6" />
      <path d="M25 30c0-12 8-18 16-18 9 0 15 6 15 16-6-1-12-5-15-10-3 6-9 10-16 12z" fill="#5a3726" />
      <circle cx="34.5" cy="33" r="1.8" fill="#182033" />
      <circle cx="45.5" cy="33" r="1.8" fill="#182033" />
      <path d="M36 39.5c2.4 1.8 5.6 1.8 8 0" stroke="#182033" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      <circle cx="56" cy="24" r="3.2" fill="#ffe35a" />
    </svg>
  );
}
