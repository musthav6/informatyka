import { Fragment, useEffect, useState, type ReactNode } from "react";

/* localStorage може бути вимкнений або кидати помилку — тоді просто працюємо без збереження */
export function load<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw == null ? fallback : (JSON.parse(raw) as T);
  } catch {
    return fallback;
  }
}
export function save(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* немає сховища — не страшно */
  }
}
export function useStored<T>(key: string, fallback: T) {
  const [v, setV] = useState<T>(() => load(key, fallback));
  useEffect(() => save(key, v), [key, v]);
  return [v, setV] as const;
}

/* Дата словами, як пишуть у зошиті: «Перше грудня» */
const ORD = [
  "", "перше", "друге", "третє", "четверте", "п'яте", "шосте", "сьоме", "восьме", "дев'яте", "десяте",
  "одинадцяте", "дванадцяте", "тринадцяте", "чотирнадцяте", "п'ятнадцяте", "шістнадцяте", "сімнадцяте",
  "вісімнадцяте", "дев'ятнадцяте", "двадцяте", "двадцять перше", "двадцять друге", "двадцять третє",
  "двадцять четверте", "двадцять п'яте", "двадцять шосте", "двадцять сьоме", "двадцять восьме",
  "двадцять дев'яте", "тридцяте", "тридцять перше",
];
const MON = ["січня", "лютого", "березня", "квітня", "травня", "червня", "липня", "серпня", "вересня", "жовтня", "листопада", "грудня"];
export function dateWords(d = new Date()) {
  const s = `${ORD[d.getDate()]} ${MON[d.getMonth()]}`;
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/* Розмітка з practice/*.js: **жирне**, `що надрукувати`, [клавіші] */
export function Rich({ text }: { text: string }) {
  const parts: ReactNode[] = [];
  const re = /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\])/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) parts.push(text.slice(last, m.index));
    const tok = m[0];
    if (tok.startsWith("**")) parts.push(<strong key={i++} className="font-semibold">{tok.slice(2, -2)}</strong>);
    else if (tok.startsWith("`")) parts.push(<span key={i++} className="typed">{tok.slice(1, -1)}</span>);
    else parts.push(<Keys key={i++} combo={tok.slice(1, -1)} />);
    last = m.index + tok.length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return <>{parts}</>;
}

function Keys({ combo }: { combo: string }) {
  const keys = combo.split("+").map((k) => k.trim());
  return (
    <span className="whitespace-nowrap">
      {keys.map((k, i) => (
        <Fragment key={k + i}>
          {i > 0 && <span className="mx-0.5 text-ink-2">+</span>}
          <kbd>{k}</kbd>
        </Fragment>
      ))}
    </span>
  );
}

/* Чи просить система менше руху */
export function useReducedMotion() {
  const [reduce, setReduce] = useState(() =>
    typeof window !== "undefined" && window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)").matches : false,
  );
  useEffect(() => {
    if (!window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const on = () => setReduce(mq.matches);
    mq.addEventListener?.("change", on);
    return () => mq.removeEventListener?.("change", on);
  }, []);
  return reduce;
}

/* Детермінований «випадковий» нахил наліпок, щоб вони виглядали наклеєними руками */
export function tilt(seed: string, max = 2.2) {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) | 0;
  const r = ((Math.abs(h) % 1000) / 1000) * 2 - 1;
  return +(r * max).toFixed(2);
}
