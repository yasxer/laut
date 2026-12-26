"use client";
import { Mic, Volume2, X } from "lucide-react";
import Link from "next/link";
import { count, MISS } from "@/lib/ar";
import { norm } from "@/lib/core";
import { speak } from "@/lib/speech";
import { LEARNED, learned, toPractise, update, useData, useReady } from "@/lib/store";

export default function Words() {
  const d = useData(), ready = useReady(), list = toPractise(d), ok = learned(d);
  const drop = (w: string) => update((x) => { const hard = { ...x.hard }; delete hard[norm(w)]; return { hard }; });
  return (
    <main className="wrap page">
      <div className="pagehead">
        <h1>كلمات صعبة</h1>
        {list.length > 0 && <Link className="btn" href={`/lesen/?w=${encodeURIComponent(list[0].w)}`}><Mic size={18} aria-hidden /> تدرّب</Link>}
      </div>
      {!ready ? null : list.length ? (
        <>
          <p className="lead">تخرج الكلمة من القائمة عندما تنطقها صحيحة من أول مرة 3 مرات، في أي نص.</p>
          <ul className="words">
            {list.map((h) => (
              <li key={h.w}>
                <button className="round" onClick={() => speak(h.w, 0.75)} aria-label={"استمع إلى " + h.w}><Volume2 size={18} aria-hidden /></button>
                <div><b lang="de">{h.w}</b><span>{h.heard ? <>قلت <s lang="de">{h.heard}</s> · </> : ""}{count(h.miss, MISS)}</span></div>
                <span className="dots" role="img" aria-label={`${h.good} من ${LEARNED}`}>{Array.from({ length: LEARNED }, (_, i) => <i key={i} className={i < h.good ? "on" : ""} />)}</span>
                <Link className="btn line" href={`/lesen/?w=${encodeURIComponent(h.w)}`}>اقرأها في جملة</Link>
                <button className="round" onClick={() => drop(h.w)} aria-label={"حذف " + h.w}><X size={18} aria-hidden /></button>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <div className="blank">
          <h2>{ok.length ? "لم تبقَ أي كلمة صعبة" : "لا توجد كلمات بعد"}</h2>
          <p>عندما تخطئ في كلمة، تظهر هنا تلقائيًا مع نطقها وجمل للتدرّب عليها.</p>
          <Link className="btn" href="/lesen/?t=52">اقرأ نصًا</Link>
        </div>
      )}
      {ok.length > 0 && (
        <section>
          <h2>كلمات تعلّمتها</h2>
          <p className="learned">{ok.map((h) => <button key={h.w} lang="de" onClick={() => speak(h.w, 0.75)}>{h.w}</button>)}</p>
        </section>
      )}
    </main>
  );
}
