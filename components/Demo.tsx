"use client";
/* The home page picture: short readings that show what Laut does. Stands still under reduced motion. */
import { Mic, Volume2 } from "lucide-react";
import { useEffect, useState } from "react";

// Mistakes that Laut really catches: the word that is misread, and what is said in its place.
const READS = [
  { words: "Heute koche ich eine Suppe in der Küche.".split(" "), bad: 7, right: "Küche", said: "Kuchen" },
  { words: "Ich nehme meine Tasche mit.".split(" "), bad: 3, right: "Tasche", said: "Tasse" },
  { words: "Im Winter liegt viel Schnee.".split(" "), bad: 4, right: "Schnee", said: "schnell" },
];
const WAVE = [30, 52, 74, 40, 62, 96, 70, 44, 82, 58, 34, 66, 100, 76, 48, 28, 56, 88, 64, 38, 72, 92, 54, 32, 60, 84, 46, 68, 36, 24];

export default function Demo() {
  // "at" is the word being read; at the bad one: first corrected (step 1), then waited for (step 2), then read on.
  const [{ r, at, step }, set] = useState({ r: 0, at: READS[0].bad, step: 1 });
  const { words, bad, right, said } = READS[r], wrong = step > 0, end = at >= words.length;
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => set((s) => {
      const x = READS[s.r];
      if (s.at >= x.words.length) return { r: (s.r + 1) % READS.length, at: 0, step: 0 };
      if (s.at === x.bad && s.step < 2) return { ...s, step: s.step + 1 };
      return { ...s, at: s.at + 1, step: 0 };
    }), end ? 1700 : wrong ? 1900 : 430);
    return () => clearTimeout(t);
  }, [at, step, end, wrong]);
  return (
    <div className="demo" role="img" aria-label="مثال: نص ألماني، وLaut يوقفك عند كلمة Küche عندما تقول Kuchen">
      <p aria-hidden lang="de">
        {words.map((w, i) => {
          const c = i < at ? "ok" : i > at ? "" : wrong ? "bad" : "now";
          return <span key={w}><span className={"w " + c} data-h={c === "bad" ? said : undefined}>{w}</span> </span>;
        })}
      </p>
      <div aria-hidden className="demodock">
        <span className="mic">{step === 1 ? <Volume2 size={24} /> : <Mic size={24} />}</span>
        <span className="says">{wrong ? <>قلت <s lang="de">{said}</s>. {step === 1 ? "استمع" : "دورك الآن، أعد"}: <b lang="de">{right}</b></> : end ? "أحسنت، أكملت الجملة." : at > bad ? "جيد، أكمل…" : "أستمع إليك…"}</span>
        <span className={"wave" + (step === 1 || end ? "" : " on")}>{WAVE.map((h, i) => <i key={i} style={{ height: h + "%", animationDelay: -((i * 7) % 12) / 10 + "s" }} />)}</span>
      </div>
    </div>
  );
}
