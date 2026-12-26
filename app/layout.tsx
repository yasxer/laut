import type { Metadata, Viewport } from "next";
import { Alexandria, IBM_Plex_Sans_Arabic, Onest, Unbounded } from "next/font/google";
import Shell from "@/components/Shell";
import "./globals.css";

// German in Onest and Unbounded, Arabic in the two others. No Arial stand-in: it has Arabic letters and would take them first.
const de = Onest({ subsets: ["latin", "latin-ext"], variable: "--de", adjustFontFallback: false });
const deHead = Unbounded({ subsets: ["latin", "latin-ext"], variable: "--de-head", weight: ["500", "700", "800"], adjustFontFallback: false });
const ar = IBM_Plex_Sans_Arabic({ subsets: ["arabic"], variable: "--ar", weight: ["400", "500", "600", "700"], adjustFontFallback: false });
const arHead = Alexandria({ subsets: ["arabic"], variable: "--ar-head", adjustFontFallback: false });

export const metadata: Metadata = {
  title: { default: "Laut: اقرأ الألمانية بصوت عالٍ", template: "%s · Laut" },
  description: "1000 نص ألماني لمستوى A1. يستمع إليك Laut كلمة بكلمة، ويوقفك عند الخطأ، ويقول لك الكلمة الصحيحة. مجاني.",
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

// Sets the chosen theme before the first paint.
const theme = `try{var t=JSON.parse(localStorage.getItem("laut-v1")).settings.theme;if(t!=="auto")document.documentElement.dataset.theme=t}catch(e){}`;

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" className={[de, deHead, ar, arHead].map((f) => f.variable).join(" ")} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: theme }} />
      </head>
      <body>
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}
