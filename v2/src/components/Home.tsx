import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { LESSONS, type Lesson } from "../lessons";
import { CATALOG, type CatLesson } from "../lib/repo";
import { load, save } from "../lib/util";

/* Головна: обери клас → сторінка зошита з уроками (найновіший — угорі).
   Уроки v2 відкриваються тут же, решта — старі сторінки сайту. */

const HTTP = typeof location !== "undefined" && location.protocol.startsWith("http");
const SITE = HTTP ? "../" : "https://musthav6.github.io/informatyka/";
const GRADES = [5, 6, 7];

function startGrade() {
  const g = Number(new URLSearchParams(typeof location !== "undefined" ? location.search : "").get("g"));
  if (GRADES.includes(g)) return g;
  return load<number>("v2:grade", 5);
}

function chips(c: CatLesson) {
  const out: { t: string; tone: "pen" | "bad" | "ok" | "hl" }[] = [];
  for (const a of c.acts) {
    if (a.k === "practice") out.push({ t: a.title?.startsWith("Практична") ? "Практична" : "Робота за комп'ютером", tone: "ok" });
    else if (a.k === "tool") out.push({ t: "Аніматор", tone: "ok" });
    else if (a.id.includes("pidsum")) out.push({ t: "Підсумкова", tone: "bad" });
    else if (a.kind === "diag") out.push({ t: "Діагностувальна", tone: "bad" });
    else if (a.kind === "tema" || a.id.includes("tema")) out.push({ t: "Тематичне", tone: "bad" });
    else if (a.sim) out.push({ t: "Симулятор", tone: "pen" });
    else out.push({ t: "Тренажер", tone: "pen" });
  }
  if (c.quest) out.push({ t: "Конспект-гра", tone: "hl" });
  return out;
}
const TONE = {
  pen: "border-pen/35 bg-pen-soft text-pen",
  ok: "border-ok/35 bg-ok-soft text-ok",
  bad: "border-bad/35 bg-bad-soft text-bad",
  hl: "border-hl-edge bg-hl-soft text-ink",
};

