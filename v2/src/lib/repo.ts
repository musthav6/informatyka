/* Дані з файлів самого сайту (lessons.js, practice/*.js, tests/*.js, qr/*.svg) — одне джерело правди.
   scripts/extract.mjs витягує потрібне в src/generated/repo.json перед кожною збіркою.
   Змінив щось у цих файлах — перезбери v2: cd v2 && npm run build. */
import repo from "../generated/repo.json";

export type RepoLesson = { id: string; n: number; book: string; title: string; defs: [string, string][]; brief: string[]; key: string[]; alt?: string };
export type Act = { k: "test" | "practice" | "tool"; id: string; title?: string; kind?: string; sim?: boolean; n?: number };
export type CatLesson = { id: string; grade: number; n: number; alt: string; title: string; v2: boolean; acts: Act[]; quest: string };
export const CATALOG = (repo as unknown as { catalog: CatLesson[] }).catalog;
export type Step = { t: string; how?: string[]; hint?: string };
export type FlatPractice = {
  id: string;
  title: string;
  goal: string;
  pc: { note: string; prep: string[]; steps: Step[]; trouble: [string, string][] };
  phone: { note: string; steps: Step[] };
  criteria: [string, number][];
};

export const REPO_LESSONS = repo.lessons as RepoLesson[];
export const flatPractice = (id: string) => (repo.practices as FlatPractice[]).find((p) => p.id === id) || null;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const getTest = (id: string) => (repo.tests as any[]).find((t) => t.id === id);
export const getQr = (id: string) => (repo.qr as Record<string, string>)[id] || "";
