import Link from "next/link";
import type { Metadata } from "next";
import { z } from "zod";
import SpeechResume from "@/components/SpeechResume";
import { topics } from "@/data/topics";
export const metadata: Metadata = { title: "Continue your speech practice", robots: { index: false, follow: false } };
export default async function PracticePage({ searchParams }: { searchParams: Promise<{ attempt?: string; next?: string }> }) {
  const { attempt, next } = await searchParams;
  if (!z.uuid().safeParse(attempt).success) return <main className="flex-1 mv-content mv-content-speech"><div className="p-8"><p>Choose a saved answer to continue.</p><Link prefetch={false} href="/speech/account" className="underline">Open practice history</Link></div></main>;
  return <main className="flex-1 mv-content mv-content-speech"><SpeechResume attemptId={attempt!} next={next === "1"} topics={topics.filter(topic => topic.modes.includes("speech") && topic.depth === "light").slice(0, 12)} /></main>;
}
