import type { Metadata } from "next";
import Home from "@/components/Home";

export const metadata: Metadata = { title: { absolute: "Laut: اقرأ الألمانية بصوت عالٍ" } };
export default function Page() {
  return <Home />;
}
