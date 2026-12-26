"use client";
/* The voice that reads German aloud: the browser's own, free. */
import { getData } from "./store";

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
let current: SpeechSynthesisUtterance | null = null; // Chrome drops one that nothing points to, and its end is never told
export function hush() {
  turn++;
  const s = synth();
  if (s?.speaking || s?.pending) s.cancel();
}
/* Safari only talks later if it was first asked to during a click. */
export function prime() {
  const s = synth();
  if (!s || !/^((?!chrome|android|crios).)*safari/i.test(navigator.userAgent)) return;
  const u = new SpeechSynthesisUtterance(" ");
  u.volume = 0;
  s.speak(u);
}
/* One try with one voice: false when it never started. */
const say = (s: SpeechSynthesis, text: string, v: SpeechSynthesisVoice | undefined, rate: number) =>
  new Promise<boolean>((ok) => {
    const u = (current = new SpeechSynthesisUtterance(text));
    let began = false, t = setTimeout(() => done(), 1800);
    const done = () => {
      clearTimeout(t);
      u.onstart = u.onend = u.onerror = null;
      ok(began);
    };
    u.lang = "de-DE";
    if (v) u.voice = v;
    u.rate = rate;
    u.onstart = () => {
      began = true;
      clearTimeout(t);
      t = setTimeout(done, 2000 + (text.length * 130) / rate); // some browsers forget to say they finished
    };
    u.onend = () => { began = true; done(); };
    u.onerror = done;
    s.resume(); // a voice left paused would stay silent
    s.speak(u);
  });
/* Says the parts one after the other; resolves when done or when something else starts talking. */
export async function speak(parts: string | string[], rate?: number, onPart?: (i: number) => void): Promise<boolean> {
  const s = synth();
  hush();
  const my = turn;
  if (!s) return false;
  const list = voices(), { voice, slow } = getData().settings;
  const v = list.find((x) => x.name === voice) || list[0], spare = list.find((x) => x.localService && x !== v);
  for (const [i, part] of [parts].flat().entries()) {
    if (my !== turn) return false;
    onPart?.(i);
    const r = rate ?? (slow ? 0.7 : 0.95);
    if (!(await say(s, part, v, r)) && my === turn) {
      s.cancel();
      if (spare) await say(s, part, spare, r);
    }
  }
  if (my === turn) current = null;
  return my === turn;
}
