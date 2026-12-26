import type { Metadata } from "next";
import Words from "@/components/Words";

export const metadata: Metadata = { title: "كلمات صعبة" };
export default function Page() {
  return <Words />;
}
