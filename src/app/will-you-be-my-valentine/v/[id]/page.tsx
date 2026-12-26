import { notFound } from "next/navigation";
import { getMainSemanticClassName } from "@/lib/semanticClasses";
import { path } from "@/lib/valentine/model";
import { idSchema } from "@/lib/valentine/server";
import { SITE_URL } from "@/i18n/config";
import Recipient from "@/components/valentine/Recipient";

const title = "Someone has a question for you 💌";
const preview = {
  title,
  description: title,
  images: [SITE_URL + path + "/card?sealed=1"],
};
export const metadata = {
  title: { absolute: title },
  description: title,
  robots: { index: false, follow: false },
  referrer: "no-referrer",
  openGraph: preview,
  twitter: { ...preview, card: "summary_large_image" },
} as const;
export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!idSchema.safeParse(id).success) notFound();
  return (
    <main className={getMainSemanticClassName(path)}>
      <Recipient id={id} />
    </main>
  );
}
