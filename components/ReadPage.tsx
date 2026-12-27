"use client";
import { ArrowLeft, ArrowRight, Languages, Mic, RotateCcw, Square, Volume2 } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { count, WORD } from "@/lib/ar";
import { canListen, drill, Reader, type Say } from "@/lib/reader";
import { hush, speak, useMute } from "@/lib/speech";
import { update, useData, useReady } from "@/lib/store";
import { TEXTS, TOPICS, type Text } from "@/lib/texts";
import { nextText } from "./ui";

export default function ReadPage() {
  const q = useSearchParams(), ready = useReady(), d = useData();
  const id = q.get("t") ?? "52", word = q.get("w");
  if (!ready) return <main className="wrap read" />;
  const text = word ? drill(word, [...TEXTS, ...d.own]) : TEXTS[/^\d+$/.test(id) ? +id : -1] || d.own.find((t) => t.id === id);
  if (!text) return (
    <main className="wrap read empty">
      <h1>{word ? "لا توجد جملة بهذه الكلمة" : "هذا النص غير موجود"}</h1>
      <Link className="btn" href="/texte/">عرض النصوص</Link>
    </main>
  );
  return <Read key={text.id} first={text} />;
}

const IPHONE = <>على iPhone: <b>افتح Laut في Safari</b>، واسمح بالميكروفون، وفعّل الإملاء: الإعدادات ← عام ← لوحة المفاتيح.</>;
const TELL: Record<Exclude<Say["k"], "fix">, React.ReactNode> = {
  idle: "اضغط على الميكروفون وابدأ. اضغط على أي كلمة لتسمعها.",
  opening: "لحظة، أفتح الميكروفون…",
  tap: "اضغط على الميكروفون مرة أخرى لتكمل.",
  dead: <>الميكروفون لا يستجيب. <b>اضغط عليه مرة أخرى.</b> إذا تكرر ذلك، أعد تحميل الصفحة.</>,
  mute: "لا أسمع أي كلمة. اقرأ بصوت أعلى، وتأكد من الميكروفون.",
  service: <>خدمة التعرّف على الصوت غير متاحة هنا. <b>افتح Laut في Google Chrome.</b></>,
  listen: "أستمع إليك، اقرأ…",
  paused: "توقفنا. اضغط على الميكروفون لتكمل.",
  good: "جيد، أكمل…",
  go: "أكمل…",
  sorry: "عذرًا، أكمل…",
  done: "أكملت هذا النص.",
  unsupported: <>هذا المتصفح لا يدعم الاستماع. <b>افتح Laut في Google Chrome.</b></>,
  blocked: <>الميكروفون محظور. <b>اسمح به</b> من شريط العنوان، أو افتح Laut في Google Chrome.</>,
  nomic: "لم أجد الميكروفون. تأكد من أنه موصول.",
  network: "خدمة الصوت لا تستجيب. تحقق من الإنترنت.",
};

