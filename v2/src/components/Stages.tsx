import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { DEFS, STAGES } from "../data";
import { useReducedMotion } from "../lib/util";
import { Arrow, Btn, DefBox, SectionHead } from "./ui";

gsap.registerPlugin(useGSAP, DrawSVGPlugin, MotionPathPlugin);

type Pt = [number, number];
type Geo = {
  vb: [number, number];
  pts: Pt[];
  road: { y: number; h: number; label: Pt };
  cross: { x: number; w: number };
  stopY: number;
  stop: { x: number; y: number; label: Pt };
  school: { x: number; y: number; w: number; h: number };
  pharmacy: { x: number; y: number; w: number; h: number };
  trees: Pt[];
  parkLabel: Pt;
  timeNote: Pt;
  junk: { x: number; y: number; w: number; text: string }[];
  stamp: { c: Pt; w: number };
  q: { d: string; mark: Pt };
  oops: { c: Pt; rx: number; ry: number; text: Pt; label: string };
  fix: { at: Pt; label: string };
  done: Pt;
};

/* Дві розкладки схеми: широка (ноутбук) і висока (телефон), щоб підписи лишалися читабельними */
const WIDE: Geo = {
  vb: [640, 400],
  pts: [[86, 340], [276, 340], [276, 128], [500, 128], [500, 88]],
  road: { y: 176, h: 54, label: [560, 210] },
  cross: { x: 258, w: 36 },
  stopY: 242,
  stop: { x: 64, y: 352, label: [30, 388] },
  school: { x: 440, y: 22, w: 148, h: 66 },
  pharmacy: { x: 132, y: 252, w: 114, h: 58 },
  trees: [[352, 96], [386, 84], [420, 98]],
  parkLabel: [386, 56],
  timeNote: [310, 376],
  junk: [
    { x: 420, y: 274, w: 156, text: "колір будинків" },
    { x: 452, y: 322, w: 98, text: "погода" },
  ],
  stamp: { c: [470, 318], w: 236 },
  q: { d: "M96 326 C 180 236, 340 300, 494 104", mark: [318, 250] },
  oops: { c: [276, 203], rx: 48, ry: 42, text: [334, 162], label: "Де перейти дорогу?" },
  fix: { at: [304, 268], label: "уточнили: додали перехід" },
  done: [516, 120],
};

const TALL: Geo = {
  vb: [360, 488],
  pts: [[64, 436], [196, 436], [196, 170], [296, 170], [296, 114]],
  road: { y: 244, h: 50, label: [286, 276] },
  cross: { x: 178, w: 36 },
  stopY: 306,
  stop: { x: 44, y: 448, label: [14, 478] },
  school: { x: 236, y: 36, w: 114, h: 78 },
  pharmacy: { x: 70, y: 316, w: 106, h: 56 },
  trees: [[60, 196], [94, 186], [128, 198]],
  parkLabel: [94, 160],
  timeNote: [16, 236],
  junk: [
    { x: 216, y: 320, w: 134, text: "колір будинків" },
    { x: 238, y: 366, w: 92, text: "погода" },
  ],
  stamp: { c: [118, 100], w: 204 },
  q: { d: "M72 424 C 124 330, 262 330, 292 128", mark: [150, 302] },
  oops: { c: [196, 269], rx: 42, ry: 38, text: [222, 234], label: "Де перейти?" },
  fix: { at: [222, 332], label: "додали перехід" },
  done: [14, 124],
};

function pathD(pts: Pt[]) {
  return pts.map((p, i) => `${i ? "L" : "M"}${p[0]} ${p[1]}`).join(" ");
}
/* Частка шляху, де новенький упирається в дорогу (на вертикальному відрізку P1→P2) */
function stopFraction(g: Geo) {
  const seg = g.pts.slice(1).map((p, i) => Math.hypot(p[0] - g.pts[i][0], p[1] - g.pts[i][1]));
  const total = seg.reduce((a, b) => a + b, 0);
  return (seg[0] + (g.pts[1][1] - g.stopY)) / total;
}

export function Stages() {
  return (
    <div>
      <SectionHead title="Етапи побудови інформаційної моделі">
        Розберемо на прикладі: новенький у класі не знає дороги від зупинки до ліцею. Будуємо для нього модель маршруту — крок за кроком.
      </SectionHead>
      <DefBox d={DEFS.stages} className="mb-8 max-w-[860px]" />
      <StageExplorer />
    </div>
  );
}

