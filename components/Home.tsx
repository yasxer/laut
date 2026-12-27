"use client";
import { ArrowRight, Check, Globe, Mic, Save, ShieldCheck, Shuffle, Volume2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { count, TEXT } from "@/lib/ar";
import { day, streak, toPractise, useData, useReady } from "@/lib/store";
import { TEXTS, TOPICS, type Group } from "@/lib/texts";
import Demo from "./Demo";
import { doneIn, GROUPS, Logo, nextText, TopicIcon } from "./ui";

const FACTS = ["1000 نص لمستوى A1", "40 موضوعًا", "ترجمة عربية لكل جملة", "مجاني وبدون حساب"];
const BEFORE = [
  { Icon: Globe, head: "اختر المتصفح المناسب", text: "Google Chrome على الحاسوب وعلى Android، وSafari على iPhone." },
  { Icon: Mic, head: "اسمح بالميكروفون", text: "يسألك المتصفح عند أول قراءة. اقرأ في مكان هادئ." },
  { Icon: ShieldCheck, head: "صوتك لا يُحفظ", text: "يرسله المتصفح إلى Google أو Apple لتحويله إلى نص، ولا يحتفظ Laut بأي تسجيل." },
  { Icon: Save, head: "تقدّمك يبقى عندك", text: "يُحفظ في متصفحك فقط، على هذا الجهاز." },
];

export default function Home() {
  const d = useData(), ready = useReady(), router = useRouter();
  const next = nextText(d, TEXTS[+(d.last ?? NaN)]?.topic), begun = ready && d.runs.length > 0;
  const today = d.runs.filter((r) => day(r.at) === day(Date.now())).length, goal = d.settings.goal;
  const go = `/lesen/?t=${ready ? next.id : "52"}`;

  const how = (
    <section className="wrap how">
      <h2>كيف يعمل</h2>
      <ol>
        <li>
          <div className="pic" aria-hidden>
            {(["essen", "leute", "unterwegs"] as Group[]).map((g) => {
              const t = TOPICS.find((x) => x.group === g)!;
              return <span key={g} className={"pick " + g}><TopicIcon name={t.icon} size={20} /><b lang="de">{t.title}</b><span>{t.ar}</span></span>;
            })}
          </div>
          <h3>اختر نصًا</h3>
          <p>نصوص قصيرة عن الحياة اليومية. ويمكنك إضافة نصك الخاص.</p>
        </li>
        <li>
          <div className="pic" aria-hidden>
            <p lang="de"><span className="w ok">Der Zug fährt</span> <span className="w now">um</span> neun Uhr ab.</p>
            <small>القطار ينطلق في الساعة التاسعة.</small>
          </div>
          <h3>اقرأ بصوت عالٍ</h3>
          <p>كل كلمة تنطقها صحيحة تصبح خضراء. اضغط على أي كلمة لتسمعها.</p>
        </li>
        <li>
          <div className="pic" aria-hidden>
            <div className="card"><span className="mic"><Volume2 size={22} /></span><b lang="de">Küche</b><span className="dots"><i className="on" /><i className="on" /><i /></span></div>
            <small>قلتها صحيحة مرتين. بقيت مرة واحدة.</small>
          </div>
          <h3>صحّح أخطاءك</h3>
          <p>تبقى الكلمات الصعبة معك حتى تنطقها صحيحة 3 مرات.</p>
        </li>
      </ol>
    </section>
  );

  return (
    <>
      <main className="home">
        <section className="hero">
          <div className="wrap">
            <h1>اقرأ الألمانية بصوت عالٍ</h1>
            <div className="intro">
              <p>يستمع إليك Laut كلمة بكلمة. عندما تخطئ، يوقفك ويقول لك الكلمة الصحيحة وينتظر حتى تعيدها.</p>
              <div className="row">
                <Link className="btn big" href={go}>{begun ? "أكمل القراءة" : "ابدأ القراءة"} <ArrowRight size={20} aria-hidden /></Link>
                <button className="btn line big" onClick={() => router.push(`/lesen/?t=${Math.floor(Math.random() * TEXTS.length)}`)}><Shuffle size={18} aria-hidden /> نص عشوائي</button>
              </div>
            </div>
            <Demo />
          </div>
        </section>

        {begun ? (
          <section className="wrap today" aria-label="اليوم">
            <Link href={go} className="ring" style={{ "--p": Math.min(1, today / goal) } as React.CSSProperties}>
              <b>{today}<small>/{goal}</small></b>
              <span>{today >= goal ? "أكملت هدف اليوم، أحسنت" : "نصوص اليوم"}</span>
            </Link>
            <Link href="/fortschritt/"><b>{streak(d.runs)}</b><span>أيام متتالية</span></Link>
            <Link href="/texte/"><b>{doneIn(d, TEXTS.map((t) => t.id))}<small>/1000</small></b><span>نصوص قرأتها</span></Link>
            <Link href="/woerter/"><b>{toPractise(d).length}</b><span>كلمات صعبة</span></Link>
          </section>
        ) : (
          <ul className="wrap facts">{FACTS.map((f) => <li key={f}><Check size={20} strokeWidth={3} aria-hidden />{f}</li>)}</ul>
        )}

        {!begun && how}

        <section className="wrap">
          <h2>اختر ما تقرأ</h2>
          <div className="groups">
            {(Object.keys(GROUPS) as Group[]).map((g) => {
              const topics = TOPICS.filter((t) => t.group === g);
              return (
                <Link key={g} href={`/texte/#${g}`} className={"tile " + g}>
                  <TopicIcon name={GROUPS[g].icon} size={34} />
                  <b>{GROUPS[g].name}</b>
                  <span>{topics.slice(0, g === "freizeit" ? 2 : 3).map((t) => t.ar).join("، ")}</span>
                  <small>{count(topics.length * 25, TEXT)}</small>
                </Link>
              );
            })}
          </div>
        </section>

        {begun && how}

        <section className="wrap before">
          <h2>قبل أن تبدأ</h2>
          <ul>{BEFORE.map(({ Icon, head, text }) => <li key={head}><Icon size={26} aria-hidden /><div><h3>{head}</h3><p>{text}</p></div></li>)}</ul>
        </section>
      </main>

      <footer className="foot">
        <div className="wrap">
          <div className="last">
            <h2>{begun ? "نصك التالي جاهز" : "اقرأ نصك الأول الآن"}</h2>
            <Link className="btn big" href={go}>{begun ? "أكمل القراءة" : "ابدأ القراءة"} <ArrowRight size={20} aria-hidden /></Link>
          </div>
          <div className="by"><Logo /><p lang="en" dir="ltr">Dev by <b>Yasser</b><a href="tel:+213562451840">0562 45 18 40</a></p></div>
        </div>
      </footer>
    </>
  );
}
