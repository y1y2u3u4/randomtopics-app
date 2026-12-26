import { notFound } from "next/navigation";
import { getMainSemanticClassName } from "@/lib/semanticClasses";
import { billingConfiguration, stripe } from "@/lib/speech/billing";
import { owner, priceLabel, settle } from "@/lib/valentine/server";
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
  searchParams: Promise<{ k?: string; return?: string; session_id?: string }>;
}) {
  const { id } = await params,
    query = await searchParams;
  const k = query.k || "";
  let ask = await owner(id, k);
  // Ask Stripe directly on return, so a late or missing webhook never leaves a paid link locked.
  if (ask && !ask.paid && query.return === "1" && /^cs_\w{10,200}$/.test(query.session_id ?? "")) {
    try {
      await settle(
        await stripe(false).checkout.sessions.retrieve(query.session_id!),
        billingConfiguration().livemode,
      );
      ask = await owner(id, k);
    } catch (error) {
      console.error("valentine return", error);
    }
  }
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
