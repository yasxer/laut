"use client";
/* Everything the reader does stays in this browser (localStorage). No account, no server. */
import { useSyncExternalStore } from "react";
import { norm, rules } from "./core.ts";
import type { Line, Text } from "./texts";

export type Run = { id: string; title: string; at: number; acc: number; wpm: number; words: number };
export type Hard = { w: string; heard?: string; miss: number; good: number; at: number };
export type Settings = {
  stop: boolean;
  lenient: boolean;
  voice: string;
  slow: boolean;
  size: 0 | 1 | 2;
  goal: number;
  theme: "auto" | "light" | "dark";
};
export type Data = {
  runs: Run[];
  done: Record<string, number>; // text id -> best accuracy
  hard: Record<string, Hard>;
  own: { id: string; title: string; lines: Line[] }[];
  pairs: string[];
  last: string | null;
  settings: Settings;
};

const KEY = "laut-v1";
export const EMPTY: Data = {
  runs: [],
  done: {},
  hard: {},
  own: [],
  pairs: [],
  last: null,
  settings: { stop: true, lenient: true, voice: "", slow: false, size: 1, goal: 3, theme: "auto" },
};

let data = EMPTY;
let ready = false;
const subs = new Set<() => void>();

function read() {
  try {
    const d = JSON.parse(localStorage.getItem(KEY) || "{}");
    data = { ...EMPTY, ...d, settings: { ...EMPTY.settings, ...d.settings } };
  } catch {
    data = EMPTY;
  }
  sync();
}
function sync() {
  rules.lenient = data.settings.lenient;
  rules.pairs = new Set(data.pairs);
  const t = data.settings.theme;
  if (t === "auto") delete document.documentElement.dataset.theme;
  else document.documentElement.dataset.theme = t;
}
export function getData(): Data {
  if (!ready && typeof window !== "undefined") {
    ready = true;
    read();
  }
  return data;
}
export function update(f: (d: Data) => Partial<Data>) {
  data = { ...getData(), ...f(getData()) };
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    /* private window or full storage: keep going in memory */
  }
  sync();
  subs.forEach((s) => s());
}
export const setSettings = (s: Partial<Settings>) => update((d) => ({ settings: { ...d.settings, ...s } }));

function subscribe(f: () => void) {
  const other = (e: StorageEvent) => {
    if (e.key === KEY || e.key === null) {
      read();
      f();
    }
  };
  subs.add(f);
  window.addEventListener("storage", other);
  return () => {
    subs.delete(f);
    window.removeEventListener("storage", other);
  };
}
export const useData = () => useSyncExternalStore(subscribe, getData, () => EMPTY);
/* false while the page still shows its built HTML, so saved values never flash in as zeros */
export const useReady = () => useSyncExternalStore(() => () => {}, () => true, () => false);

/* Three clean readings in a row and a word is learned. */
export const LEARNED = 3;
export const toPractise = (d: Data) =>
  Object.values(d.hard).filter((h) => h.good < LEARNED).sort((a, b) => b.miss - a.miss || b.at - a.at);
export const learned = (d: Data) => Object.values(d.hard).filter((h) => h.good >= LEARNED);

export function saveRun(run: Run, missed: { w: string; heard?: string }[], clean: string[], whole: boolean) {
  update((d) => {
    const hard = { ...d.hard };
    for (const m of missed) {
      const k = norm(m.w), h = hard[k];
      hard[k] = { w: m.w, heard: m.heard ?? h?.heard, miss: (h?.miss || 0) + 1, good: 0, at: run.at };
    }
    const bad = new Set(missed.map((m) => norm(m.w)));
    for (const w of new Set(clean.map(norm))) if (hard[w] && !bad.has(w)) hard[w] = { ...hard[w], good: hard[w].good + 1 };
    const done = whole ? { ...d.done, [run.id]: Math.max(d.done[run.id] || 0, run.acc) } : d.done;
    return { runs: [...d.runs, run].slice(-1000), hard, done };
  });
}

export const day = (t: number) => {
  const d = new Date(t);
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
};
export function streak(runs: Run[], now = Date.now()) {
  const days = new Set(runs.map((r) => day(r.at)));
  const d = new Date(now);
  if (!days.has(day(+d))) d.setDate(d.getDate() - 1); // today is not over yet
  let n = 0;
  while (days.has(day(+d))) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

export function addOwn(title: string, raw: string): Text {
  const lines = (raw.replace(/\s+/g, " ").trim().match(/[^.!?]+[.!?]*["“”»]?\s*/g) || []).map((de) => ({ de: de.trim(), ar: "" })).filter((l) => l.de);
  const t = { id: "own-" + Date.now().toString(36), title: title.trim() || "Mein Text", lines };
  update((d) => ({ own: [t, ...d.own] }));
  return t;
}
