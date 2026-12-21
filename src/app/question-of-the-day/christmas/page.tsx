import type { Metadata } from "next";
import PremiumCollectionPage from "@/components/PremiumCollectionPage";
import { CHRISTMAS_QOTD_CONFIG } from "@/data/seasonalQotd";
import { SITE_URL } from "@/i18n/config";

export const revalidate = 3600;
const config = CHRISTMAS_QOTD_CONFIG;

export const metadata: Metadata = {
  title: { absolute: config.metaTitle },
  description: config.metaDescription,
  keywords: [
    "christmas question of the day",
    "question of the day christmas edition",
    "christmas themed question of the day",
    "christmas countdown question of the day",
    "christmas questions of the day",
    "2026 christmas question of the day",
    "printable christmas question of the day",
    "christmas question of the day for classroom",
    "christmas question of the day for office",
    "christmas party question of the day",
    "christmas qotd",
    "christmas questions for kids",
    "christmas questions for work",
  ],
  alternates: { canonical: config.path },
  openGraph: {
    title: config.metaTitle,
    description: config.metaDescription,
    url: `${SITE_URL}${config.path}`,
    siteName: "Random Topics",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: config.metaTitle,
    description: config.metaDescription,
  },
};

export default function ChristmasQuestionOfTheDayPage() {
  return <PremiumCollectionPage config={config} />;
}
