import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Rich } from "../lib/util";

/* Гарячі клавіші: торкнись картки — побачиш, що робить сполучення. На комп'ютері можна натиснути саме сполучення */
export function Keys({ items }: { items: { k: string; what: string }[] }) {
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const [hit, setHit] = useState<string | null>(null);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      // слухаємо, лише коли блок розгорнуто і фокус не в полі вводу
      const d = box.current?.closest("details");
      if (!box.current || (d && !d.open) || /INPUT|TEXTAREA|SELECT/.test((e.target as HTMLElement)?.tagName || "")) return;
      const parts = [e.ctrlKey && "Ctrl", e.shiftKey && "Shift", e.altKey && "Alt"].filter(Boolean) as string[];
      const key = e.key.length === 1 ? e.code.replace(/^Key|^Digit/, "") : e.key === "Escape" ? "Esc" : e.key;
      const combo = [...parts, key].join(" + ");
      const found = items.find((i) => i.k.toLowerCase() === combo.toLowerCase());
      if (!found) return;
      e.preventDefault();
      setHit(found.k);
      setOpen((o) => ({ ...o, [found.k]: true }));
    };
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  }, [items]);
  return (
    <div ref={box} className="paper rounded-[22px] border-2 border-ink p-4 sm:p-5">
      <p className="m-0 text-[15px] font-semibold text-ink-2">Торкнись картки — або натисни це сполучення на клавіатурі комп'ютера.</p>
      <ul className="m-0 mt-3 grid list-none gap-2.5 p-0 sm:grid-cols-2">
        {items.map((i) => (
          <li key={i.k}>
            <motion.button
              onClick={() => setOpen((o) => ({ ...o, [i.k]: !o[i.k] }))}
              animate={hit === i.k ? { scale: [1, 1.04, 1] } : {}}
              className={`flex min-h-14 w-full flex-wrap items-center gap-3 rounded-2xl border-2 px-3 py-2 text-left ${open[i.k] ? "border-ok bg-ok-soft" : "border-line bg-card hover:border-pen"}`}
            >
              <span className="text-[17px]">
                <Rich text={`[${i.k}]`} />
              </span>
              <span className={`text-[16px] ${open[i.k] ? "font-semibold" : "text-ink-2"}`}>{open[i.k] ? i.what : "що робить?"}</span>
            </motion.button>
          </li>
        ))}
      </ul>
    </div>
  );
}
