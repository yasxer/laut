"use client";
/* Follows a reader through one text: microphone in, marks per word out. Framework-free; see useReader below. */
import { apply, fault, judge, norm, toks, type Fault, type Fit, type Marks } from "./core";
import { hush, speak } from "./speech";
import { getData, saveRun, update } from "./store";
import type { Text } from "./texts";

/* The browser's recogniser has no types in TypeScript's own library. */
type Heard = { isFinal: boolean; length: number; [i: number]: { transcript: string } };
type Rec = {
  lang: string; continuous: boolean; interimResults: boolean; maxAlternatives: number;
  onresult: ((e: { results: ArrayLike<Heard> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void; stop(): void; abort(): void;
};
const recogniser = (): (new () => Rec) | undefined => {
  const w = window as unknown as Record<string, new () => Rec>;
  return w.SpeechRecognition || w.webkitSpeechRecognition;
};
export const canListen = () => typeof window !== "undefined" && !!recogniser();

export type Piece = { pre: string; word: string; post: string; i: number }; // i = -1: punctuation only
export type Say =
  | { k: "idle" | "listen" | "paused" | "good" | "go" | "sorry" | "unsupported" | "blocked" | "nomic" | "network" | "done" }
  | { k: "fix"; heard?: string; right: string; rest: string; final: boolean };
export type Miss = { i: number; w: string; heard?: string; s: "bad" | "skip" | "fixed" };
export type Result = { acc: number; wpm: number; misses: Miss[]; before?: { acc: number; wpm: number }; whole: boolean };
export type View = { marks: Marks; at: number; on: boolean; waiting: number; say: Say; result: Result | null; closing: boolean };

export function split(text: Text): { lines: Piece[][]; words: string[]; raw: string[] } {
  const words: string[] = [], raw: string[] = [];
  const lines = text.lines.map((l) =>
    l.de.trim().split(/\s+/).map((r): Piece => {
      if (!norm(r)) return { pre: r, word: "", post: "", i: -1 };
      const pre = r.match(/^[^\p{L}\p{N}]*/u)![0], post = r.match(/[^\p{L}\p{N}]*$/u)![0];
      const word = r.slice(pre.length, r.length - post.length);
      words.push(norm(r));
      raw.push(word);
      return { pre, word, post, i: words.length - 1 };
    }),
  );
  return { lines, words, raw };
}

type Probe = { f: Fault; r: Fit; m: number; t: ReturnType<typeof setTimeout> };

export class Reader {
  readonly lines: Piece[][];
  readonly W: string[];
  readonly raw: string[];
  private ends = new Set<number>(); // words followed by punctuation
  private S: Marks = [];
  private pos = 0;
  private rec: Rec | null = null;
  private on = false;
  private hold = false; // the page is talking, so it does not listen
  private ending = false;
  private seen = 0;
  private t0 = 0;
  private t1 = 0;
  private paused = 0;
  private away = 0; // when the reading was paused
  private fails = 0;
  private waiting = -1;
  private tries: Record<number, number> = {};
  private gap = false;
  private probe: Probe | null = null;
  private faultKey = "";
  private faultT?: ReturnType<typeof setTimeout>;
  private endT?: ReturnType<typeof setTimeout>;
  private view: View = { marks: [], at: 0, on: false, waiting: -1, say: { k: "idle" }, result: null, closing: false };
  private subs = new Set<() => void>();

  constructor(readonly text: Text) {
    const s = split(text);
    this.lines = s.lines;
    this.W = s.words;
    this.raw = s.raw;
    s.lines.forEach((l) => l.forEach((p, j) => { if (p.i >= 0 && (p.post || j === l.length - 1)) this.ends.add(p.i); }));
  }
  subscribe = (f: () => void) => {
    this.subs.add(f);
    return () => { this.subs.delete(f); };
  };
  get = () => this.view;
  private show(v: Partial<View>) {
    this.view = { ...this.view, on: this.on, waiting: this.waiting, closing: this.ending, ...v };
    this.subs.forEach((f) => f());
  }

  toggle() {
    if (this.on) this.stop();
    else this.start();
  }
  reset() {
    this.cancel();
    this.S = [];
    this.pos = this.t0 = this.t1 = this.paused = this.away = 0;
    this.waiting = -1;
    this.tries = {};
    this.show({ marks: [], at: 0, say: { k: "idle" }, result: null });
  }
  start() {
    if (!recogniser()) return this.show({ say: { k: "unsupported" } });
    hush();
    if (this.pos >= this.W.length || this.view.result) this.reset();
    if (this.t0 && this.away) this.paused += Date.now() - this.away;
    this.away = 0;
    this.on = true;
    this.ending = this.hold = this.gap = false;
    this.probe = null;
    this.fails = 0;
    this.show({ say: { k: "listen" } });
    this.listen();
  }
  /* Ends the reading and shows the result. */
  stop() {
    this.quiet();
    if (!this.on || this.ending) return;
    this.ending = true;
    this.show({});
    if (this.hold) return hush();
    const r = this.rec;
    try { r?.stop(); } catch { /* already closed */ }
    setTimeout(() => { if (this.rec === r && this.ending) this.finish(); }, 2500);
  }
  /* Ends it without a result, as when leaving the page. */
  cancel() {
    this.quiet();
    hush();
    const r = this.rec;
    this.rec = null;
    this.on = this.hold = this.ending = false;
    try { r?.abort(); } catch { /* already closed */ }
    this.show({});
  }
  /* Closes the microphone and keeps the place in the text; start() goes on from there. */
  pause() {
    if (!this.on || this.ending) return hush();
    this.cancel();
    this.away = Date.now();
    this.show({ marks: this.S, at: this.pos, say: { k: "paused" } });
  }
  private quiet() {
    clearTimeout(this.endT);
    clearTimeout(this.faultT);
    this.faultKey = "";
    if (this.probe) clearTimeout(this.probe.t);
    this.probe = null;
  }

  private listen() {
    const r = (this.rec = new (recogniser()!)());
    this.seen = 0;
    r.lang = "de-DE";
    r.continuous = true;
    r.interimResults = true;
    r.maxAlternatives = 4;
    r.onresult = (e) => {
      if (r !== this.rec || this.hold) return;
      const now = Date.now();
      if (!this.t0) this.t0 = now - 500;
      this.t1 = now;
      this.fails = 0;
      let live = "";
      for (let i = this.seen; i < e.results.length; i++) {
        const x = e.results[i];
        if (x.isFinal) {
          this.seen = i + 1;
          this.commit(Array.from(x, (a) => a.transcript));
        } else live += " " + x[0].transcript;
        if (this.hold) return;
      }
      this.guess(live);
    };
    r.onerror = (e) => {
      if (r !== this.rec) return;
      if (["not-allowed", "service-not-allowed", "audio-capture"].includes(e.error)) {
        this.on = false;
        this.show({ say: { k: e.error === "audio-capture" ? "nomic" : "blocked" } });
      } else if (e.error === "network" && ++this.fails > 3) {
        this.on = false;
        this.show({ say: { k: "network" } });
      }
    };
    r.onend = () => {
      if (r !== this.rec || this.hold) return;
      if (this.probe) {
        const p = this.probe;
        clearTimeout(p.t);
        this.probe = null;
        this.stopAt(p.f, p.r, p.m);
      } else if (this.on && !this.ending) {
        this.gap = true;
        setTimeout(() => { if (r === this.rec && this.on && !this.ending && !this.hold) this.listen(); }, this.fails ? 800 : 60);
      } else this.finish();
    };
    try {
      r.start();
    } catch {
      this.on = false;
      this.finish();
    }
  }

  /* What Chrome thinks so far. It still changes, so a mistake must hold still before it is doubted. */
  private guess(live: string) {
    const j = judge([live], this.W, this.S, this.pos, this.gap);
    if (!j || j.weak) return this.show({ marks: this.S, at: this.pos });
    clearTimeout(this.endT);
    const N = apply(this.S, j.r, j.m, true);
    let at = j.r.end;
    if (getData().settings.stop) {
      const f = fault(j.r, this.S, j.m), key = f ? `${f.k}${f.s}${f.h}` : "";
      if (key !== this.faultKey && !this.probe) {
        clearTimeout(this.faultT);
        this.faultKey = key;
        if (f) {
          const wait = !f.last ? (f.s === "skip" ? 500 : 200) : this.W[f.k].startsWith(f.h!) ? 1200 : 600;
          this.faultT = setTimeout(() => this.doubt(f, j.r, j.m), wait);
        }
      }
      if (f) at = f.k;
      this.praise(N, at);
      this.show({ marks: N, at });
      if (f) return;
    } else this.show({ marks: N, at });
    if (at >= this.W.length && N[this.W.length - 1]?.s === "ok") this.endT = setTimeout(() => this.stop(), 900);
  }
  /* Final versions of a phrase. */
  private commit(alts: string[]) {
    const best = judge(alts, this.W, this.S, this.pos, this.gap);
    if (!best) return;
    if (this.probe) clearTimeout(this.probe.t);
    this.probe = null;
    clearTimeout(this.faultT);
    this.faultKey = "";
    if (best.weak) return; // wait for more before judging
    this.gap = false;
    const { stop } = getData().settings;
    if (stop) {
      const f = fault(best.r, this.S, best.m);
      if (f) return this.stopAt(f, best.r, best.m);
    }
    this.S = apply(this.S, best.r, best.m, false);
    this.pos = best.r.end;
    if (stop) this.praise(this.S, this.pos);
    this.show({ marks: this.S, at: this.pos });
    if (this.pos >= this.W.length) {
      clearTimeout(this.endT);
      this.endT = setTimeout(() => this.stop(), 300);
    }
  }
  /* Before stopping, close the phrase so Chrome sends its final versions of it. commit() then stops,
     or lets the reader go on if any version has the word right. */
  private doubt(f: Fault, r: Fit, m: number) {
    if (!this.on || this.hold || this.ending || this.probe) return;
    this.probe = { f, r, m, t: setTimeout(() => { if (this.probe) { this.probe = null; this.stopAt(f, r, m); } }, 1300) };
    try { this.rec?.stop(); } catch { /* already closed */ }
  }
  /* Stops on the mistake: closes the microphone (or it would hear the page), says the right word,
     then listens again from that word. After two misses on one word the reader moves on. */
  private async stopAt(f: Fault, r: Fit, m: number) {
    if (!this.on || this.hold || this.ending) return;
    this.quiet();
    this.hold = true;
    this.gap = false;
    const began = Date.now(), old = this.rec!;
    // Words already read well past the mistake stay done, so only the wrong one must be repeated.
    this.S = apply(this.S, { ops: r.ops.filter((o) => o.k < f.k || o.s === "ok") }, m, false);
    for (const k of f.ks) this.S[k] = f.s === "bad" ? { s: "bad", h: f.h } : { s: "skip" };
    const n = (this.tries[f.k] = (this.tries[f.k] || 0) + 1), final = n >= 2;
    this.pos = final ? f.k + 1 : f.k;
    this.waiting = final ? -1 : f.k;
    const ks = f.ks.slice(0, 4), right = ks.map((k) => this.raw[k]).join(" ");
    // Said with the words after it, so the voice reads it as in the sentence and the retry has context.
    let rest = "";
    for (let k = ks[ks.length - 1], c = 0; c < 2 && k + 1 < this.W.length && !this.ends.has(k); c++) rest += " " + this.raw[++k];
    this.show({ marks: this.S, at: this.pos, say: { k: "fix", heard: f.h, right, rest, final } });
    const closed = new Promise<void>((ok) => { old.onend = () => ok(); setTimeout(ok, 600); });
    try { old.abort(); } catch { /* already closed */ }
    await Promise.all([speak(right + rest, 0.8), closed]);
    await new Promise((ok) => setTimeout(ok, 120));
    if (this.rec !== old) return;
    this.paused += Date.now() - began;
    this.hold = false;
    this.gap = true;
    if (this.ending || this.pos >= this.W.length) {
      this.ending = true;
      this.finish();
    } else if (this.on) this.listen();
  }
  private praise(st: Marks, at: number) {
    if (this.waiting < 0) return;
    const ok = st[this.waiting]?.s === "ok";
    if (!ok && at <= this.waiting) return;
    this.waiting = -1;
    this.show({ say: { k: ok ? "good" : "go" } });
  }
  /* The reader says the stop was wrong: go on, and never stop again for this pair. */
  accept() {
    const k = this.waiting;
    if (k < 0) return;
    const h = this.S[k]?.h;
    if (h) update((d) => ({ pairs: [...new Set([...d.pairs, `${h}|${this.W[k]}`])].slice(-300) }));
    this.S = this.S.slice();
    for (let i = k; this.S[i] && (i === k || this.S[i]!.s === "skip"); i++) this.S[i] = { s: "ok" };
    this.pos = k;
    while (this.S[this.pos]?.s === "ok") this.pos++;
    this.waiting = -1;
    this.show({ marks: this.S, at: this.pos, say: { k: "sorry" } });
    if (this.hold) hush();
    else if (this.pos >= this.W.length) this.stop();
  }

  private finish() {
    const had = this.ending;
    this.on = this.ending = false;
    this.rec = null;
    this.waiting = -1;
    if (!had || !this.S.length) return this.show(had ? { say: { k: "idle" } } : {});
    const reach = Math.max(this.pos, this.S.length);
    const misses: Miss[] = [], clean: string[] = [];
    let read = 0;
    this.S.forEach((m, i) => {
      if (!m) return;
      if (m.s === "ok") read++;
      if (m.s === "ok" && !m.fixed) clean.push(this.raw[i]);
      else misses.push({ i, w: this.raw[i], heard: m.h, s: m.s === "ok" ? "fixed" : m.s });
    });
    const acc = Math.round((100 * clean.length) / Math.max(1, reach));
    const wpm = Math.round(read / (Math.max(1000, this.t1 - this.t0 - this.paused) / 60000));
    const runs = getData().runs, before = runs[runs.length - 1], whole = reach >= this.W.length * 0.8;
    this.show({ marks: this.S, at: this.pos, say: { k: "done" }, result: { acc, wpm, misses, before, whole } });
    if (reach > 4) saveRun({ id: this.text.id, title: this.text.title, at: Date.now(), acc, wpm, words: read }, misses.map((m) => ({ w: m.w, heard: m.heard })), clean, whole && !/^(again|drill)/.test(this.text.id));
  }
  /* The sentences that held a mistake, as a new short text. */
  hardLines(): Text {
    const bad = new Set(this.view.result?.misses.map((m) => m.i));
    return { id: "again", title: this.text.title, topic: this.text.topic, lines: this.text.lines.filter((_, j) => this.lines[j].some((p) => bad.has(p.i))) };
  }
}

/* A practice text for one hard word: up to four sentences of the library that hold it. */
export function drill(word: string, texts: Text[]): Text | null {
  const w = norm(word), got = new Map<string, Text["lines"][0]>();
  for (const t of texts) for (const l of t.lines) if (got.size < 4 && !got.has(l.de) && toks(l.de).includes(w)) got.set(l.de, l);
  return got.size ? { id: "drill-" + w, title: word, lines: [...got.values()] } : null;
}
