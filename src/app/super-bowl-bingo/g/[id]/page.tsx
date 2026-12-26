import { notFound } from "next/navigation";
import { BingoRoom } from "@/components/generators/PartyBingo";
import { idPattern } from "@/lib/superBowlBingo";

export const metadata = {
  title: "Super Bowl Bingo game",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default async function Game({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!idPattern.test(id)) notFound();
  return <BingoRoom key={id} id={id} />;
}
