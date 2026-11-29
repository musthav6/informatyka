import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { MotionConfig, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Konspekt } from "./components/Konspekt";
import { Practice } from "./components/Practice";
import { Task7 } from "./components/Tasks";
import { Teacher } from "./components/Teacher";
import { Trainer } from "./components/Trainer";
import { currentLesson, LESSONS, type Lesson } from "./lessons";

gsap.registerPlugin(useGSAP);

type View = "poiasnennia" | "konspekt" | "zavdannia";
const VIEWS: { id: View; n: number; title: string; sub: string }[] = [
  { id: "poiasnennia", n: 1, title: "Пояснення", sub: "для вчителя" },
  { id: "konspekt", n: 2, title: "Конспект", sub: "на 9 або на 12" },
  { id: "zavdannia", n: 3, title: "Завдання", sub: "тренажер і практична" },
];
const fromHash = (): View => (VIEWS.find((v) => v.id === location.hash.slice(1))?.id ?? "konspekt") as View;

const band = "px-[max(16px,5vw)]";
const wrap = "mx-auto w-full max-w-[1200px]";
const SITE = "../";

/* Плавний перехід (View Transitions, як в Astro); де не підтримується — просто перемикаємо */
function transition(apply: () => void) {
  const d = document as Document & { startViewTransition?: (cb: () => void) => unknown };
  const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  if (d.startViewTransition && !reduce) d.startViewTransition(() => flushSync(apply));
  else apply();
}
function setUrl(l: Lesson, v: View) {
  try {
    const q = location.protocol.startsWith("http") ? `?l=${l.id}` : "";
    history.replaceState(null, "", `${q}#${v}`);
  } catch {
    /* у пісочниці може бути заборонено — не страшно */
  }
}

