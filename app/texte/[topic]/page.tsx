import type { Metadata } from "next";
import { notFound } from "next/navigation";
import TopicPage from "@/components/TopicPage";
import { TOPICS } from "@/lib/texts";

type Props = { params: Promise<{ topic: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => TOPICS.map((t) => ({ topic: String(t.i) }));
export const generateMetadata = async ({ params }: Props): Promise<Metadata> => {
  const t = TOPICS[+(await params).topic];
  return { title: t && `${t.ar} (${t.title})` };
};

export default async function Page({ params }: Props) {
  const i = +(await params).topic;
  if (!TOPICS[i]) notFound();
  return <TopicPage i={i} />;
}
