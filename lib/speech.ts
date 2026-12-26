"use client";
/* The voice that reads German aloud: the browser's own, free. */
import { getData } from "./store";

const POOR = /eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley/i;
const synth = () => (typeof window === "undefined" ? undefined : window.speechSynthesis);

export function voices(): SpeechSynthesisVoice[] {
  const all = (synth()?.getVoices() || []).filter((v) => /^de([-_]|$)/i.test(v.lang));
  const good = all.filter((v) => !POOR.test(v.name));
  const rank = (v: SpeechSynthesisVoice) => (/premium|enhanced|siri|erweitert|natural/i.test(v.name) ? 0 : /google/i.test(v.name) ? 1 : 2);
  return (good.length ? good : all).sort((a, b) => rank(a) - rank(b));
}
export function onVoices(f: () => void) {
  const s = synth();
  s?.addEventListener?.("voiceschanged", f);
  return () => s?.removeEventListener?.("voiceschanged", f);
}

let turn = 0;
export function hush() {
  turn++;
  synth()?.cancel();
}
/* Says the parts one after the other; resolves when done or when something else starts talking. */
export async function speak(parts: string | string[], rate?: number, onPart?: (i: number) => void): Promise<boolean> {
  const s = synth(), my = ++turn;
  if (!s) return false;
  s.cancel();
  const list = voices(), { voice, slow } = getData().settings;
  const v = list.find((x) => x.name === voice) || list[0];
  for (const [i, part] of [parts].flat().entries()) {
    if (my !== turn) return false;
    onPart?.(i);
    await new Promise<void>((ok) => {
      const u = new SpeechSynthesisUtterance(part);
      u.lang = "de-DE";
      if (v) u.voice = v;
      u.rate = rate ?? (slow ? 0.7 : 0.95);
      const limit = setTimeout(ok, 4000 + part.length * 200); // some browsers forget to say they finished
      u.onend = u.onerror = () => {
        clearTimeout(limit);
        ok();
      };
      s.speak(u);
    });
  }
  return my === turn;
}
