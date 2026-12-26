import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import WordOfTheYear from "@/components/generators/WordOfTheYear";
import { WORDS, WORD_PATH } from "@/data/wordOfTheYear";
import { getMainSemanticClassName } from "@/lib/semanticClasses";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const title = "A friend's word for 2027";
  const description = "Draw your own word for 2027 and compare cards with a friend.";
  const url = `${WORD_PATH}/w/${slug}`;
  return {
    title,
    description,
    robots: { index: false, follow: true },
    alternates: { canonical: url },
    openGraph: { title, description, url },
    twitter: { card: "summary_large_image", title, description },
  };
}

export function generateStaticParams() {
  return WORDS.map(({ slug }) => ({ slug }));
}

export default async function SharedWordPage({ params }: Props) {
  const { slug } = await params;
  const friend = WORDS.find((entry) => entry.slug === slug);
  if (!friend) notFound();

  return (
    <>
      <Navbar locale="en" />
      <main className={`flex-1 ${getMainSemanticClassName(`${WORD_PATH}/w/${slug}`)}`}>
        <h1 className="text-center font-extrabold text-3xl my-6">A friend&apos;s word for 2027</h1>
        <WordOfTheYear key={slug} friend={friend} />
      </main>
      <Footer locale="en" />
    </>
  );
}
