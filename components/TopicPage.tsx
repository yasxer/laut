"use client";
import { ArrowLeft, ArrowRight } from "lucide-react";
import Link from "next/link";
import { useData } from "@/lib/store";
import { TEXTS, TOPICS } from "@/lib/texts";
import { doneIn, nextText, TopicIcon } from "./ui";

export default function TopicPage({ i }: { i: number }) {
  const d = useData(), t = TOPICS[i], n = doneIn(d, t.ids), all = n === 25;
  return (
    <main className={t.group}>
      <div className="topichead">
        <div className="wrap">
          <Link className="round" href="/texte/" aria-label="العودة إلى النصوص"><ArrowLeft size={20} aria-hidden /></Link>
          <TopicIcon name={t.icon} size={64} />
          <div>
            <h1 lang="de">{t.title}</h1>
            <p>{t.ar} · قرأت {n} من 25</p>
          </div>
          <Link className="btn big" href={`/lesen/?t=${all ? t.ids[0] : nextText(d, i).id}`}>{all ? "إعادة من البداية" : n ? "أكمل" : "ابدأ"} <ArrowRight size={20} aria-hidden /></Link>
        </div>
      </div>
      <ol className="wrap texts">
        {t.ids.map((id, k) => (
          <li key={id}>
            <Link href={`/lesen/?t=${id}`}>
              <i>{k + 1}</i>
              <span lang="de">{TEXTS[+id].lines[0].de} {TEXTS[+id].lines[1].de}</span>
              {d.done[id] ? <b>{d.done[id]}%</b> : null}
            </Link>
          </li>
        ))}
      </ol>
    </main>
  );
}
