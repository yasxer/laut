"use client";
/* The home page picture: a short reading that shows what Laut does. Stands still under reduced motion. */
import { Mic } from "lucide-react";
import { useEffect, useState } from "react";

const WORDS = ["Heute", "koche", "ich", "eine", "Suppe", "in", "der", "Küche."];
const BAD = 7;
// step 0..7: words read; 8: mistake; 9: still correcting; 10: repeated right; 11: rest
export default function Demo() {
  const [n, setN] = useState(8);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => setN((x) => (x + 1) % 12), n >= 8 ? 1500 : 420);
    return () => clearTimeout(t);
  }, [n]);
  const wrong = n === 8 || n === 9;
  return (
    <div className="demo" role="img" aria-label="مثال: نص ألماني، وLaut يوقفك عند كلمة Küche عندما تقول Kuchen">
      <p aria-hidden lang="de">
        {WORDS.map((w, i) => {
          const c = i === BAD && wrong ? "bad" : i < n && !(i === BAD && n < 10) ? "ok" : i === n ? "now" : "";
          return <span key={w}><span className={"w " + c} data-h={c === "bad" ? "Kuchen" : undefined}>{w}</span> </span>;
        })}
      </p>
      <div aria-hidden className="demodock">
        <span className={"mic " + (wrong ? "" : "on")}><Mic size={22} /></span>
        <span>{wrong ? <>قلت <s lang="de">Kuchen</s>. أعد: <b lang="de">Küche</b></> : n > 9 ? "جيد، أكمل…" : "أستمع إليك…"}</span>
      </div>
    </div>
  );
}