function Read({ first }: { first: Text }) {
  const [text, setText] = useState(first), [tr, setTr] = useState(false), [line, setLine] = useState(-1);
  const reader = useMemo(() => new Reader(text), [text]);
  const v = useSyncExternalStore(reader.subscribe, reader.get, reader.get);
  const d = useData(), router = useRouter();
  const topic = text.topic === undefined ? null : TOPICS[text.topic];
  const place = topic ? topic.ids.indexOf(text.id) : -1;
  const { size } = d.settings;

  useEffect(() => () => reader.cancel(), [reader]);
  // Settings play a voice, which an open microphone would take for the reader.
  useEffect(() => {
    const pause = () => { setLine(-1); reader.pause(); };
    addEventListener("laut:pause", pause);
    return () => removeEventListener("laut:pause", pause);
  }, [reader]);
  useEffect(() => { if (/^\d+$/.test(first.id)) update(() => ({ last: first.id })); }, [first]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.code !== "Space" || e.repeat || (e.target as Element).closest("button,a,input,select,textarea,dialog")) return;
      e.preventDefault();
      reader.toggle();
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [reader]);
  // Keep the word being read in view.
  useEffect(() => {
    if (!v.on) return;
    const el = document.querySelector(`[data-i="${v.at}"]`), r = el?.getBoundingClientRect();
    if (r && (r.bottom > innerHeight - 190 || r.top < 90)) el!.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [v.at, v.on]);
  useEffect(() => { if (v.result) document.getElementById("result")?.scrollIntoView({ block: "start", behavior: "smooth" }); }, [v.result]);

  const listen = async () => {
    if (line >= 0) { hush(); return setLine(-1); }
    reader.cancel();
    await speak(text.lines.map((l) => l.de), undefined, setLine);
    setLine(-1);
  };
  const say = (w: string, i?: number) => { if (v.on && i === v.waiting) reader.repeat(); else if (!v.on) { setLine(-1); speak(w, 0.75); } };
  const go = (t: Text) => { hush(); router.push(`/lesen/?t=${t.id}`); };
  const again = () => { reader.reset(); setLine(-1); scrollTo({ top: 0, behavior: "smooth" }); };
  const hard = () => { setText(reader.hardLines()); scrollTo({ top: 0, behavior: "smooth" }); };
  const s = v.say, able = canListen(), mute = useMute();
  // Chrome on an iPhone cannot listen; Safari can, once dictation is on.
  const ios = typeof navigator !== "undefined" && (/iphone|ipad|ipod/i.test(navigator.userAgent) || (/macintosh/i.test(navigator.userAgent) && navigator.maxTouchPoints > 1));
  const tell = (k: keyof typeof TELL) => (ios && (k === "service" || k === "unsupported" || k === "blocked") ? IPHONE : TELL[k]);

  return (
    <main className={"read " + (topic?.group || "own")}>
      <div className="readhead">
        <div className="wrap">
          <Link className="round" href={topic ? `/texte/${topic.i}/` : text.id.startsWith("drill") ? "/woerter/" : "/texte/"} aria-label="رجوع"><ArrowLeft size={20} aria-hidden /></Link>
          <div>
            <h1 lang="de">{text.title}</h1>
            <p>{place >= 0 ? `${topic!.ar} · النص ${place + 1} من 25` : text.id === "again" ? "الجمل التي أخطأت فيها فقط" : text.id.startsWith("drill") ? "جمل بهذه الكلمة" : "نصك الخاص"} · {count(reader.W.length, WORD)}</p>
          </div>
          {place >= 0 && (
            <div className="steps">
              <button className="round" disabled={place === 0} onClick={() => go(TEXTS[+topic!.ids[place - 1]])} aria-label="النص السابق"><ArrowLeft size={18} aria-hidden /></button>
              <button className="round" disabled={place === 24} onClick={() => go(TEXTS[+topic!.ids[place + 1]])} aria-label="النص التالي"><ArrowRight size={18} aria-hidden /></button>
            </div>
          )}
        </div>
      </div>

      <div className="wrap">
        <div className="row tools">
          <button className="btn line" onClick={listen}><Volume2 size={18} aria-hidden /> {line >= 0 ? "إيقاف" : "استمع إلى النص"}</button>
          {text.lines.some((l) => l.ar) && <button className="btn line" aria-pressed={tr} onClick={() => setTr(!tr)}><Languages size={18} aria-hidden /> الترجمة</button>}
          <button className="btn line" onClick={again}><RotateCcw size={18} aria-hidden /> من البداية</button>
        </div>
        <div className={`text s${size}${tr ? " both" : ""}`} lang="de">
          {reader.lines.map((ps, j) => (
            <span key={j} className={"line" + (line === j ? " speaking" : "")}>
              {ps.map((p, n) => {
                const m = p.i < 0 ? undefined : v.marks[p.i];
                const c = m ? m.s + (v.on && p.i === v.waiting && m.s !== "ok" ? " wait" : "") : v.on && p.i === v.at ? "now" : "";
                return (
                  <span key={n}>
                    {p.pre}
                    {p.i >= 0 && <button type="button" tabIndex={-1} className={"w " + c} data-i={p.i} data-h={m?.s === "bad" ? m.h : undefined} onClick={() => say(p.word, p.i)}>{p.word}</button>}
                    {p.post}{" "}
                  </span>
                );
              })}
              {tr && text.lines[j].ar && <span className="tr" lang="ar">{text.lines[j].ar}</span>}
            </span>
          ))}
        </div>

        {v.result && (
          <section id="result" className="result">
            <div className="score">
              <div><b>{v.result.acc}%</b><span>كلمات صحيحة من أول مرة</span></div>
              <div><b>{v.result.wpm}</b><span>كلمة في الدقيقة</span></div>
              {v.result.before && <p>المرة السابقة: {v.result.before.acc}%، و{v.result.before.wpm} كلمة في الدقيقة.</p>}
            </div>
            <div>
              {v.result.misses.length ? (
                <ul className="misses">
                  {v.result.misses.map((m) => (
                    <li key={m.i}>
                      <b lang="de">{m.w}</b>
                      <span>{m.s === "fixed" ? "صحّحتها" : m.s === "skip" ? "تجاوزتها" : m.heard ? <>قلت <s lang="de">{m.heard}</s></> : ""}</span>
                      <button className="round" onClick={() => say(m.w)} aria-label={"استمع إلى " + m.w}><Volume2 size={18} aria-hidden /></button>
                    </li>
                  ))}
                </ul>
              ) : <h2>أحسنت، بلا أي خطأ.</h2>}
              <div className="row">
                <button className="btn" onClick={() => go(nextText(d, text.topic, text.id))}>النص التالي <ArrowRight size={18} aria-hidden /></button>
                {v.result.misses.length > 0 && text.id !== "again" && <button className="btn line" onClick={hard}>إعادة ما أخطأت فيه فقط</button>}
                <button className="btn line" onClick={again}>إعادة الكل</button>
              </div>
            </div>
          </section>
        )}
      </div>

      <div className="dock">
        <i style={{ width: `${(100 * v.at) / Math.max(1, reader.W.length)}%` }} />
        <button className={"mic" + (v.on ? (v.open ? " on" : " busy") : "")} onClick={() => reader.toggle()} disabled={v.closing} aria-label={v.on ? "إيقاف القراءة" : "بدء القراءة"}>
          {v.talking ? <Volume2 size={26} aria-hidden /> : v.on ? <Square size={22} fill="currentColor" aria-hidden /> : <Mic size={26} aria-hidden />}
        </button>
        <p role="status">
          {s.k === "fix" ? (
            <>
              {s.quiet ? null : s.heard ? <>قلت <s lang="de">{s.heard}</s>. </> : "تجاوزت كلمة. "}
              {!s.turn ? "استمع: " : s.final ? "الصحيح، ثم أكمل: " : s.quiet ? "لم أسمعك. أعد: " : "دورك الآن، أعد: "}
              <span lang="de"><b>{s.right}</b>{s.rest}</span>
            </>
          ) : v.closing ? "لحظة…" : tell(s.k === "idle" && !able ? "unsupported" : s.k)}
        </p>
        {mute && <p className="novoice">هذا الجهاز لا ينطق الكلمات الآن. أغلق المتصفح تمامًا ثم افتحه من جديد. إذا بقي صامتًا، ثبّت الصوت الألماني من إعدادات الجهاز: «تحويل النص إلى كلام».</p>}
        {v.on && v.waiting >= 0 && (
          <div className="row">
            <button className="btn line" onClick={() => reader.accept()}>قلتها صحيحة</button>
            <button className="btn line" onClick={() => reader.skip()}>تخطّي</button>
          </div>
        )}
      </div>
    </main>
  );
}
