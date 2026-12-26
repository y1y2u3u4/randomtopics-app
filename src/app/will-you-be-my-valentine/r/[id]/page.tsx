import { notFound } from "next/navigation";
import { getMainSemanticClassName } from "@/lib/semanticClasses";
import { owner, priceLabel } from "@/lib/valentine/server";
import { path } from "@/lib/valentine/model";
import Status from "@/components/valentine/Status";

export const metadata = {
  title: { absolute: "Check their answer" },
  robots: { index: false, follow: false },
  referrer: "no-referrer",
} as const;
export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ k?: string; return?: string }>;
}) {
  const { id } = await params,
    query = await searchParams;
  const k = query.k || "";
  const ask = await owner(id, k);
  if (!ask) notFound();
  return (
    <main className={getMainSemanticClassName(path)}>
      <Status
        keys={{ id, k }}
        initial={ask}
        returning={query.return === "1"}
        price={priceLabel}
      />
    </main>
  );
}