export function StageExplorer() {
  const [stage, setStage] = useState(1);
  const panelRef = useRef<HTMLDivElement>(null);

  // повтор перевірки: RouteSchema слухає цю «шину»
  const replay = () => {
    replayBus.n += 1;
    replayBus.listeners.forEach((l) => l(replayBus.n));
  };

  const go = (n: number, scroll = false) => {
    const s = Math.min(5, Math.max(1, n));
    setStage(s);
    if (scroll && panelRef.current && window.matchMedia("(max-width: 899px)").matches) {
      const r = panelRef.current.getBoundingClientRect();
      if (r.top < 0 || r.top > window.innerHeight * 0.5) panelRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div>
      <div className="grid gap-6 min-[900px]:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] min-[900px]:items-start">
        <ol className="order-2 m-0 list-none space-y-2 p-0 min-[900px]:order-1" aria-label="Етапи">
          {STAGES.map((s, i) => {
            const n = i + 1;
            const on = n === stage;
            return (
              <li key={s.name}>
                <button
                  onClick={() => go(n, true)}
                  aria-current={on ? "step" : undefined}
                  className="relative flex w-full gap-3.5 rounded-2xl p-3 text-left sm:p-3.5"
                >
                  {on && (
                    <motion.span
                      layoutId="stage-on"
                      className="absolute inset-0 rounded-2xl border-2 border-pen bg-pen-soft"
                      transition={{ type: "spring", stiffness: 420, damping: 38 }}
                    />
                  )}
                  <span
                    className={`relative grid h-11 w-11 shrink-0 place-items-center rounded-full border-2 font-hand text-[27px] font-bold leading-none ${
                      n < stage ? "border-ok bg-ok text-paper" : on ? "border-pen bg-pen text-paper" : "border-line bg-card text-ink-2"
                    }`}
                  >
                    {n}
                  </span>
                  <span className="relative block">
                    <span className="block text-[18px] font-bold leading-snug">{s.name}</span>
                    <span className="block text-[16px] text-ink-2">{s.doing}</span>
                    <span className="mt-1 block text-[16px]">
                      <span className="font-hand text-[21px] font-bold text-pen">приклад: </span>
                      {s.example}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ol>

        <div ref={panelRef} className="order-1 min-[900px]:sticky min-[900px]:top-[84px] min-[900px]:order-2">
          <RouteSchema stage={stage} />
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Btn kind="ghost" onClick={() => go(stage - 1)} disabled={stage === 1} aria-label="Попередній етап">
              <Arrow dir="left" className="h-5 w-5" /> <span className="max-[599px]:sr-only">Назад</span>
            </Btn>
            {stage < 5 ? (
              <Btn onClick={() => go(stage + 1)}>
                Етап {stage + 1}: {STAGES[stage].name.toLowerCase()} <Arrow className="h-5 w-5" />
              </Btn>
            ) : (
              <Btn onClick={replay}>Пройти маршрутом ще раз</Btn>
            )}
            <span className="ml-auto font-hand text-[24px] font-bold text-ink-2 max-[599px]:hidden" aria-live="polite">
              етап {stage} з 5
            </span>
          </div>
          <p className="m-0 mt-3 rounded-xl bg-hl-soft px-3.5 py-2.5 text-[16px]">
            Якщо під час перевірки виявилося, що модель не допомагає досягти мети (наприклад, на схемі бракує переходу), повертаються до попередніх етапів і уточнюють модель.
          </p>
        </div>
      </div>
    </div>
  );
}

/* Маленька шина подій для кнопки «ще раз», щоб не тягнути стан через пропси */
const replayBus = { n: 0, listeners: new Set<(n: number) => void>() };

function RouteSchema({ stage }: { stage: number }) {
  const wrap = useRef<HTMLDivElement>(null);
  const route = useRef<SVGPathElement>(null);
  const tl = useRef<gsap.core.Timeline | null>(null);
  const runner = useRef<gsap.core.Tween | null>(null);
  const cur = useRef(stage);
  const [tall, setTall] = useState(false);
  const reduce = useReducedMotion();
  const g = tall ? TALL : WIDE;

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setTall(e.contentRect.width < 520));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useGSAP(
    () => {
      const path = route.current!;
      const stopAt = stopFraction(g);
      const t = gsap.timeline({ paused: true });
      gsap.set(".lm, .junk, .stamp, .walker, .oops, .fix, .done, .zebra rect", { autoAlpha: 0 });
      gsap.set(path, { drawSVG: "0%" });

      t.addLabel("s1", 0)
        // 2. Істотні властивості: з'являються орієнтири, зайве закреслюємо
        .to(".q", { autoAlpha: 0, duration: 0.25 })
        .to(".lm", { autoAlpha: 1, duration: 0.35, stagger: 0.12 })
        .to(".junk", { autoAlpha: 1, duration: 0.25, stagger: 0.1 })
        .fromTo(".strike", { drawSVG: "0%" }, { drawSVG: "100%", duration: 0.3, stagger: 0.18 })
        .addLabel("s2")
        // 3. Форма подання: штамп
        .to(".junk", { autoAlpha: 0, duration: 0.2 })
        .to(".stamp", { autoAlpha: 1, duration: 0.3 })
        .addLabel("s3")
        // 4. Створення: малюємо маршрут (перехід забули — це виявить перевірка)
        .to(".stamp", { autoAlpha: 0, duration: 0.2 })
        .fromTo(path, { drawSVG: "0%" }, { drawSVG: "100%", duration: 1.5, ease: "power1.inOut" })
        .addLabel("s4")
        // 5. Перевірка: новенький іде за схемою
        .to(".walker", { autoAlpha: 1, duration: 0.15 })
        .to(".walker", { motionPath: { path, align: path, alignOrigin: [0.5, 0.5], start: 0, end: stopAt }, duration: 1.9, ease: "power1.inOut" })
        .to(".oops", { autoAlpha: 1, duration: 0.2 })
        .fromTo(".oops-c", { drawSVG: "0%" }, { drawSVG: "100%", duration: 0.45 }, "<")
        .to({}, { duration: 0.7 })
        .to(".zebra rect", { autoAlpha: 1, duration: 0.1, stagger: 0.08 })
        .to(".fix", { autoAlpha: 1, duration: 0.25 })
        .to(".oops", { autoAlpha: 0, duration: 0.3 })
        .to(".walker", { motionPath: { path, align: path, alignOrigin: [0.5, 0.5], start: stopAt, end: 1 }, duration: 1.7, ease: "power1.inOut" })
        .to(".done", { autoAlpha: 1, duration: 0.35 })
        .addLabel("s5");

      tl.current = t;
      t.seek(`s${cur.current}`);
    },
    { scope: wrap, dependencies: [tall], revertOnUpdate: true },
  );

  // Перехід між етапами
  useEffect(() => {
    const t = tl.current;
    if (!t) return;
    runner.current?.kill();
    const from = cur.current;
    cur.current = stage;
    const label = `s${stage}`;
    if (reduce) {
      t.seek(label);
      return;
    }
    if (stage === from + 1) runner.current = t.tweenTo(label);
    else if (stage > from + 1)
      runner.current = t.tweenTo(`s${stage - 1}`, {
        duration: 0.6,
        onComplete: () => {
          runner.current = t.tweenTo(label);
        },
      });
    else runner.current = t.tweenTo(label, { duration: 0.45 });
  }, [stage, reduce]);

  // Кнопка «Пройти маршрутом ще раз»
  useEffect(() => {
    const on = () => {
      const t = tl.current;
      if (!t) return;
      runner.current?.kill();
      if (reduce) return void t.seek("s5");
      t.seek("s4");
      runner.current = t.tweenTo("s5");
    };
    replayBus.listeners.add(on);
    return () => void replayBus.listeners.delete(on);
  }, [reduce]);

  const [W, H] = g.vb;
  const roadMid = g.road.y + g.road.h / 2;
  const st = g.stop;
  const s = g.school;
  const ph = g.pharmacy;

  return (
    <div ref={wrap} className="paper overflow-hidden rounded-[22px] border-2 border-ink shadow-[6px_6px_0_var(--grid)]">
      <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" aria-label="Схема маршруту від зупинки до ліцею, що будується за етапами">
        {/* Орієнтири й дорога (етап 2) */}
        <g className="lm">
          <rect x="0" y={g.road.y} width={W} height={g.road.h} className="fill-road" />
          <line x1="0" x2={W} y1={g.road.y} y2={g.road.y} className="stroke-ink" strokeWidth="2" />
          <line x1="0" x2={W} y1={g.road.y + g.road.h} y2={g.road.y + g.road.h} className="stroke-ink" strokeWidth="2" />
          <line x1="0" x2={W} y1={roadMid} y2={roadMid} className="stroke-paper" strokeWidth="3" strokeDasharray="16 12" />
          <text x={g.road.label[0]} y={g.road.label[1]} textAnchor="middle" className="fill-ink-2 font-hand" fontSize="21" fontWeight="600">
            вулиця
          </text>
        </g>
        <g className="lm">
          <rect x={ph.x} y={ph.y} width={ph.w} height={ph.h} rx="6" className="fill-card stroke-ink" strokeWidth="2" />
          <path
            d={`M${ph.x + 12} ${ph.y + ph.h / 2 - 4}h8v-8h8v8h8v8h-8v8h-8v-8h-8z`}
            fill="#1fa463"
            stroke="#11663c"
            strokeWidth="1.2"
          />
          <text x={ph.x + ph.w / 2 + 18} y={ph.y + ph.h / 2 + 7} textAnchor="middle" className="fill-ink font-hand" fontSize="23" fontWeight="700">
            Аптека
          </text>
        </g>
        <g className="lm">
          {g.trees.map(([x, y], i) => (
            <g key={i}>
              <rect x={x - 2.5} y={y + 10} width="5" height="14" rx="2" fill="#8a5a3b" />
              <circle cx={x} cy={y} r="17" fill="#5fb57f" className="stroke-ink" strokeWidth="2" />
            </g>
          ))}
          <text x={g.parkLabel[0]} y={g.parkLabel[1]} textAnchor="middle" className="fill-ink font-hand" fontSize="23" fontWeight="700">
            Сквер
          </text>
        </g>
        <g className="lm">
          <text x={g.timeNote[0]} y={g.timeNote[1]} className="fill-pen font-hand" fontSize="22" fontWeight="700">
            ≈ 7 хв пішки
          </text>
        </g>

        {/* Зебра — з'являється лише під час уточнення моделі */}
        <g className="zebra">
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x={g.cross.x} y={g.road.y + 5 + i * 12} width={g.cross.w} height="7" rx="1.5" fill="#ffffff" stroke="var(--ink)" strokeWidth="1" />
          ))}
        </g>

        {/* Маршрут — сама модель */}
        <path
          ref={route}
          d={pathD(g.pts)}
          fill="none"
          className="stroke-pen"
          strokeWidth="6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Старт і фініш (видно з першого етапу) */}
        <g>
          <line x1={st.x} x2={st.x} y1={st.y} y2={st.y - 52} className="stroke-ink" strokeWidth="3" strokeLinecap="round" />
          <rect x={st.x - 15} y={st.y - 74} width="30" height="24" rx="4" fill="#2a62d9" className="stroke-ink" strokeWidth="2" />
          <rect x={st.x - 9} y={st.y - 69} width="18" height="9" rx="2.5" fill="#ffffff" />
          <circle cx={st.x - 5} cy={st.y - 57.5} r="2" fill="#ffffff" />
          <circle cx={st.x + 5} cy={st.y - 57.5} r="2" fill="#ffffff" />
          <text x={st.label[0]} y={st.label[1]} className="fill-ink font-hand" fontSize="22" fontWeight="700">
            Зупинка «Площа Перемоги»
          </text>
        </g>
        <g>
          <rect x={s.x} y={s.y} width={s.w} height={s.h} rx="4" fill="#f4c7a1" className="stroke-ink" strokeWidth="2" />
          <path d={`M${s.x - 6} ${s.y}h${s.w + 12}`} className="stroke-ink" strokeWidth="3" strokeLinecap="round" />
          <line x1={s.x + 16} x2={s.x + 16} y1={s.y} y2={s.y - 20} className="stroke-ink" strokeWidth="2" />
          <rect x={s.x + 17} y={s.y - 20} width="16" height="6" fill="#2a62d9" />
          <rect x={s.x + 17} y={s.y - 14} width="16" height="6" fill="#ffd500" />
          <rect x={g.pts[4][0] - 9} y={s.y + s.h - 20} width="18" height="20" rx="2" fill="#7a4a2c" />
          <text x={s.x + s.w / 2 + (tallLabelShift(g))} y={s.y + 30} textAnchor="middle" className="font-hand" fontSize="23" fontWeight="700" fill="#2a1a0f">
            Ліцей №2
          </text>
        </g>

        {/* Етап 1: дороги ще не знаємо */}
        <g className="q">
          <path d={g.q.d} fill="none" className="stroke-ink-2" strokeWidth="2.5" strokeDasharray="7 9" strokeLinecap="round" />
          <text x={g.q.mark[0]} y={g.q.mark[1]} textAnchor="middle" className="fill-pen font-hand" fontSize="64" fontWeight="700">
            ?
          </text>
        </g>

        {/* Етап 2: неістотне — закреслюємо */}
        {g.junk.map((j, i) => (
          <g key={j.text} className="junk" style={{ transform: `rotate(${i ? 2 : -2}deg)`, transformOrigin: `${j.x}px ${j.y}px` }}>
            <rect x={j.x} y={j.y} width={j.w} height="36" rx="8" className="fill-card stroke-line" strokeWidth="2" />
            <text x={j.x + j.w / 2} y={j.y + 25} textAnchor="middle" className="fill-ink-2 font-hand" fontSize="23" fontWeight="600">
              {j.text}
            </text>
            <path className="strike stroke-bad" d={`M${j.x + 6} ${j.y + 22}C${j.x + j.w * 0.4} ${j.y + 14} ${j.x + j.w * 0.6} ${j.y + 24} ${j.x + j.w - 6} ${j.y + 15}`} fill="none" strokeWidth="3.5" strokeLinecap="round" />
          </g>
        ))}

        {/* Етап 3: вибрали форму подання */}
        <g className="stamp">
          <rect
            x={g.stamp.c[0] - g.stamp.w / 2}
            y={g.stamp.c[1] - 34}
            width={g.stamp.w}
            height="68"
            rx="10"
            className="fill-card stroke-pen"
            strokeWidth="3"
            transform={`rotate(-4 ${g.stamp.c[0]} ${g.stamp.c[1]})`}
          />
          <g transform={`rotate(-4 ${g.stamp.c[0]} ${g.stamp.c[1]})`}>
            <text x={g.stamp.c[0]} y={g.stamp.c[1] - 6} textAnchor="middle" className="fill-pen font-hand" fontSize="22" fontWeight="700">
              форма подання:
            </text>
            <text x={g.stamp.c[0]} y={g.stamp.c[1] + 20} textAnchor="middle" className="fill-pen font-hand" fontSize="22" fontWeight="700">
              схема + короткий опис
            </text>
          </g>
        </g>

        {/* Етап 5: перевірка */}
        <g className="oops">
          <ellipse className="oops-c stroke-bad" cx={g.oops.c[0]} cy={g.oops.c[1]} rx={g.oops.rx} ry={g.oops.ry} fill="none" strokeWidth="3.5" />
          <text x={g.oops.text[0]} y={g.oops.text[1]} className="fill-bad font-hand" fontSize="25" fontWeight="700">
            {g.oops.label}
          </text>
        </g>
        <g className="fix">
          <text x={g.fix.at[0]} y={g.fix.at[1]} className="fill-ok font-hand" fontSize="23" fontWeight="700">
            {g.fix.label}
          </text>
        </g>
        <g className="done">
          <path d={`M${g.done[0]} ${g.done[1] - 8}l6 7 13-15`} fill="none" className="stroke-ok" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          <text x={g.done[0] + 24} y={g.done[1]} className="fill-ok font-hand" fontSize="27" fontWeight="700">
            Дійшов!
          </text>
        </g>

        <g className="walker">
          <circle r="13" className="fill-paper stroke-ink" strokeWidth="2" />
          <circle r="8.5" fill="#ef5466" />
          <circle r="4" cy="-1" fill="#ffffff" />
        </g>
      </svg>
    </div>
  );
}

/* у високій розкладці підпис ліцею трохи лівіше, щоб не налазив на прапорець */
function tallLabelShift(g: Geo) {
  return g === TALL ? 4 : 6;
}
