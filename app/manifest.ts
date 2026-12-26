import type { MetadataRoute } from "next";

export const dynamic = "force-static";
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Laut",
    short_name: "Laut",
    description: "اقرأ الألمانية بصوت عالٍ، وLaut يصحّح لك كلمة بكلمة.",
    lang: "ar",
    dir: "rtl",
    start_url: "/",
    display: "standalone",
    background_color: "#ffd60a",
    theme_color: "#ffd60a",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
