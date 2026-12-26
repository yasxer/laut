"use client";
import {
  Apple, BedDouble, BookOpen, Briefcase, Building2, Bus, Cake, CalendarHeart, Cat, Clapperboard, CloudSun, Coffee, CookingPot,
  Croissant, Dog, DoorOpen, Dumbbell, GraduationCap, Handshake, Heart, Hotel, House, Mail, Monitor, Mountain, Music, Shirt,
  ShoppingCart, Smartphone, Snowflake, Stethoscope, Sun, TrainFront, Trees, Umbrella, Users, Utensils, Volleyball, WashingMachine, Waves,
  type LucideIcon,
} from "lucide-react";
import type { Data } from "@/lib/store";
import { TEXTS, TOPICS, type Group, type Text } from "@/lib/texts";

const ICONS: Record<string, LucideIcon> = {
  Apple, BedDouble, BookOpen, Briefcase, Building2, Bus, Cake, CalendarHeart, Cat, Clapperboard, CloudSun, Coffee, CookingPot,
  Croissant, Dog, DoorOpen, Dumbbell, GraduationCap, Handshake, Heart, Hotel, House, Mail, Monitor, Mountain, Music, Shirt,
  ShoppingCart, Smartphone, Snowflake, Stethoscope, Sun, TrainFront, Trees, Umbrella, Users, Utensils, Volleyball, WashingMachine, Waves,
};
export function TopicIcon({ name, size = 28 }: { name: string; size?: number }) {
  const I = ICONS[name] || BookOpen;
  return <I size={size} strokeWidth={2} aria-hidden />;
}

export const GROUPS: Record<Group, { name: string; icon: string }> = {
  alltag: { name: "الحياة اليومية", icon: "Sun" },
  leute: { name: "الناس", icon: "Users" },
  essen: { name: "الأكل", icon: "Utensils" },
  zuhause: { name: "البيت", icon: "House" },
  arbeit: { name: "العمل والدراسة", icon: "GraduationCap" },
  unterwegs: { name: "السفر والمدينة", icon: "TrainFront" },
  freizeit: { name: "وقت الفراغ", icon: "Music" },
  natur: { name: "الطبيعة", icon: "Trees" },
};

/* The next unread text: same topic first when one is given, else jumping between topics. */
export function nextText(d: Data, topic?: number, not?: string): Text {
  const open = (id: string) => !d.done[id] && id !== not;
  if (topic !== undefined) {
    const id = TOPICS[topic].ids.find(open);
    if (id) return TEXTS[+id];
  }
  for (let i = 0; i < 1000; i++) {
    const id = String((i * 377 + 52) % 1000); // 377 and 1000 share no factor, so this visits every text
    if (open(id)) return TEXTS[+id];
  }
  return TEXTS[Math.floor(Math.random() * TEXTS.length)];
}
export const doneIn = (d: Data, ids: string[]) => ids.filter((id) => d.done[id]).length;

export function Logo() {
  return (
    <span className="logo">
      <svg viewBox="0 0 42 34" width="30" height="24" aria-hidden fill="currentColor">
        <rect x="0" y="11" width="7" height="12" rx="3.5" />
        <rect x="11.5" y="0" width="7" height="34" rx="3.5" />
        <rect x="23" y="6" width="7" height="22" rx="3.5" />
        <rect x="34.5" y="13" width="7" height="8" rx="3.5" />
      </svg>
      Laut
    </span>
  );
}
