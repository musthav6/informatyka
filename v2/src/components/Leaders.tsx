import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState, type ReactNode } from "react";
import { boardCached, boardStored, LIVE, short, type BoardRow } from "../lib/net";
import { Segmented } from "./ui";

export type Me = { name: string; score: number; total: number; min: number; first: boolean };

const key = (n: string) => n.toLowerCase().replace(/[’ʼ`']/g, "'").split(/\s+/).filter(Boolean).sort().join(" ");
const fmtMin = (m: number) => `${String(Math.round(m * 10) / 10).replace(".", ",")} хв`;
const sortRows = (r: BoardRow[]) => r.slice().sort((a, b) => b.score - a.score || a.min - b.min);

/* Таблиця лідерів класу без оцінок: місце, помилки, час і номінації */
export function Leaders({ cls, me, board, testId }: { cls: string; me: Me | null; board: string[]; testId: string }) {
  const BOARD_TESTS = board.map((id) => ({ id, label: `Урок ${id.split("l")[1]}` }));
  const [tab, setTab] = useState<"test" | "three">("test");
  const [data, setData] = useState<Record<string, BoardRow[] | undefined>>({});
  const [fail, setFail] = useState(false);
  const sample = !LIVE;

  // свій щойно зданий результат показуємо одразу, навіть якщо таблиця ще не оновилась
  const withMe = (id: string, rows: BoardRow[]) => {
    if (!me || !me.first || id !== testId) return rows;
    const cur = rows.filter((r) => key(r.name) !== key(me.name));
    cur.push({ name: me.name, score: me.score, total: me.total, min: me.min });
    const out = sortRows(cur);
    if (!LIVE) {
      out.forEach((r) => (r.bonus = false));
      out.filter((r) => r.score === r.total).sort((a, b) => a.min - b.min).slice(0, 3).forEach((r) => (r.bonus = true));
    }
    return out;
  };

  useEffect(() => {
    let live = true;
    if (!LIVE) {
      setData(Object.fromEntries(BOARD_TESTS.map((t) => [t.id, withMe(t.id, sampleRows(t.id))])));
      return;
    }
    // 1) одразу — збережене з минулого разу; 2) кожен урок оновлюється, щойно прийде його відповідь
    setData(Object.fromEntries(BOARD_TESTS.map((t) => [t.id, (() => { const s = boardStored(t.id, cls); return s ? withMe(t.id, s) : undefined; })()])));
    BOARD_TESTS.forEach((t) =>
      boardCached(t.id, cls).then((r) => {
        if (!live) return;
        if (r === null) setFail(true);
        setData((d) => ({ ...d, [t.id]: withMe(t.id, r || d[t.id] || []) }));
      }),
    );
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cls, me, testId]);

  const ready = (id: string) => data[id] !== undefined;
  const allReady = BOARD_TESTS.every((t) => ready(t.id));

  return (
    <section aria-label="Таблиця лідерів" className="rounded-[22px] border-2 border-ink bg-card p-4 shadow-[6px_6px_0_var(--grid)] sm:p-6">
      <div className="flex flex-wrap items-center gap-3">
        <h3 className="m-0 mr-auto text-[24px] font-extrabold">Лідери {cls}</h3>
        <Segmented
          id="board"
          label="Яку таблицю показати"
          value={tab}
          onChange={setTab}
          options={[
            { value: "test", label: "Цей тренажер" },
            { value: "three", label: "Три останні уроки" },
          ]}
        />
      </div>
      <p className="m-0 mt-2 text-[15px] text-ink-2">
        Рахується лише перша спроба. Оцінок тут немає — тільки помилки, час і номінації.
        {sample && " Зараз це зразок: на сайті тут буде твій клас."}
        {fail && " Не всі дані завантажились — онови сторінку пізніше."}
      </p>
      {(tab === "test" ? !ready(testId) : !allReady) ? (
        <Loading />
      ) : (
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={tab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }}>
            {tab === "test" ? <ThisTest rows={sortRows(data[testId]!)} me={me} /> : <Three data={data as Record<string, BoardRow[]>} me={me} tests={BOARD_TESTS} />}
          </motion.div>
        </AnimatePresence>
      )}
    </section>
  );
}

function ThisTest({ rows, me }: { rows: BoardRow[]; me: Me | null }) {
  if (!rows.length) return <p className="m-0 mt-6 text-[17px]">Ще ніхто не пройшов — стань першим!</p>;
  const perfect = rows.filter((r) => r.score === r.total);
  const flash = rows.filter((r) => r.total - r.score <= 1).sort((a, b) => a.min - b.min)[0];
  const bonus = rows.filter((r) => r.bonus);
  return (
    <>
      <div className="mt-4 grid gap-2.5 sm:grid-cols-2 min-[1000px]:grid-cols-4">
        <Nom icon={<Crown />} title="Перше місце" who={short(rows[0].name)} note={`${rows[0].total - rows[0].score === 0 ? "без помилок" : `помилок: ${rows[0].total - rows[0].score}`}, ${fmtMin(rows[0].min)}`} />
        {flash && <Nom icon={<Bolt />} title="Блискавка" who={short(flash.name)} note={`найшвидше майже без помилок: ${fmtMin(flash.min)}`} />}
        <Nom icon={<Target />} title="Без жодної помилки" who={perfect.length ? `${perfect.length} ${plural(perfect.length, "учень", "учні", "учнів")}` : "поки нікого"} note={perfect.slice(0, 4).map((r) => short(r.name)).join(", ")} />
        <Nom icon={<Medal />} title="+1 бал" who={bonus.length ? bonus.map((r) => short(r.name)).join(", ") : "ще вільно"} note="троє найшвидших без помилок" />
      </div>
      <Table
        head={["Помилки", "Час"]}
        rows={rows.map((r) => ({
          name: r.name,
          cells: [r.total - r.score === 0 ? <span className="font-semibold text-ok">0</span> : String(r.total - r.score), fmtMin(r.min)],
          badge: r.bonus ? "+1" : undefined,
        }))}
        me={me}
      />
    </>
  );
}

function Three({ data, me, tests: BOARD_TESTS }: { data: Record<string, BoardRow[]>; me: Me | null; tests: { id: string; label: string }[] }) {
  type Agg = { name: string; tests: Record<string, BoardRow>; n: number; mistakes: number; min: number };
  const m = new Map<string, Agg>();
  BOARD_TESTS.forEach((t) =>
    data[t.id].forEach((r) => {
      const k = key(r.name);
      const a = m.get(k) || { name: r.name, tests: {}, n: 0, mistakes: 0, min: 0 };
      a.tests[t.id] = r;
      a.n += 1;
      a.mistakes += r.total - r.score;
      a.min += r.min;
      m.set(k, a);
    }),
  );
  const all = [...m.values()].sort((a, b) => b.n - a.n || a.mistakes - b.mistakes || a.min - b.min);
  if (!all.length) return <p className="m-0 mt-6 text-[17px]">Поки порожньо.</p>;
  const full = all.filter((a) => a.n === BOARD_TESTS.length);
  const sniper = full.slice().sort((a, b) => a.mistakes - b.mistakes || a.min - b.min)[0];
  const flash = full.slice().sort((a, b) => a.min - b.min)[0];
  const pct = (r: BoardRow) => r.score / r.total;
  const rocket = all
    .map((a) => {
      const ids = BOARD_TESTS.map((t) => t.id).filter((id) => a.tests[id]);
      return { a, d: ids.length >= 2 ? pct(a.tests[ids[ids.length - 1]]) - pct(a.tests[ids[0]]) : 0 };
    })
    .filter((x) => x.d > 0)
    .sort((x, y) => y.d - x.d)[0];

  return (
    <>
      <div className="mt-4 grid gap-2.5 sm:grid-cols-2 min-[1000px]:grid-cols-4">
        <Nom icon={<Medal />} title="Марафонець" who={full.length ? `${full.length} ${plural(full.length, "учень", "учні", "учнів")}` : "поки нікого"} note="пройшли всі три тренажери" />
        {sniper && <Nom icon={<Target />} title="Снайпер" who={short(sniper.name)} note={`найменше помилок за три уроки: ${sniper.mistakes}`} />}
        {rocket && <Nom icon={<Rocket />} title="Ракета" who={short(rocket.a.name)} note={`найбільший ріст: +${Math.round(rocket.d * 100)} % правильних`} />}
        {flash && <Nom icon={<Bolt />} title="Блискавка" who={short(flash.name)} note={`найшвидше за три уроки: ${fmtMin(flash.min)}`} />}
      </div>
      <Table
        head={[...BOARD_TESTS.map((t) => t.label), "Помилки"]}
        rows={all.map((a) => ({
          name: a.name,
          cells: [
            ...BOARD_TESTS.map((t) => (a.tests[t.id] ? <Dot ok={a.tests[t.id].score === a.tests[t.id].total} /> : <span className="text-ink-2">—</span>)),
            String(a.mistakes),
          ],
        }))}
        me={me}
      />
    </>
  );
}

function Table({ head, rows, me }: { head: string[]; rows: { name: string; cells: ReactNode[]; badge?: string }[]; me: Me | null }) {
  return (
    <div className="mt-5 overflow-x-auto">
      <table className="w-full border-collapse text-[16px]">
        <thead>
          <tr className="border-b-2 border-ink text-left text-[14px] text-ink-2">
            <th className="w-12 py-2 font-semibold">Місце</th>
            <th className="py-2 font-semibold">Учень</th>
            {head.map((h) => (
              <th key={h} className="px-2 py-2 text-right font-semibold whitespace-nowrap">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => {
            const mine = me && key(me.name) === key(r.name);
            return (
              <motion.tr
                key={r.name}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.04 }}
                className={`border-b border-line ${mine ? "bg-hl-soft" : ""}`}
              >
                <td className="py-2">
                  <span
                    className={`grid h-9 w-9 place-items-center rounded-full font-hand text-[24px] font-bold ${
                      i === 0 ? "bg-[#ffd24a] text-[#4a3600]" : i === 1 ? "bg-[#d9dee7] text-[#2c3340]" : i === 2 ? "bg-[#e9b48a] text-[#4a2a12]" : "text-ink-2"
                    }`}
                  >
                    {i + 1}
                  </span>
                </td>
                <td className="py-2 font-semibold">
                  {short(r.name)}
                  {mine && <span className="ml-2 font-hand text-[22px] text-pen">це ти</span>}
                  {r.badge && <span className="ml-2 rounded-md bg-ok px-1.5 text-[13px] font-bold text-paper">{r.badge}</span>}
                </td>
                {r.cells.map((c, k) => (
                  <td key={k} className="px-2 py-2 text-right tabular-nums whitespace-nowrap">
                    {c}
                  </td>
                ))}
              </motion.tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function Nom({ icon, title, who, note }: { icon: ReactNode; title: string; who: string; note: string }) {
  return (
    <motion.div initial={{ opacity: 0, y: 10, rotate: -1 }} animate={{ opacity: 1, y: 0, rotate: 0 }} className="rounded-2xl border-2 border-line bg-paper p-3">
      <div className="flex items-center gap-2">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-pen-soft text-pen">{icon}</span>
        <span className="font-hand text-[25px] font-bold leading-none text-pen">{title}</span>
      </div>
      <p className="m-0 mt-2 text-[17px] font-bold leading-snug">{who}</p>
      {note && <p className="m-0 text-[14px] leading-snug text-ink-2">{note}</p>}
    </motion.div>
  );
}

const Dot = ({ ok }: { ok: boolean }) => <span className={`inline-block h-3.5 w-3.5 rounded-full ${ok ? "bg-ok" : "border-2 border-pen"}`} title={ok ? "без помилок" : "пройдено"} />;

function plural(n: number, one: string, few: string, many: string) {
  const a = n % 10, b = n % 100;
  if (a === 1 && b !== 11) return one;
  if (a >= 2 && a <= 4 && (b < 12 || b > 14)) return few;
  return many;
}

const ic = { viewBox: "0 0 24 24", className: "h-6 w-6", fill: "none", stroke: "currentColor", strokeWidth: 2.2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true };
const Crown = () => (
  <svg {...ic}>
    <path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 10H5z" />
  </svg>
);
const Bolt = () => (
  <svg {...ic}>
    <path d="M13 2L4 14h7l-1 8 9-12h-7z" />
  </svg>
);
const Target = () => (
  <svg {...ic}>
    <circle cx="12" cy="12" r="9" />
    <circle cx="12" cy="12" r="5" />
    <circle cx="12" cy="12" r="1.2" fill="currentColor" />
  </svg>
);
const Medal = () => (
  <svg {...ic}>
    <path d="M8 3l4 6 4-6" />
    <circle cx="12" cy="15" r="6" />
    <path d="M12 12.5v5" />
  </svg>
);
const Rocket = () => (
  <svg {...ic}>
    <path d="M14 4c3-1 6-1 6-1s0 3-1 6l-6 6-5-5z" />
    <path d="M8 10l-4 1 3-4h4M14 16l-1 4 4-3v-4" />
    <path d="M6 18c-1 1-2 3-2 3s2-1 3-2" />
  </svg>
);

/* Зразок для перегляду поза сайтом: стабільні вигадані результати (на github.io — справжні дані класу) */
const NAMES = ["Мельник Софія", "Бондар Артем", "Ткаченко Марія", "Шевчук Денис", "Литвин Олег", "Коваль Анна", "Гнатюк Ілля"];
function sampleRows(id: string): BoardRow[] {
  let seed = [...id].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) >>> 0;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const total = 13;
  const rows = NAMES.slice(0, 5 + (seed % 3)).map((name) => {
    const score = Math.max(6, total - Math.floor(rnd() * rnd() * 7));
    return { name, score, total, min: Math.round((3 + rnd() * 5) * 10) / 10 } as BoardRow;
  });
  rows.filter((r) => r.score === r.total).sort((a, b) => a.min - b.min).slice(0, 3).forEach((r) => (r.bonus = true));
  return sortRows(rows);
}

function Loading() {
  return (
    <div className="mt-5 space-y-2" aria-label="Завантажую таблицю">
      {[0, 1, 2, 3].map((i) => (
        <motion.div key={i} className="h-11 rounded-xl bg-grid" animate={{ opacity: [0.5, 1, 0.5] }} transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.12 }} />
      ))}
    </div>
  );
}
