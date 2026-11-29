import { useState } from "react";
import { classesOf, whoFor, setWho, type Who } from "../lib/net";
import { Btn } from "./ui";

/* «Хто ти?» — клас і прізвище з ім'ям, як у журналі. Запам'ятовується на пристрої. */
export function Identity({ onDone, cta = "Готово", grade }: { onDone: (w: Who) => void; cta?: string; grade?: number }) {
  const prev = whoFor(grade);
  const [cls, setCls] = useState(prev?.cls ?? "");
  const [name, setName] = useState(prev?.name ?? "");
  const [err, setErr] = useState("");
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const n = name.trim().replace(/\s+/g, " ");
    if (!cls) return setErr("Обери свій клас.");
    if (n.split(" ").length < 2) return setErr("Впиши прізвище та ім'я — два слова, як у журналі.");
    const w = { cls, name: n };
    setWho(w);
    onDone(w);
  };
  return (
    <form onSubmit={submit} className="flex flex-wrap items-end gap-3">
      <label className="grid gap-1 text-[15px] font-semibold">
        Клас
        <select id="who-cls" value={cls} onChange={(e) => setCls(e.target.value)} className="min-h-11 rounded-xl border-2 border-line bg-card px-3 text-[16px] text-ink">
          <option value="">—</option>
          {classesOf(grade).map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </label>
      <label className="grid min-w-[220px] flex-1 gap-1 text-[15px] font-semibold">
        Прізвище та ім'я
        <input
          id="who-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Шевченко Марія"
          autoComplete="off"
          className="min-h-11 rounded-xl border-2 border-line bg-card px-3 text-[16px] text-ink"
        />
      </label>
      <Btn type="submit">{cta}</Btn>
      {err && (
        <p className="m-0 basis-full text-[15px] font-semibold text-bad" role="alert">
          {err}
        </p>
      )}
    </form>
  );
}
