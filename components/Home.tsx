"use client";
import { ArrowRight, Shuffle } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { count, TEXT } from "@/lib/ar";
import { day, streak, toPractise, useData, useReady } from "@/lib/store";
import { TEXTS, TOPICS, type Group } from "@/lib/texts";
import Demo from "./Demo";
import { doneIn, GROUPS, nextText, TopicIcon } from "./ui";

export default function Home() {
  const d = useData(), ready = useReady(), router = useRouter();
  const next = nextText(d, TEXTS[+(d.last ?? NaN)]?.topic), begun = ready && d.runs.length > 0;
  const today = d.runs.filter((r) => day(r.at) === day(Date.now())).length, goal = d.settings.goal;
  const num = (n: number) => (ready ? n : "–");
  return (
    <main>
      <section className="hero">
        <div className="wrap">
          <div>
            <h1>اقرأ الألمانية بصوت عالٍ</h1>
            <p>يستمع إليك Laut كلمة بكلمة. عندما تخطئ، يوقفك ويقول لك الكلمة الصحيحة وينتظر حتى تعيدها.</p>
            <div className="row">
              <Link className="btn big" href={`/lesen/?t=${ready ? next.id : "52"}`}>{begun ? "أكمل القراءة" : "ابدأ القراءة"} <ArrowRight size={20} aria-hidden /></Link>
              <button className="btn line big" onClick={() => router.push(`/lesen/?t=${Math.floor(Math.random() * TEXTS.length)}`)}><Shuffle size={18} aria-hidden /> نص عشوائي</button>
            </div>
          </div>
          <Demo />
        </div>
      </section>

      <section className="wrap today" aria-label="اليوم">
        <Link href={`/lesen/?t=${ready ? next.id : "52"}`} className="ring" style={{ "--p": ready ? Math.min(1, today / goal) : 0 } as React.CSSProperties}>
          <b>{num(today)}<small>/{goal}</small></b>
          <span>{ready && today >= goal ? "أكملت هدف اليوم، أحسنت" : "نصوص اليوم"}</span>
        </Link>
        <Link href="/fortschritt/"><b>{num(streak(d.runs))}</b><span>أيام متتالية</span></Link>
        <Link href="/texte/"><b>{num(doneIn(d, TEXTS.map((t) => t.id)))}<small>/1000</small></b><span>نصوص قرأتها</span></Link>
        <Link href="/woerter/"><b>{num(toPractise(d).length)}</b><span>كلمات صعبة</span></Link>
      </section>

      <section className="wrap">
        <h2>اختر ما تقرأ</h2>
        <div className="groups">
          {(Object.keys(GROUPS) as Group[]).map((g) => {
            const topics = TOPICS.filter((t) => t.group === g);
            return (
              <Link key={g} href={`/texte/#${g}`} className={"tile " + g}>
                <TopicIcon name={GROUPS[g].icon} size={34} />
                <b>{GROUPS[g].name}</b>
                <span>{count(topics.length * 25, TEXT)}</span>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="wrap how">
        <h2>كيف يعمل</h2>
        <ol>
          <li><b>اختر نصًا</b><p>1000 نص لمستوى A1 في 40 موضوعًا، مع ترجمة عربية. ويمكنك إضافة نصك الخاص.</p></li>
          <li><b>اقرأ بصوت عالٍ</b><p>كل كلمة تنطقها صحيحة تصبح خضراء.</p></li>
          <li><b>صحّح أخطاءك</b><p>تبقى الكلمات الصعبة معك حتى تنطقها صحيحة 3 مرات.</p></li>
        </ol>
        <p className="fine">يعمل الميكروفون في Google Chrome، على الحاسوب أو على Android. مجاني وبدون حساب.</p>
      </section>
    </main>
  );
}