export function Home({ onOpen }: { onOpen: (l: Lesson) => void }) {
  const [grade, setGrade] = useState(startGrade);
  useEffect(() => {
    document.title = "Інформатика — уроки й тренажери";
  }, []);
  const pick = (g: number) => {
    setGrade(g);
    save("v2:grade", g);
    try {
      if (HTTP) history.replaceState(null, "", `?g=${g}`);
    } catch {
      /* пісочниця */
    }
  };
  const list = CATALOG.filter((c) => c.grade === grade).sort((a, b) => b.n - a.n);
  const band = "px-[max(16px,5vw)]";
  const wrap = "mx-auto w-full max-w-[1040px]";

  return (
    <>
      <header className={`${band} paper pt-8 pb-8`}>
        <div className={wrap}>
          <p className="m-0 text-[15px] font-semibold text-ink-2">КЗ «Вінницький ліцей №2»</p>
          <h1 className="m-0 mt-1 text-[clamp(44px,8vw,84px)] font-extrabold leading-[0.95]">Інформатика</h1>
          <p className="m-0 mt-3 max-w-[560px] text-[clamp(17px,2vw,20px)] text-ink-2">Обери свій клас і відкрий урок: конспект, тренажер і практична робота.</p>
          <div role="radiogroup" aria-label="Клас" className="mt-6 grid max-w-[520px] grid-cols-3 gap-3">
            {GRADES.map((g) => {
              const on = g === grade;
              return (
                <button
                  key={g}
                  role="radio"
                  aria-checked={on}
                  onClick={() => pick(g)}
                  className={`relative min-h-[84px] rounded-[20px] border-2 text-left ${on ? "border-pen text-paper" : "border-ink bg-card text-ink hover:border-pen"}`}
                >
                  {on && <motion.span layoutId="grade-on" className="absolute inset-0 rounded-[18px] bg-pen" transition={{ type: "spring", stiffness: 420, damping: 36 }} />}
                  <span className="relative flex items-baseline gap-1.5 px-4">
                    <span className="font-hand text-[54px] font-bold leading-none">{g}</span>
                    <span className="text-[17px] font-semibold">клас</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </header>

      <main className={`${band} pb-12`}>
        <div className={wrap}>
          <div className="paper relative overflow-hidden rounded-[26px] border-2 border-ink">
            {/* поле зошита */}
            <span aria-hidden className="pointer-events-none absolute inset-y-0 left-[64px] w-[2px] bg-margin sm:left-[84px]" />
            <h2 className="m-0 border-b-2 border-line py-4 pr-5 pl-[80px] text-[22px] font-extrabold sm:pl-[104px]">Уроки {grade} класу</h2>
            <AnimatePresence mode="wait" initial={false}>
              <motion.ol key={grade} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }} className="m-0 list-none p-0">
                {list.map((c, i) => (
                  <Row key={c.id} c={c} first={i === 0} onOpen={onOpen} />
                ))}
              </motion.ol>
            </AnimatePresence>
          </div>

          <nav aria-label="Ще на сайті" className="mt-8 flex flex-wrap gap-3">
            <Tool href={`${SITE}teacher.html`} title="Для вчителя" sub="результати й код уроку" />
            <Tool href={`${SITE}qr.html`} title="QR-коди уроків" sub="для друку й проєктора" />
            <Tool href={`${SITE}animator.html`} title="Аніматор Ліцею" sub="редактор анімації, 7 клас" />
          </nav>
        </div>
      </main>

      <footer className={`${band} border-t-2 border-ink bg-pen py-7 text-paper`}>
        <div className={`${wrap} flex flex-wrap items-end justify-between gap-4`}>
          <a className="font-hand text-[28px] font-bold leading-none underline decoration-2 underline-offset-4" href={`${SITE}?old=1`}>
            Стара головна сторінка
          </a>
          <p className="m-0 max-w-[460px] text-[15px] opacity-85">КЗ «Вінницький ліцей №2». Інформатика, 5–7 класи.</p>
        </div>
      </footer>
    </>
  );
}

function Row({ c, first, onOpen }: { c: CatLesson; first: boolean; onOpen: (l: Lesson) => void }) {
  const v2 = LESSONS.find((l) => l.id === c.id);
  const href = v2 ? `?l=${c.id}#konspekt` : `${SITE}?l=${c.id}`;
  return (
    <li className="border-b-2 border-line last:border-b-0">
      <a
        href={href}
        onClick={(e) => {
          if (!v2 || e.metaKey || e.ctrlKey) return;
          e.preventDefault();
          onOpen(v2);
        }}
        className="group flex min-h-[76px] items-start gap-0 py-4 pr-4 no-underline hover:bg-pen-soft/60 sm:pr-6"
      >
        <span aria-hidden className={`w-[64px] shrink-0 text-center font-hand font-bold leading-none text-pen sm:w-[84px] ${first ? "text-[52px]" : "text-[40px]"}`}>
          {c.n}
        </span>
        <span className="min-w-0 flex-1 pl-4 sm:pl-5">
          <span className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[14px] font-semibold text-ink-2">
            <span>Урок {c.n}</span>
            {c.alt && <span>{c.alt}</span>}
            {first && <span className="rounded-md bg-hl px-1.5 text-[#182033]">найновіший</span>}
          </span>
          <span className={`mt-0.5 block font-bold leading-snug text-ink group-hover:text-pen ${first ? "text-[clamp(20px,2.6vw,26px)]" : "text-[18px]"}`}>{c.title}</span>
          <span className="mt-2 flex flex-wrap gap-1.5">
            {v2 && <span className="rounded-lg border-2 border-ink bg-card px-2 py-0.5 text-[13px] font-bold text-ink">Конспект на 9 чи 12</span>}
            {chips(c).map((x, k) => (
              <span key={k} className={`rounded-lg border-2 px-2 py-0.5 text-[13px] font-semibold ${TONE[x.tone]}`}>
                {x.t}
              </span>
            ))}
          </span>
        </span>
      </a>
    </li>
  );
}

function Tool({ href, title, sub }: { href: string; title: string; sub: string }) {
  return (
    <a href={href} className="min-w-[220px] flex-1 rounded-[20px] border-2 border-line bg-card px-4 py-3 no-underline hover:border-pen">
      <span className="block text-[18px] font-bold text-ink">{title}</span>
      <span className="block text-[15px] text-ink-2">{sub}</span>
    </a>
  );
}
