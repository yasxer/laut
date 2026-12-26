import type { Metadata } from "next";
import { Suspense } from "react";
import ReadPage from "@/components/ReadPage";

export const metadata: Metadata = { title: "القراءة" };
export default function Page() {
  return (
    <Suspense fallback={<main className="wrap read" />}>
      <ReadPage />
    </Suspense>
  );
}
