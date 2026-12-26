"use client";
import { Plus, Search, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useDeferredValue, useEffect, useState } from "react";
import { count, TEXT } from "@/lib/ar";
import { addOwn, update, useData } from "@/lib/store";
import { plain, TEXTS, TOPICS, type Group } from "@/lib/texts";
import { doneIn, GROUPS, TopicIcon } from "./ui";

export default function Library() {
  const d = useData(), router = useRouter();
  const [q, setQ] = useState(""), [group, setGroup] = useState<Group | "">(""), [form, setForm] = useState(false);
  const [title, setTitle] = useState(""), [body, setBody] = useState(""), [gone, setGone] = useState<(typeof d.own)[0] | null>(null);
  useEffect(() => {
    const f = () => { const h = location.hash.slice(1); setGroup(h in GROUPS ? (h as Group) : ""); };
    f();
    addEventListener("hashchange", f);
    return () => removeEventListener("hashchange", f);
  }, []);
  const find = useDeferredValue(q.trim().toLowerCase());
  const topics = TOPICS.filter((t) => (!group || t.group === group) && (!find || (t.title + " " + t.ar).toLowerCase().includes(find)));
  const hits = find.length > 1 ? TEXTS.filter((t) => (plain(t).toLowerCase().includes(find) || t.lines.some((l) => l.ar.includes(find))) && (!group || TOPICS[t.topic!].group === group)) : [];
  const pick = (g: Group | "") => { setGroup(g); history.replaceState(null, "", g ? "#" + g : location.pathname); };
  const add = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/\p{L}/u.test(body)) return;
    router.push(`/lesen/?t=${addOwn(title, body).id}`);
  };
  return (
    <main className="wrap page">
      <div className="pagehead">
        <h1>النصوص</h1>
        <button className="btn" onClick={() => setForm(!form)} aria-expanded={form}><Plus size={18} aria-hidden /> نص خاص بي</button>
      </div>
      {form && (
        <form className="own-form" onSubmit={add}>
          <label>العنوان <input dir="auto" id="own-title" value={title} maxLength={60} onChange={(e) => setTitle(e.target.value)} placeholder="Mein Text" /></label>
          <label>النص بالألمانية <textarea id="own-text" value={body} maxLength={5000} onChange={(e) => setBody(e.target.value)} rows={5} lang="de" required /></label>
          <button className="btn">حفظ وقراءة</button>
        </form>
      )}
      <label className="search"><Search size={20} aria-hidden /><input id="search" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="موضوع أو كلمة، مثل Kaffee" aria-label="بحث" /></label>
      <div className="chips">
        <button aria-pressed={!group} onClick={() => pick("")}>الكل</button>
        {(Object.keys(GROUPS) as Group[]).map((g) => <button key={g} className={g} aria-pressed={group === g} onClick={() => pick(g)}>{GROUPS[g].name}</button>)}
      </div>

      {d.own.length > 0 && !find && !group && (
        <section>
          <h2>نصوصي</h2>
          <ul className="rows">
            {d.own.map((t) => (
              <li key={t.id}>
                <Link href={`/lesen/?t=${t.id}`}><b lang="de">{t.title}</b><span lang="de">{t.lines[0]?.de}</span></Link>
                <button className="round" aria-label={"حذف " + t.title} onClick={() => { setGone(t); update((x) => ({ own: x.own.filter((o) => o.id !== t.id) })); }}><Trash2 size={18} aria-hidden /></button>
              </li>
            ))}
          </ul>
        </section>
      )}
      {gone && <p className="undo" role="status">حُذف «<bdi>{gone.title}</bdi>». <button className="btn line" onClick={() => { update((x) => ({ own: [gone, ...x.own] })); setGone(null); }}>استرجاع</button></p>}

      <div className="topics">
        {topics.map((t) => {
          const n = doneIn(d, t.ids);
          return (
            <Link key={t.i} href={`/texte/${t.i}/`} className={"tile " + t.group}>
              <TopicIcon name={t.icon} size={30} />
              <b lang="de">{t.title}</b>
              <span>{t.ar}</span>
              <i aria-label={`${n} من 25`}><em style={{ width: `${n * 4}%` }} /></i>
            </Link>
          );
        })}
      </div>
      {hits.length > 0 && (
        <section>
          <h2>{count(hits.length, TEXT)} فيها «<bdi>{find}</bdi>»</h2>
          <ul className="rows">
            {hits.slice(0, 30).map((t) => {
              const l = t.lines.find((x) => x.de.toLowerCase().includes(find) || x.ar.includes(find)) || t.lines[0];
              return <li key={t.id}><Link href={`/lesen/?t=${t.id}`}><b lang="de">{t.title}</b><span lang="de">{l.de}</span></Link></li>;
            })}
          </ul>
          {hits.length > 30 && <p className="fine">هذه أول 30 نتيجة. اكتب كلمة أدق لتقليلها.</p>}
        </section>
      )}
      {!topics.length && !hits.length && <p className="nothing">لا نتائج عن «<bdi>{q}</bdi>». جرّب كلمة ألمانية أو عربية.</p>}
    </main>
  );
}
