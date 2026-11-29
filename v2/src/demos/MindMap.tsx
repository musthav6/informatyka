import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { useRef, useState } from "react";
import { Btn } from "../components/ui";

gsap.registerPlugin(useGSAP, DrawSVGPlugin);

export type MapData = { root: string; branches: { t: string; subs: string[] }[] };

export const MAP14: MapData = {
  root: "Служби інтернету",
  branches: [
    { t: "Електронна пошта", subs: ["скринька", "вкладення"] },
    { t: "Хмарні сервіси", subs: ["Google Диск", "спільний доступ"] },
    { t: "Онлайн-перекладачі", subs: ["Google Перекладач", "перевіряти переклад"] },
    { t: "Штучний інтелект", subs: ["чат-бот", "перевіряти факти"] },
  ],
};
export const MAP15: MapData = {
  root: "Моделі та моделювання",
  branches: [
    { t: "Види моделей", subs: ["матеріальні", "інформаційні"] },
    { t: "Форми подання", subs: ["словесна, графічна", "таблична, математична"] },
    { t: "Етапи побудови", subs: ["мета → властивості → форма", "→ створення → перевірка"] },
    { t: "Математичні моделі", subs: ["C = p · n", "t = s / v"] },
    { t: "Карти знань", subs: ["центр — тема", "гілки — ключові слова"] },
  ],
};

const sw = (subs: string[]) => Math.max(208, Math.max(...subs.map((x) => x.length)) * 8.4 + 24);
const COLORS = ["#e4572e", "#2a9d8f", "#7b5cd6", "#e9a400", "#2f7de1"];

/* Що вже є на карті (для прев'ю практичної): усе за замовчуванням */
export type Reveal = { center: boolean; branches: number; colored: boolean; lines: boolean; subs: boolean[] };
const FULL: Reveal = { center: true, branches: 99, colored: true, lines: true, subs: Array(10).fill(true) };

function geo(d: MapData) {
  const W = 760, H = 470, cx = W / 2, cy = H / 2;
  const n = d.branches.length;
  const clampX = (x: number) => Math.min(W - 108, Math.max(108, x));
  if (n === 4) {
    const angles = [-140, -40, 40, 140];
    return {
      W, H, cx, cy,
      nodes: d.branches.map((b, i) => {
        const a = (angles[i] * Math.PI) / 180;
        const bx = cx + 205 * Math.cos(a), by = cy + 128 * Math.sin(a);
        const sx = cx + 250 * Math.cos(a), sy = cy + 205 * Math.sin(a);
        return { ...b, bx, by, sx: clampX(sx), sy: Math.min(H - 34, Math.max(34, sy)), c: COLORS[i % COLORS.length] };
      }),
    };
  }
  // 5 і більше гілок: гілка по еліпсу, підгілка — ще далі назовні, щоб не налазила
  return {
    W, H, cx, cy,
    nodes: d.branches.map((b, i) => {
      const a = ((-90 + (360 / n) * i) * Math.PI) / 180;
      const bx = cx + 232 * Math.cos(a), by = cy + 138 * Math.sin(a);
      const sx = bx + 70 * Math.cos(a), sy = by + (Math.sin(a) >= 0 ? 60 : -60);
      return { ...b, bx: Math.min(W - 96, Math.max(96, bx)), by, sx: clampX(sx), sy: Math.min(H - 30, Math.max(30, sy)), c: COLORS[i % COLORS.length] };
    }),
  };
}

/* Карта знань, що «росте» з центру. Живе в конспекті (анімація) і в прев'ю практичної (reveal) */
export function MindMap({ d, reveal = FULL, animate = true }: { d: MapData; reveal?: Reveal; animate?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [run, setRun] = useState(0);
  const g = geo(d);
  useGSAP(
    () => {
      if (!animate) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap
          .timeline()
          .from(".mc", { scale: 0.3, opacity: 0, transformOrigin: "50% 50%", duration: 0.45, ease: "back.out(2)" })
          .from(".ml", { drawSVG: "0%", duration: 0.35, stagger: 0.15 })
          .from(".mb", { scale: 0.5, opacity: 0, transformOrigin: "50% 50%", duration: 0.3, stagger: 0.15, ease: "back.out(2)" }, "<0.1")
          .from(".msl", { drawSVG: "0%", duration: 0.25, stagger: 0.08 })
          .from(".ms", { opacity: 0, y: 6, duration: 0.25, stagger: 0.08 }, "<");
      });
    },
    { scope: ref, dependencies: [run], revertOnUpdate: true },
  );

  return (
    <div ref={ref}>
      <div className="overflow-x-auto rounded-2xl border-2 border-line bg-white">
        <svg viewBox={`0 0 ${g.W} ${g.H}`} className="block h-auto w-full min-w-[540px]" role="img" aria-label={`Карта знань «${d.root}»: ${d.branches.map((b) => b.t).join(", ")}`}>
          {g.nodes.map((b, i) =>
            i < reveal.branches ? (
              <g key={b.t}>
                {reveal.lines && <path className="ml" d={`M${g.cx} ${g.cy} Q ${(g.cx + b.bx) / 2} ${b.by} ${b.bx} ${b.by}`} fill="none" stroke={reveal.colored ? b.c : "#8a93a6"} strokeWidth="4" strokeLinecap="round" />}
                {reveal.subs[i] && (
                  <>
                    <path className="msl" d={`M${b.bx} ${b.by} L ${b.sx} ${b.sy}`} fill="none" stroke={reveal.colored ? b.c : "#8a93a6"} strokeWidth="2" strokeDasharray="1 0" opacity=".7" />
                    <g className="ms">
                      <rect x={b.sx - sw(b.subs) / 2} y={b.sy - 26} width={sw(b.subs)} height="52" rx="12" fill="#fff" stroke={reveal.colored ? b.c : "#8a93a6"} strokeWidth="2" />
                      {b.subs.map((s, k) => (
                        <text key={s} x={b.sx} y={b.sy - 5 + k * 21} textAnchor="middle" fontSize="15" fontWeight="600" fill="#33415c" fontFamily="var(--font-sans)">
                          {s}
                        </text>
                      ))}
                    </g>
                  </>
                )}
                <g className="mb">
                  <rect x={b.bx - 92} y={b.by - 22} width="184" height="44" rx="14" fill={reveal.colored ? b.c : "#d7dce5"} />
                  <text x={b.bx} y={b.by + 6} textAnchor="middle" fontSize="17" fontWeight="700" fill={reveal.colored ? "#fff" : "#33415c"} fontFamily="var(--font-sans)">
                    {b.t}
                  </text>
                </g>
              </g>
            ) : null,
          )}
          {reveal.center && (
            <g className="mc">
              <ellipse cx={g.cx} cy={g.cy} rx={Math.max(118, d.root.length * 8)} ry="44" fill="#182033" />
              <text x={g.cx} y={g.cy + 7} textAnchor="middle" fontSize="19" fontWeight="800" fill="#fff" fontFamily="var(--font-sans)">
                {d.root}
              </text>
            </g>
          )}
        </svg>
      </div>
      {animate && (
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <Btn kind="ghost" onClick={() => setRun((r) => r + 1)}>
            Побудувати ще раз
          </Btn>
          <span className="text-[15px] text-ink-2">Центр — тема, гілки — головне, підгілки — деталі. Кожна гілка свого кольору.</span>
        </div>
      )}
    </div>
  );
}
