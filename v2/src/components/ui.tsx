import { motion } from "motion/react";
import type { ReactNode } from "react";
import type { Def } from "../data";

/* ---------- Іконки «від руки» ---------- */

export function PenIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 20l1.2-4.6L16.4 4.2a2 2 0 012.8 0l.6.6a2 2 0 010 2.8L8.6 18.8z" />
      <path d="M14.5 6.1l3.4 3.4" />
      <path d="M4 20h7" />
    </svg>
  );
}

export function StarIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={className}>
      <path
        d="M12 2.8l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.6l-5.4 2.9 1.1-6.1-4.5-4.2 6.1-.8z"
        fill="var(--hl)"
        stroke="var(--hl-edge)"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/* Галочка, що «малюється» ручкою */
export function PenCheck({ className = "", delay = 0 }: { className?: string; delay?: number }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden className={className} fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
      <motion.path
        d="M5 17.5c2.6 1.8 4.7 4 6.4 7.2C15 16.4 20.4 9.6 27.5 5"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.38, delay, ease: "easeOut" }}
      />
    </svg>
  );
}

export function PenCross({ className = "", delay = 0 }: { className?: string; delay?: number }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden className={className} fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round">
      <motion.path d="M7 7.5c6 5.6 11.4 11.3 17.8 17" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.22, delay }} />
      <motion.path d="M25 7c-6.4 5.4-11.6 11.2-17.6 17.6" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.22, delay: delay + 0.18 }} />
    </svg>
  );
}

export function Arrow({ className = "", dir = "right" }: { className?: string; dir?: "right" | "down" | "left" }) {
  const rot = dir === "down" ? 90 : dir === "left" ? 180 : 0;
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={className} style={{ transform: `rotate(${rot}deg)` }} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 12.5c5-.6 10.2-.5 15.5-.2" />
      <path d="M14 6.5c2 2 4 3.8 5.6 5.7-1.8 1.7-3.7 3.5-5.6 5.6" />
    </svg>
  );
}

export function Chevron({ open, className = "" }: { open: boolean; className?: string }) {
  return (
    <motion.svg viewBox="0 0 24 24" aria-hidden className={className} animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.2 }} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 9l6 6 6-6" />
    </motion.svg>
  );
}

/* ---------- Рамка «Запиши» ---------- */

export function DefBox({ d, className = "" }: { d: Def; className?: string }) {
  return (
    <div
      className={`relative rounded-2xl border-2 px-4 pb-3.5 pt-6 sm:px-5 ${
        d.star ? "border-hl-edge bg-hl-soft" : "border-pen bg-def"
      } ${className}`}
    >
      <span
        className={`absolute -top-[15px] left-3 inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-hand text-[22px] font-semibold leading-none ${
          d.star ? "bg-hl text-[#3b3000]" : "bg-pen text-paper"
        }`}
      >
        {d.star ? <StarIcon className="h-[18px] w-[18px]" /> : <PenIcon className="h-4 w-4" />}
        {d.star ? "Запиши — на 12" : "Запиши"}
      </span>
      <p className="m-0">
        <strong className="font-bold text-pen">{d.term}</strong> — {d.text}
      </p>
    </div>
  );
}

/* ---------- Заголовок розділу ---------- */

export function SectionHead({ title, children, star }: { title: string; children?: ReactNode; star?: boolean }) {
  return (
    <header className="mb-6 max-w-[760px]">
      <h2 className="m-0 flex items-center gap-3 text-[clamp(26px,3.4vw,36px)] font-extrabold leading-[1.08]">
        {star && <StarIcon className="h-8 w-8 shrink-0" />}
        {title}
      </h2>
      {children && <div className="mt-3 text-ink-2">{children}</div>}
    </header>
  );
}

/* ---------- Кнопки ---------- */

export function Btn({
  children,
  onClick,
  kind = "pen",
  disabled,
  className = "",
  type = "button",
  ...rest
}: {
  children: ReactNode;
  onClick?: () => void;
  kind?: "pen" | "ghost" | "ok";
  disabled?: boolean;
  className?: string;
  type?: "button" | "submit";
  [k: string]: unknown;
}) {
  const base =
    "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 py-2 text-[16px] font-semibold transition-[background,color,box-shadow,transform] active:translate-y-px disabled:opacity-45";
  const look =
    kind === "pen"
      ? "bg-pen text-paper shadow-[0_2px_0_color-mix(in_srgb,var(--pen)_55%,black)] hover:brightness-110"
      : kind === "ok"
        ? "bg-ok text-paper shadow-[0_2px_0_color-mix(in_srgb,var(--ok)_55%,black)] hover:brightness-110"
        : "border-2 border-line bg-card text-ink hover:border-pen hover:text-pen";
  return (
    <motion.button type={type} onClick={onClick} disabled={disabled} className={`${base} ${look} ${className}`} whileTap={{ scale: 0.97 }} {...rest}>
      {children}
    </motion.button>
  );
}

/* Перемикач-сегменти з «їздячою» підкладкою (Motion layoutId) */
export function Segmented<T extends string>({
  value,
  options,
  onChange,
  id,
  label,
  className = "",
}: {
  value: T;
  options: { value: T; label: ReactNode }[];
  onChange: (v: T) => void;
  id: string;
  label: string;
  className?: string;
}) {
  return (
    <div role="radiogroup" aria-label={label} className={`inline-flex flex-wrap gap-1 rounded-2xl border-2 border-line bg-card p-1 ${className}`}>
      {options.map((o) => {
        const on = o.value === value;
        return (
          <button
            key={o.value}
            role="radio"
            aria-checked={on}
            onClick={() => onChange(o.value)}
            className={`relative min-h-10 rounded-xl px-3.5 py-1.5 text-[15px] font-semibold transition-colors sm:text-[16px] ${on ? "text-paper" : "text-ink-2 hover:text-ink"}`}
          >
            {on && <motion.span layoutId={`seg-${id}`} className="absolute inset-0 rounded-xl bg-pen" transition={{ type: "spring", stiffness: 520, damping: 38 }} />}
            <span className="relative">{o.label}</span>
          </button>
        );
      })}
    </div>
  );
}

/* Розгортний блок */
export function Fold({ title, children, defaultOpen = false, icon }: { title: ReactNode; children: ReactNode; defaultOpen?: boolean; icon?: ReactNode }) {
  return (
    <details className="group rounded-2xl border-2 border-line bg-card" open={defaultOpen}>
      <summary className="flex min-h-12 cursor-pointer list-none items-center gap-2.5 px-4 py-2.5 font-semibold [&::-webkit-details-marker]:hidden">
        {icon}
        <span className="flex-1">{title}</span>
        <svg viewBox="0 0 24 24" aria-hidden className="h-5 w-5 shrink-0 text-ink-2 transition-transform group-open:rotate-180" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 9l6 6 6-6" />
        </svg>
      </summary>
      <div className="border-t-2 border-line px-4 py-3">{children}</div>
    </details>
  );
}

/* Підсумок перевірки завдання */
export function Verdict({ ok, total, extra, badText = "Є помилки — виправ позначене червоним." }: { ok: number; total: number; extra?: ReactNode; badText?: string }) {
  const all = ok === total;
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      role="status"
      className={`flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl px-3.5 py-2.5 ${all ? "bg-ok-soft text-ok" : "bg-bad-soft text-bad"}`}
    >
      <span className="font-hand text-[30px] font-bold leading-none">
        {ok} з {total}
      </span>
      <span className="font-semibold">{all ? "Усе правильно." : badText}</span>
      {extra}
    </motion.div>
  );
}
