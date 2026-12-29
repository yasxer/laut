"use client";
/* Follows a reader through one text: microphone in, marks per word out. Framework-free; see useReader below. */
import { apply, fault, judge, norm, toks, type Fault, type Fit, type Marks } from "./core.ts";
import { hush, prime, speak } from "./speech.ts";
import { getData, saveRun, update } from "./store.ts";
import type { Text } from "./texts";

/* The browser's recogniser has no types in TypeScript's own library. */
type Heard = { isFinal: boolean; length: number; [i: number]: { transcript: string; confidence?: number } };
type Rec = {
  lang: string; continuous: boolean; interimResults: boolean; maxAlternatives: number;
  onresult: ((e: { results: ArrayLike<Heard> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  onstart: (() => void) | null;
  onspeechstart: (() => void) | null;
  start(): void; stop(): void; abort(): void;
};
const recogniser = (): (new () => Rec) | undefined => {
  const w = window as unknown as Record<string, new () => Rec>;
  return w.SpeechRecognition || w.webkitSpeechRecognition;
};
const ANDROID = typeof navigator !== "undefined" && /android/i.test(navigator.userAgent);
export const canListen = () => typeof window !== "undefined" && !!recogniser();

export type Piece = { pre: string; word: string; post: string; i: number }; // i = -1: punctuation only
export type Say =
  | { k: "idle" | "opening" | "listen" | "paused" | "good" | "go" | "sorry" | "unsupported" | "blocked" | "nomic" | "network" | "service" | "dead" | "tap" | "mute" | "done" }
  | { k: "fix"; heard?: string; right: string; rest: string; final: boolean; turn: boolean; quiet?: boolean };
export type Miss = { i: number; w: string; heard?: string; s: "bad" | "skip" | "fixed" };
export type Result = { acc: number; wpm: number; misses: Miss[]; before?: { acc: number; wpm: number }; whole: boolean };
export type View = { marks: Marks; at: number; on: boolean; waiting: number; say: Say; result: Result | null; closing: boolean; open: boolean; talking: boolean };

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

export function isIOS() {
  return typeof navigator !== "undefined" && (/iphone|ipad|ipod/i.test(navigator.userAgent) ||
    (/macintosh/i.test(navigator.userAgent) && navigator.maxTouchPoints > 1));
}

export class Reader {
  readonly lines: Piece[][];
  readonly W: string[];
  readonly raw: string[];
  private ends = new Set<number>(); // words followed by punctuation
  private S: Marks = [];
  private pos = 0;
  private rec: Rec | null = null;
  private on = false;
  private open = false; // the microphone really runs, as told by the browser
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
  private held = ""; // words too few to judge, kept until more come
  private weak = 0;
  private live = "";
  private lost = 0; // times in a row the microphone gave nothing
  private deaf = 0; // sessions in a row without one word
  private since = 0; // last sign of life from the microphone
  private spoke = 0; // when it noticed a voice, until words come
  private watch?: ReturnType<typeof setInterval>;
  private allowed = false;
  private closingT?: ReturnType<typeof setTimeout>;
  private faultT?: ReturnType<typeof setTimeout>;
  private endT?: ReturnType<typeof setTimeout>;
  private view: View = { marks: [], at: 0, on: false, waiting: -1, say: { k: "idle" }, result: null, closing: false, open: false, talking: false };
  private subs = new Set<() => void>();

  readonly text: Text;
  constructor(text: Text) {
    this.text = text;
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
    this.view = { ...this.view, on: this.on, waiting: this.waiting, closing: this.ending, open: this.open, talking: this.hold, ...v };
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
    prime();
    if (this.pos >= this.W.length || this.view.result) this.reset();
    if (this.t0 && this.away) this.paused += Date.now() - this.away;
    this.away = 0;
    this.on = true;
    this.ending = this.hold = this.gap = false;
    this.fails = this.lost = this.weak = this.deaf = 0;
    this.held = "";
    this.show({ say: { k: "opening" } });
    // While the browser is still asking for permission, a silent microphone is no fault.
    navigator.permissions?.query({ name: "microphone" as PermissionName }).then((p) => { this.allowed = p.state === "granted"; }, () => {});
    this.listen();
  }
  /* Ends the reading and shows the result. */
  stop() {
    if (!this.on || this.ending) return;
    this.quiet();
    this.ending = true;
    this.show({});
    if (this.hold) return hush();
    if (this.rec?.onend) this.closePhrase(this.rec);
    else this.finish();
  }
  /* Ends it without a result, as when leaving the page. */
  cancel() {
    this.quiet();
    hush();
    const r = this.rec;
    this.rec = null;
    this.on = this.hold = this.ending = this.open = false;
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
    clearInterval(this.watch);
    clearTimeout(this.endT);
    clearTimeout(this.faultT);
    clearTimeout(this.closingT);
    this.closingT = undefined;
  }

  private listen() {
    const r = (this.rec = new (recogniser()!)());
    this.seen = 0;
    this.live = "";
    this.open = false;
    this.spoke = 0;
    this.since = Date.now();
    clearInterval(this.watch);
    this.watch = setInterval(() => this.check(r), 400);
    if (++this.deaf > 3 && this.view.say.k !== "fix") this.show({ say: { k: "mute" } });
    r.lang = "de-DE";
    r.continuous = !ANDROID; // there, one long session repeats every word it has already given
    r.interimResults = true;
    r.maxAlternatives = 4;
    r.onstart = () => {
      if (r !== this.rec) return;
      this.open = this.allowed = true;
      this.since = Date.now();
      const s = this.view.say;
      this.show(s.k === "fix" ? { say: { ...s, turn: true } } : s.k === "opening" ? { say: { k: "listen" } } : {});
    };
    r.onspeechstart = () => { if (r === this.rec && !this.spoke) this.spoke = Date.now(); };
    r.onresult = (e) => {
      if (r !== this.rec || this.hold) return;
      const now = Date.now();
      this.since = now;
      this.spoke = this.lost = this.deaf = 0;
      if (this.view.say.k === "mute") this.show({ say: { k: "listen" } });
      if (!this.t0) this.t0 = now - 500;
      this.t1 = now;
      this.fails = 0;
      let live = "";
      for (let i = this.seen; i < e.results.length; i++) {
        const x = e.results[i];
        if (!x.length) continue;
        if (x.isFinal && !(ANDROID && x[0].confidence === 0)) {
          this.seen = i + 1;
          this.commit(Array.from(x, (a) => a.transcript));
        } else live += " " + x[0].transcript;
        if (this.hold) return;
      }
      this.live = live;
      this.guess(live);
    };
    r.onerror = (e) => {
      if (r !== this.rec || this.hold || this.ending) return;
      if (e.error === "not-allowed" && this.allowed) this.halt("tap"); // allowed before: this browser wants a new tap
      else if (e.error === "not-allowed") this.halt("blocked");
      else if (e.error === "audio-capture") this.halt("nomic");
      else if (e.error === "service-not-allowed" || e.error === "language-not-supported") this.halt("service");
      else if (e.error === "network" && ++this.fails > 3) this.halt("network");
    };
    r.onend = () => {
      if (r !== this.rec || this.hold) return;
      this.quiet();
      r.onstart = r.onspeechstart = r.onresult = r.onerror = r.onend = null;
      this.open = false;
      // Some sessions end with only a partial transcript. Keep the latest revision once.
      if (this.live.trim()) this.commit([this.live]);
      if (this.hold) return;
      if (this.ending || this.pos >= this.W.length) {
        this.ending = true;
        return this.finish();
      }
      this.gap = true;
      this.show({});
      // Closing at once again and again is a microphone that does not work, not a silent reader.
      if (Date.now() - this.since < 700 && !this.fails && ++this.lost > 5) return this.halt("dead");
      setTimeout(() => { if (r === this.rec && this.on && !this.ending && !this.hold) this.listen(); }, this.fails ? 800 : this.lost > 1 ? 300 : 60);
    };
    try {
      r.start();
    } catch {
      // The last session is still closing: try again in a moment.
      if (++this.lost > 5) return this.halt("dead");
      setTimeout(() => { if (r === this.rec && this.on && !this.ending && !this.hold) this.listen(); }, 350);
    }
  }
  /* Chrome sometimes opens the microphone and then never answers. This notices and opens it again. */
  private check(r: Rec) {
    if (r !== this.rec || !this.on || this.hold || this.ending || this.closingT) return;
    const now = Date.now(), idle = now - this.since, s = this.view.say;
    if (!this.open) {
      if (this.allowed && idle > 2500) this.reopen(r);
    } else if (this.spoke && now - this.spoke > 3500) this.reopen(r, true);
    else if (idle > (this.deaf ? 5500 : 9000)) this.reopen(r, true); // sooner while no word has come yet
    else if (idle > 4500 && s.k === "fix" && this.waiting >= 0 && !s.quiet) this.show({ say: { ...s, quiet: true } });
  }
  private reopen(r: Rec, silent = false) {
    if (this.live.trim()) return this.closePhrase(r);
    clearInterval(this.watch);
    if (!silent && ++this.lost > 4) return this.halt("dead");
    this.open = false;
    this.gap = true;
    this.show({});
    r.onresult = r.onerror = r.onstart = r.onspeechstart = null;
    this.closingT = setTimeout(() => { if (this.rec === r) r.onend?.(); }, 700);
    try { r.abort(); } catch { /* already closed */ }
  }
  /* The microphone cannot go on. The place in the text is kept. */
  private halt(k: "tap" | "blocked" | "nomic" | "service" | "network" | "dead") {
    this.pause();
    this.show({ say: { k } });
  }

  /* Interim results can change or disappear. Never act on an older revision. */
  private guess(live: string) {
    clearTimeout(this.faultT);
    if (this.pos < this.W.length) clearTimeout(this.endT);
    const j = judge([this.held + " " + live], this.W, this.S, this.pos, this.gap);
    if (!j || j.weak) return this.show({ marks: this.S, at: this.pos });
    const N = apply(this.S, j.r, j.m, true);
    let at = j.r.end;
    if (getData().settings.stop) {
      const f = fault(j.r, this.S, j.m);
      if (f) {
        at = f.k;
        // On iOS wait for a pause in transcript updates before stopping the mic.
        const wait = isIOS() ? 1500 : f.last ? 1200 : 650;
        this.faultT = setTimeout(() => {
          if (this.rec && this.on && !this.hold && !this.ending) this.closePhrase(this.rec);
        }, wait);
      }
      this.praise(N, at);
      this.show({ marks: N, at });
      if (f) return;
    } else this.show({ marks: N, at });
    if (at >= this.W.length && N[this.W.length - 1]?.s === "ok") this.endT = setTimeout(() => this.stop(), 900);
  }
  /* Final versions of a phrase. */
  private commit(alts: string[]) {
    this.live = "";
    const best = judge(alts.map((a) => this.held + " " + a), this.W, this.S, this.pos, this.gap);
    if (!best) return;
    clearTimeout(this.faultT);
    if (best.weak && ++this.weak < 3) { // wait for more before judging, but not for ever
      this.held += " " + alts[0];
      return;
    }
    this.held = "";
    this.weak = 0;
    this.gap = false;
    const { stop } = getData().settings;
    if (stop && !this.ending) {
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
  /* Ask for a final transcript before restarting or finishing. If the browser never
     sends end, use the same path with the latest available words. */
  private closePhrase(r: Rec) {
    if (this.closingT) return;
    this.closingT = setTimeout(() => {
      if (this.rec !== r || this.hold) return;
      r.onerror = null;
      try { r.abort(); } catch { /* already closed */ }
      r.onend?.();
    }, this.ending ? 2500 : 1500);
    try { r.stop(); } catch { /* let the timeout finish the session */ }
  }
  /* Stops on the mistake: closes the microphone (or it would hear the page), says the right word,
     then listens again from that word. After two misses on one word the reader moves on. */
  private async stopAt(f: Fault, r: Fit, m: number) {
    if (!this.on || this.hold || this.ending) return;
    this.quiet();
    this.held = "";
    this.weak = 0;
    // Words already read well past the mistake stay done, so only the wrong one must be repeated.
    this.S = apply(this.S, { ops: r.ops.filter((o) => o.k < f.k || o.s === "ok") }, m, false);
    for (const k of f.ks) this.S[k] = f.s === "bad" ? { s: "bad", h: f.h } : { s: "skip" };
    const n = (this.tries[f.k] = (this.tries[f.k] || 0) + 1), final = n >= 2;
    this.pos = final ? f.k + 1 : f.k;
    this.waiting = final ? -1 : f.k;
    const ks = f.ks.slice(0, 4), right = ks.map((k) => this.raw[k]).join(" ");
    // Shown with the words after it: a retry of several words is recognised better. Only the wrong one is said aloud,
    // as the microphone is closed meanwhile.
    let rest = "";
    for (let k = ks[ks.length - 1], c = 0; c < 2 && k + 1 < this.W.length && !this.ends.has(k); c++) rest += " " + this.raw[++k];
    await this.tell(right, { k: "fix", heard: f.h, right, rest, final, turn: false });
  }
  /* The page talks with the microphone closed, then listens again. */
  private async tell(text: string, say: Say) {
    const began = Date.now(), old = this.rec!;
    this.quiet();
    this.hold = true;
    this.open = this.gap = false;
    this.live = "";
    this.show({ marks: this.S, at: this.pos, say });
    const closed = new Promise<void>((ok) => {
      if (!old.onend) return ok();
      old.onend = () => ok();
      setTimeout(ok, 600);
      try { old.abort(); } catch { /* already closed */ }
    });
    // Let mobile browsers release the microphone before starting the speaker.
    if (ANDROID || isIOS()) await closed.then(() => new Promise((ok) => setTimeout(ok, 150)));
    if (this.rec === old && !this.ending && this.view.say === say) await Promise.all([speak(text, 0.8), closed]);
    await new Promise((ok) => setTimeout(ok, 120));
    if (this.rec !== old) return;
    this.paused += Date.now() - began;
    this.hold = false;
    this.gap = true;
    if (this.ending || this.pos >= this.W.length) {
      this.ending = true;
      this.finish();
    } else if (this.on) {
      this.show({});
      this.listen();
    }
  }
  /* Says the word being waited for once more. */
  repeat() {
    const s = this.view.say;
    if (this.on && !this.hold && !this.ending && this.waiting >= 0 && s.k === "fix") this.tell(s.right, { ...s, turn: false, quiet: false });
  }
  /* Leaves the word as a mistake and goes on after it. */
  skip() {
    if (this.waiting < 0) return;
    this.pos = this.waiting + 1;
    while (this.S[this.pos]?.s === "skip") this.pos++;
    this.waiting = -1;
    this.gap = true;
    this.show({ marks: this.S, at: this.pos, say: { k: "go" } });
    if (this.hold) hush();
    else if (this.pos >= this.W.length) this.stop();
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
    this.quiet();
    this.on = this.ending = this.open = this.hold = false;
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
