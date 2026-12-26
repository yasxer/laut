"use client";
import Link from "next/link";
import { useState } from "react";
import { when } from "@/lib/ar";
import { learned, streak, useData, useReady, type Run } from "@/lib/store";

/* One measure over the last readings: thin columns from zero, the value of the one pointed at above. */
function Columns({ runs, of, unit, max, title }: { runs: Run[]; of: (r: Run) => number; unit: string; max?: number; title: string }) {
  const [at, setAt] = useState<number | null>(null);
  const top = max || Math.max(20, Math.ceil(Math.max(...runs.map(of)) / 20) * 20), i = at ?? runs.length - 1, r = runs[i];
  return (
    <figure>
      <figcaption><b>{title}</b><span>{of(r)}{unit} · <bdi>{r.title}</bdi> · {when(r.at)}</span></figcaption>
      <div className="plot" onPointerLeave={() => setAt(null)}>
        <span>{top}{unit}</span><span>{top / 2}{unit}</span><span>0</span>
        <div>
          {runs.map((x, k) => (
            <button key={x.at} className={k === i ? "at" : ""} onPointerEnter={() => setAt(k)} onFocus={() => setAt(k)} onBlur={() => setAt(null)} aria-label={`${x.title}, ${when(x.at)}: ${of(x)}${unit}`}>
              <i style={{ height: `${Math.min(100, (100 * of(x)) / top)}%` }} />
            </button>
          ))}
        </div>
      </div>
    </figure>
  );
}

export default function Progress() {
  const d = useData(), ready = useReady(), runs = d.runs, last = runs.slice(-30);
  if (!ready) return <main className="wrap page"><h1>التقدّم</h1></main>;
  if (!runs.length) return (
    <main className="wrap page">
      <h1>التقدّم</h1>
      <div className="blank">
        <h2>ابدأ بأول نص</h2>
        <p>هنا ترى سرعة قراءتك ونسبة الكلمات الصحيحة، نصًا بعد نص.</p>
        <Link className="btn" href="/lesen/?t=52">اقرأ أول نص</Link>
      </div>
    </main>
  );
  const words = runs.reduce((a, r) => a + r.words, 0);
  return (
    <main className="wrap page">
      <h1>التقدّم</h1>
      <div className="big3">
        <div><b>{words.toLocaleString("en")}</b><span>كلمات قرأتها بصوت عالٍ</span></div>
        <div><b>{streak(runs)}</b><span>أيام متتالية</span></div>
        <div><b>{learned(d).length}</b><span>كلمات صعبة تعلّمتها</span></div>
      </div>
      <div className="charts">
        <Columns runs={last} of={(r) => r.acc} unit="%" max={100} title="كلمات صحيحة من أول مرة" />
        <Columns runs={last} of={(r) => r.wpm} unit="" title="كلمة في الدقيقة" />
      </div>
      <section>
        <h2>النصوص التي قرأتها</h2>
        <table>
          <thead><tr><th>النص</th><th>اليوم</th><th>صحيح</th><th>كلمة/دقيقة</th></tr></thead>
          <tbody>
            {runs.slice(-50).reverse().map((r) => (
              <tr key={r.at}><td lang="de">{/^(again|drill)/.test(r.id) ? r.title : <Link href={`/lesen/?t=${r.id}`}>{r.title}</Link>}</td><td>{when(r.at)}</td><td>{r.acc}%</td><td>{r.wpm}</td></tr>
            ))}
          </tbody>
        </table>
      </section>
    </main>
  );
}
