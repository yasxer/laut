import type { Metadata } from "next";
import Progress from "@/components/Progress";

export const metadata: Metadata = { title: "التقدّم" };
export default function Page() {
  return <Progress />;
}
