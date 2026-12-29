"use client";
/* The voice that reads German aloud: the browser's own, free. */
import { useSyncExternalStore } from "react";
import { getData } from "./store.ts";

const POOR = /eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley/i;
const synth = () => (typeof window === "undefined" ? undefined : window.speechSynthesis);

export function voices(): SpeechSynthesisVoice[] {
  const all = (synth()?.getVoices() || []).filter((v) => /^de([-_]|$)/i.test(v.lang));
  const good = all.filter((v) => !POOR.test(v.name));
  // Voices on the device come before the online ones, which start late and sometimes not at all.
  const rank = (v: SpeechSynthesisVoice) => (/premium|enhanced|siri|erweitert|natural/i.test(v.name) ? 0 : v.localService ? 1 : 2);
  return (good.length ? good : all).sort((a, b) => rank(a) - rank(b));
}
export function onVoices(f: () => void) {
  const s = synth();
  s?.addEventListener?.("voiceschanged", f);
  return () => s?.removeEventListener?.("voiceschanged", f);
}

let turn = 0;
let halt: (() => void) | null = null; // ends the word being said now
let current: SpeechSynthesisUtterance | null = null; // Chrome drops one that nothing points to, and its end is never told
export function hush() {
  turn++;
  const s = synth();
  if (halt || s?.speaking || s?.pending) s?.cancel();
  halt?.();
}
/* Called during a tap: iPhones and Safari only talk later if they were first asked to in one. */
export function prime() {
  const s = synth();
  if (!s || !APPLE.test(navigator.userAgent)) return;
  const u = (current = new SpeechSynthesisUtterance(" "));
  u.volume = 0;
  s.speak(u);
}
// Every browser on an iPhone is Safari inside; iPads call themselves Macs.
const APPLE = /iphone|ipad|^((?!chrome|android).)*safari/i;
/* The voice to use, and another one on the device if it stays silent. */
function pick() {
  const list = voices(), v = list.find((x) => x.name === getData().settings.voice) || list[0];
  return [v, list.find((x) => x.localService && x !== v)];
}

/* True once this device was asked to speak German and never did. */
let mute = false;
const subs = new Set<() => void>();
function setMute(m: boolean) {
  if (m === mute) return;
  mute = m;
  subs.forEach((f) => f());
}
export const useMute = () => useSyncExternalStore((f) => { subs.add(f); return () => { subs.delete(f); }; }, () => mute, () => false);

/* One try with one voice: "late" when it did not start in time, "failed" when the device refused. */
const say = (s: SpeechSynthesis, text: string, v: SpeechSynthesisVoice | undefined, rate: number, patience: number) =>
  new Promise<"said" | "late" | "failed">((ok) => {
    const u = (current = new SpeechSynthesisUtterance(text));
    let t = setTimeout(() => done("late"), patience);
    const done = (r: "said" | "late" | "failed") => {
      clearTimeout(t);
      u.onstart = u.onend = u.onerror = halt = null;
      ok(r);
    };
    halt = () => done("late");
    u.lang = "de-DE";
    if (v) u.voice = v;
    u.rate = rate;
    u.onstart = () => {
      clearTimeout(t);
      t = setTimeout(() => done("late"), 2500 + (text.length * 150) / rate); // some browsers forget to say they finished
    };
    u.onend = () => done("said");
    u.onerror = () => done("failed");
    try {
      if (s.paused) s.resume();
      s.speak(u);
    } catch {
      done("failed");
    }
  });
/* Says the parts one after the other; resolves when done or when something else starts talking. */
export async function speak(parts: string | string[], rate?: number, onPart?: (i: number) => void): Promise<boolean> {
  const s = synth();
  hush();
  const my = turn;
  if (!s) { setMute(true); return false; }
  const [v, spare] = pick();
  for (const [i, part] of [parts].flat().entries()) {
    if (my !== turn) return false;
    onPart?.(i);
    const r = rate ?? (getData().settings.slow ? 0.7 : 0.95);
    // Phones may put the voice to sleep: it can then refuse once, or start only after seconds. So ask again, and wait
    // longer when there is no other voice; not on every word, though, once the device has proved silent.
    const end = Date.now() + (mute ? 1500 : 7000);
    let did = await say(s, part, v, r, spare ? 1800 : end - Date.now());
    for (let n = 1; did !== "said" && my === turn && n < 4 && Date.now() < end - 300; n++) {
      s.cancel();
      await new Promise((ok) => setTimeout(ok, 150 * n));
      if (my !== turn) return false;
      did = await say(s, part, n % 2 ? spare || v : v, r, end - Date.now());
    }
    if (my !== turn) return false;
    setMute(did !== "said");
    if (did !== "said") {
      s.cancel();
      current = null;
      return false;
    }
  }
  current = null;
  return true;
}