export default function App() {
  const [l, setL] = useState<Lesson>(currentLesson);
  const [view, setView] = useState<View>(fromHash);
  const top = useRef<HTMLDivElement>(null);

  useEffect(() => {
    document.title = `${l.head} — урок ${l.n}`;
  }, [l]);
  useEffect(() => {
    const on = () => setView(fromHash());
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);

  const go = (v: View) => {
    if (v === view) return;
    document.documentElement.dataset.dir = VIEWS.findIndex((x) => x.id === v) > VIEWS.findIndex((x) => x.id === view) ? "fwd" : "back";
    transition(() => setView(v));
    setUrl(l, v);
    const t = top.current;
    if (t && t.getBoundingClientRect().top < 0) t.scrollIntoView({ block: "start" });
  };
  const goLesson = (x: Lesson) => {
    if (x.id === l.id) return;
    document.documentElement.dataset.dir = x.n > l.n ? "fwd" : "back";
    transition(() => setL(x));
    setUrl(x, view);
    window.scrollTo({ top: 0 });
  };

  return (
    <MotionConfig reducedMotion="user">
      <Header l={l} goLesson={goLesson} />
      <div ref={top} className={`${band} paper sticky top-0 z-30 border-b-2 border-line py-2.5`}>
        <nav aria-label="Частини уроку" className={`${wrap} grid grid-cols-3 gap-2`}>
          {VIEWS.map((v) => {
            const on = v.id === view;
            return (
              <button
                key={v.id}
                onClick={() => go(v.id)}
                aria-current={on ? "page" : undefined}
                className={`relative flex min-h-14 items-center gap-2.5 rounded-2xl border-2 px-2.5 py-1.5 text-left sm:px-4 ${on ? "border-pen text-paper" : "border-line bg-card hover:border-pen/60"}`}
              >
                {on && <motion.span layoutId="view-on" className="absolute inset-0 rounded-[14px] bg-pen" transition={{ type: "spring", stiffness: 420, damping: 36 }} />}
                <span className={`relative hidden h-9 w-9 shrink-0 place-items-center rounded-full font-hand text-[26px] font-bold sm:grid ${on ? "bg-paper text-pen" : "bg-pen-soft text-pen"}`}>{v.n}</span>
                <span className="relative block leading-tight">
                  <span className="block text-[15px] font-bold sm:text-[18px]">{v.title}</span>
                  <span className={`block text-[12.5px] sm:text-[14px] ${on ? "opacity-85" : "text-ink-2"}`}>{v.sub}</span>
                </span>
              </button>
            );
          })}
        </nav>
      </div>

      <main key={l.id} className={`${band} py-[clamp(28px,4vw,56px)]`} style={{ viewTransitionName: "lesson-view" }}>
        <div className={wrap}>
          {view === "poiasnennia" && <Teacher l={l} />}
          {view === "konspekt" && <Konspekt l={l} />}
          {view === "zavdannia" && (
            <div className="space-y-14">
              <section aria-labelledby="tr-h">
                <h2 id="tr-h" className="m-0 text-[clamp(26px,3.4vw,36px)] font-extrabold leading-[1.08]">
                  Тренажер
                </h2>
                <p className="m-0 mt-2 mb-5 max-w-[720px] text-ink-2">На телефоні чи комп'ютері. Після тренажера — таблиця лідерів класу з номінаціями.</p>
                {l.trainer ? <Trainer key={l.test} test={l.trainer} board={l.board} /> : <p>Тренажер ще готується.</p>}
                {l.extra?.map((x) => (
                  <a key={x.href} href={x.href} className="mt-5 block rounded-[22px] border-2 border-margin bg-bad-soft p-4 no-underline sm:p-5">
                    <span className="block text-[20px] font-bold text-ink">{x.title} →</span>
                    <span className="mt-1 block text-[16px] text-ink-2">{x.note}</span>
                  </a>
                ))}
              </section>
              <Practice key={l.id} l={l} />
              <Task7 q={l.q7} />
            </div>
          )}
        </div>
      </main>
      <Footer l={l} />
    </MotionConfig>
  );
}

function Header({ l, goLesson }: { l: Lesson; goLesson: (x: Lesson) => void }) {
  const root = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from("h1", { opacity: 0, y: 10, duration: 0.45 });
      });
    },
    { scope: root, dependencies: [l.id], revertOnUpdate: true },
  );
  return (
    <header className={`${band} paper pt-3 pb-6`}>
      <div ref={root} className={wrap}>
        <div className="flex flex-wrap items-center gap-2">
          <a href={SITE} className="mr-auto inline-flex min-h-11 items-center rounded-xl text-[15px] font-semibold text-ink-2 hover:text-pen">
            ← Усі уроки
          </a>
          <span className="text-[14px] font-semibold text-ink-2">Урок:</span>
          {LESSONS.map((x) => (
            <button
              key={x.id}
              onClick={() => goLesson(x)}
              aria-current={x.id === l.id ? "page" : undefined}
              title={x.fullTitle}
              className={`grid h-11 min-w-11 place-items-center rounded-xl border-2 px-2 font-hand text-[24px] font-bold ${x.id === l.id ? "border-pen bg-pen text-paper" : "border-line bg-card text-pen hover:border-pen"}`}
            >
              {x.n}
            </button>
          ))}
        </div>
        <p className="m-0 mt-3 flex flex-wrap gap-2 text-[14px] font-semibold text-ink-2">
          <span className="rounded-lg border-2 border-line bg-card px-2 py-0.5">Інформатика, {l.grade} клас</span>
          <span className="rounded-lg border-2 border-line bg-card px-2 py-0.5">Урок {l.n}</span>
          <span className="rounded-lg border-2 border-line bg-card px-2 py-0.5">Підручник: {l.book}</span>
        </p>
        <h1 className="m-0 mt-3 text-[clamp(32px,5vw,54px)] font-extrabold leading-[1.02]">{l.head}</h1>
        {l.subtitle && <p className="m-0 mt-2 text-[clamp(18px,2.1vw,23px)] font-semibold text-ink-2">{l.subtitle}</p>}
      </div>
    </header>
  );
}

function Footer({ l }: { l: Lesson }) {
  return (
    <footer className={`${band} border-t-2 border-ink bg-pen py-8 text-paper`}>
      <div className={`${wrap} flex flex-wrap items-end justify-between gap-4`}>
        <p className="m-0 font-hand text-[28px] font-bold leading-none">
          <a className="underline decoration-2 underline-offset-4" href={`${SITE}?l=${l.id}&old=1`}>
            Стара сторінка уроку
          </a>
        </p>
        <p className="m-0 max-w-[460px] text-[15px] opacity-85">Бондаренко О. О. та ін. «Інформатика. 7 клас» (2024), {l.book.replace("с. ", "с. ")}. КЗ «Вінницький ліцей №2».</p>
      </div>
    </footer>
  );
}
