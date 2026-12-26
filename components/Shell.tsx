"use client";
import { BookOpen, ChartNoAxesColumn, House, Settings as Gear, Target } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef } from "react";
import Settings from "./Settings";
import { Logo } from "./ui";

const LINKS = [
  { href: "/", label: "الرئيسية", Icon: House },
  { href: "/texte/", label: "النصوص", Icon: BookOpen },
  { href: "/woerter/", label: "كلمات صعبة", Icon: Target },
  { href: "/fortschritt/", label: "التقدّم", Icon: ChartNoAxesColumn },
];

export default function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname(), dialog = useRef<HTMLDialogElement>(null);
  const reading = path.startsWith("/lesen");
  const here = (href: string) => (href === "/" ? path === "/" : path.startsWith(href.slice(0, -1)));
  const items = LINKS.map(({ href, label, Icon }) => (
    <Link key={href} href={href} aria-current={here(href) ? "page" : undefined}>
      <Icon size={20} aria-hidden />
      <span>{label}</span>
    </Link>
  ));
  return (
    <>
      <header className="top">
        <Link href="/" aria-label="Laut، الرئيسية"><Logo /></Link>
        <nav aria-label="القائمة">{items}</nav>
        <button className="gear" onClick={() => { dispatchEvent(new Event("laut:pause")); dialog.current?.showModal(); }} aria-label="الإعدادات"><Gear size={20} aria-hidden /><span>الإعدادات</span></button>
      </header>
      {children}
      {!reading && <nav className="tabs" aria-label="قائمة الهاتف">{items}</nav>}
      <Settings ref={dialog} />
    </>
  );
}
