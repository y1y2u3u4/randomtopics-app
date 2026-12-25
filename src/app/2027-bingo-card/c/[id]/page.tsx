import type { Metadata } from "next";
import { notFound } from "next/navigation";
import GoalBingo from "@/components/generators/GoalBingo";
import { idPattern } from "@/lib/goals2027";
import { getMainSemanticClassName } from "@/lib/semanticClasses";

export const metadata: Metadata = {
  title: "Shared 2027 Bingo Card",
  robots: { index: false, follow: false },
};

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!idPattern.test(id)) notFound();
  return (
    <main className={`py-8 ${getMainSemanticClassName("/2027-bingo-card")}`}>
      <h1 className="text-center text-3xl mb-4 font-bold">2027 Bingo Card</h1>
      <GoalBingo shared={id} />
    </main>
  );
}
