"use client";
import { Check, Monitor, Moon, Sun, Volume2, X } from "lucide-react";
import { useEffect, useId, useState, type Ref } from "react";
import { count, RUN } from "@/lib/ar";
import { hush, onVoices, speak, voices } from "@/lib/speech";
import { EMPTY, setSettings, update, useData } from "@/lib/store";

const SAMPLE = "Heute üben wir zusammen Deutsch.";

type Option<T> = { v: T; t: React.ReactNode; note?: React.ReactNode };
/* One choice out of a few. Real radio buttons, so the arrow keys and screen readers work. */
function Choice<T extends string | number | boolean>({ label, look = "seg", value, options, set }: { label: string; look?: "seg" | "cards"; value: T; options: Option<T>[]; set: (v: T) => void }) {
  const id = useId();
  return (
    <div role="radiogroup" aria-labelledby={id} className="opt">
      <h4 id={id}>{label}</h4>
      <div className={look}>
        {options.map((o) => (
          <label key={String(o.v)}>
            <input type="radio" name={id} checked={o.v === value} onChange={() => set(o.v)} />
            <span>{o.t}{o.note && <small>{o.note}</small>}</span>
          </label>
        ))}
      </div>
    </div>
  );
}

export default function Settings({ ref }: { ref: Ref<HTMLDialogElement> }) {
  const d = useData(), s = d.settings, [list, setList] = useState<{ name: string; local: boolean }[]>([]), [sure, setSure] = useState(false);
  useEffect(() => {
    const f = () => setList(voices().map((v) => ({ name: v.name, local: v.localService })));
    f();
    return onVoices(f);
  }, []);
  const voice = list.some((v) => v.name === s.voice) ? s.voice : list[0]?.name;
  const close = (e: React.MouseEvent) => (e.currentTarget.closest("dialog") as HTMLDialogElement).close();
  const words = Object.keys(d.hard).length, empty = !d.runs.length && !words && !d.own.length;

  return (
    <dialog ref={ref} className="settings" aria-labelledby="settings-title" onClose={() => { hush(); setSure(false); }} onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }}>
      <div>
        <header>
          <div>
            <h2 id="settings-title">الإعدادات</h2>
            <p>يُحفظ كل تغيير تلقائيًا.</p>
          </div>
          <button className="round" onClick={close} aria-label="إغلاق الإعدادات"><X size={22} aria-hidden /></button>
        </header>

        <section>
          <h3>التصحيح</h3>
          <label className="switch">
            <span>أوقفني عندما أخطئ<small>{s.stop ? "يوقفك Laut ويقول الكلمة الصحيحة وينتظر حتى تعيدها." : "تواصل القراءة دون توقف، وتظهر الأخطاء بالأحمر."}</small></span>
            <input type="checkbox" role="switch" checked={s.stop} onChange={(e) => setSettings({ stop: e.target.checked })} />
          </label>
          <Choice label="دقة التصحيح" look="cards" value={s.lenient} set={(lenient) => setSettings({ lenient })} options={[
            { v: true, t: "عادي", note: <>يتسامح مع الفروق الصغيرة، مثل <bdi lang="de">den</bdi> و<bdi lang="de">dem</bdi>.</> },
            { v: false, t: "صارم", note: "يجب أن تكون كل كلمة مضبوطة." },
          ]} />
          {d.pairs.length > 0 && (
            <div className="opt">
              <h4>كلمات اخترت لها «قلتها صحيحة»</h4>
              <p>لن يوقفك Laut عندها. احذف ما اخترته بالخطأ.</p>
              <ul className="pairs">
                {d.pairs.map((p) => {
                  const [heard, w] = p.split("|");
                  return <li key={p}><span lang="de"><s>{heard}</s> {w}</span><button onClick={() => update((x) => ({ pairs: x.pairs.filter((q) => q !== p) }))} aria-label={`حذف ${heard}، ${w}`}><X size={16} aria-hidden /></button></li>;
                })}
              </ul>
            </div>
          )}
        </section>

        <section>
          <h3>الصوت</h3>
          {list.length ? (
            <>
              <div className="opt" role="radiogroup" aria-labelledby="voice-title">
                <h4 id="voice-title">صوت القارئ</h4>
                <div className="voices">
                  {list.map((v) => (
                    <label key={v.name}>
                      <input type="radio" name="voice" checked={v.name === voice} onChange={() => { setSettings({ voice: v.name }); speak(SAMPLE); }} />
                      <span><i><Check size={14} strokeWidth={3.5} aria-hidden /></i><bdi>{v.name.replace(/\s*\(.*$/, "")}</bdi><small>{v.local ? "على الجهاز" : "يحتاج إلى إنترنت"}</small></span>
                    </label>
                  ))}
                </div>
              </div>
              <Choice label="السرعة" value={s.slow} set={(slow) => { setSettings({ slow }); speak(SAMPLE); }} options={[{ v: false, t: "عادية" }, { v: true, t: "بطيئة" }]} />
              <button className="btn line" onClick={() => speak(SAMPLE)}><Volume2 size={18} aria-hidden /> تجربة الصوت</button>
            </>
          ) : <p>لا يوجد صوت ألماني في هذا المتصفح. افتح Laut في Google Chrome.</p>}
        </section>

        <section>
          <h3>المظهر</h3>
          <div className="preview" aria-hidden><p className={"s" + s.size} lang="de"><span className="w ok">Heute</span> <span className="w ok">üben</span> <span className="w now">wir</span> Deutsch.</p></div>
          <Choice label="حجم النص" value={s.size} set={(size) => setSettings({ size })} options={[{ v: 0, t: "صغير" }, { v: 1, t: "متوسط" }, { v: 2, t: "كبير" }]} />
          <Choice label="الألوان" value={s.theme} set={(theme) => setSettings({ theme })} options={[
            { v: "auto", t: <><Monitor size={18} aria-hidden /> تلقائي</> },
            { v: "light", t: <><Sun size={18} aria-hidden /> فاتح</> },
            { v: "dark", t: <><Moon size={18} aria-hidden /> داكن</> },
          ]} />
        </section>

        <section>
          <h3>الهدف اليومي</h3>
          <Choice label="عدد النصوص في اليوم" value={s.goal} set={(goal) => setSettings({ goal })} options={[1, 3, 5, 10].map((v) => ({ v, t: v }))} />
        </section>

        <section>
          <h3>بياناتي</h3>
          <p>يبقى تقدّمك في هذا المتصفح فقط. عندما تقرأ، يرسل المتصفح صوتك إلى Google أو Apple لتحويله إلى نص، أما Laut فلا يحفظه.</p>
          {sure ? (
            <div className="sure" role="alert">
              <b>هل تريد حذف كل شيء؟</b>
              <p>سيُحذف: {count(d.runs.length, RUN)}، والكلمات الصعبة ({words})، ونصوصك ({d.own.length}). لا يمكن استرجاعها.</p>
              <div className="row">
                <button className="btn danger" onClick={() => { update(() => ({ ...EMPTY, settings: s })); setSure(false); }}>حذف كل شيء</button>
                <button className="btn line" autoFocus onClick={() => setSure(false)}>إلغاء</button>
              </div>
            </div>
          ) : <button className="btn line" disabled={empty} onClick={() => setSure(true)}>{empty ? "لا توجد بيانات بعد" : "حذف تقدّمي"}</button>}
        </section>
      </div>
    </dialog>
  );
}
