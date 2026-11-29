import { motion } from "motion/react";
import { useState } from "react";
import { Btn, PenCheck, PenCross, Segmented } from "../components/ui";

const SETS = {
  kind: {
    label: "Матеріальна чи інформаційна",
    groups: ["Матеріальна", "Інформаційна"] as const,
    items: [
      { t: "Глобус", g: 0, x: "Предмет, який можна потримати." },
      { t: "Карта метро", g: 1, x: "Опис місцевості малюнком — інформаційна, хоч і на папері." },
      { t: "Манекен у магазині", g: 0, x: "Відтворює форму людини." },
      { t: "Розклад уроків", g: 1, x: "Таблиця — інформаційна модель." },
      { t: "Макет ліцею", g: 0, x: "Зменшена копія будівлі." },
      { t: "Формула S = a · b", g: 1, x: "Математична — різновид інформаційної." },
    ],
  },
  time: {
    label: "Статична чи динамічна",
    groups: ["Статична", "Динамічна"] as const,
    items: [
      { t: "Фото класу", g: 0, x: "Стан в один момент." },
      { t: "Графік температури за тиждень", g: 1, x: "Показує зміну з часом." },
      { t: "План кабінету", g: 0, x: "Не змінюється з часом." },
      { t: "Анімація руху планет", g: 1, x: "Рух — це зміна з часом." },
      { t: "Карта тривог у застосунку", g: 1, x: "Оновлюється щохвилини." },
      { t: "Розклад уроків", g: 0, x: "Стан на семестр, хоч уроки й змінюються щодня." },
    ],
  },
};

/* Урок 12: розклади моделі по типах — відповідь видно одразу */
export function Sorter() {
  const [set, setSet] = useState<keyof typeof SETS>("kind");
  const [ans, setAns] = useState<Record<string, number>>({});
  const s = SETS[set];
  const done = s.items.filter((i) => ans[set + i.t] !== undefined);
  const ok = done.filter((i) => ans[set + i.t] === i.g).length;
  return (
    <div className="paper rounded-[22px] border-2 border-ink p-4 sm:p-5">
      <div className="flex flex-wrap items-center gap-3">
        <Segmented id="sorter" label="Ознака" value={set} onChange={setSet} options={Object.entries(SETS).map(([k, v]) => ({ value: k as keyof typeof SETS, label: v.label }))} />
        <span className="ml-auto font-hand text-[26px] font-bold text-ok">
          {ok} з {s.items.length}
        </span>
      </div>
      <ul className="m-0 mt-4 grid list-none gap-2.5 p-0 min-[700px]:grid-cols-2">
        {s.items.map((i) => {
          const a = ans[set + i.t];
          const has = a !== undefined;
          const good = a === i.g;
          return (
            <motion.li key={set + i.t} layout className={`rounded-2xl border-2 p-3 ${!has ? "border-line bg-card" : good ? "border-ok bg-ok-soft" : "border-bad bg-bad-soft"}`}>
              <div className="flex items-center gap-2">
                <span className="flex-1 text-[17px] font-semibold">{i.t}</span>
                {has && (good ? <PenCheck className="h-7 w-7 text-ok" /> : <PenCross className="h-6 w-6 text-bad" />)}
              </div>
              {!has ? (
                <div className="mt-2 flex flex-wrap gap-2">
                  {s.groups.map((g, k) => (
                    <button key={g} onClick={() => setAns((x) => ({ ...x, [set + i.t]: k }))} className="min-h-10 rounded-xl border-2 border-line bg-card px-3 text-[15px] font-semibold hover:border-pen">
                      {g}
                    </button>
                  ))}
                </div>
              ) : (
                <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="m-0 mt-1 text-[15px]">
                  <strong>{s.groups[i.g]}.</strong> {i.x}
                </motion.p>
              )}
            </motion.li>
          );
        })}
      </ul>
      {done.length > 0 && (
        <Btn kind="ghost" className="mt-3" onClick={() => setAns((x) => Object.fromEntries(Object.entries(x).filter(([k]) => !k.startsWith(set))))}>
          Ще раз
        </Btn>
      )}
    </div>
  );
}
