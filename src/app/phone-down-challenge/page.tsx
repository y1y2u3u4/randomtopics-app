import type { Metadata } from "next";
import { Suspense } from "react";
import GeneratorPageShell from "@/components/generators/GeneratorPageShell";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import Challenge from "./Challenge";

const path = "/phone-down-challenge";
const title = "Phone Down Challenge — First to Touch Their Phone Pays";
const description = "One QR code, every phone face down. The first person who picks up, unlocks or switches apps loses — and pays. Free, no app, works on iPhone and Android.";
export const metadata: Metadata = {
  title: { absolute: title }, description,
  alternates: { canonical: path, languages: hreflangAlternates(path) },
  openGraph: { title, description, url: SITE_URL + path },
  twitter: { card: "summary", title, description },
};

const faq = [
  { question: "How does it know I touched my phone?", answer: "Switching apps or locking the screen hides this page. Both count, and the browser can’t tell them apart. An ordinary tap won’t register. Turn on motion to catch sustained movement after a two-second settling period. Gentle lifts may slip through." },
  { question: "Does it work on iPhone and Android?", answer: "Yes. Keep this tab visible in Safari or Chrome. Motion is optional and may need permission on iPhone. You can still play if you decline." },
  { question: "What if my screen locks by itself?", answer: "Auto-lock counts as out too. We request a screen wake lock where available. If you see the Auto-Lock tip, extend your screen timeout before starting and restore it afterward." },
  { question: "What if my Wi-Fi drops?", answer: "At a table you have a 10-second grace period from your last heartbeat. Reconnect within that window and keep the page visible. After that you’re out for losing connection. Solo timing runs on your device." },
  { question: "Can I play alone?", answer: "Choose Solo, start the countdown and put your phone face down. Switch away, lock your screen or tap Finish to see your focus time." },
];

export default function PhoneDownPage() {
  return <GeneratorPageShell locale="en" path={path} name="Phone Down Challenge" compactHeroOnMobile
    heading={["First one to touch", "their phone loses"]}
    intro="Everyone scans one code, phones go face down. Pick up, unlock or switch apps and you're out. No app to install."
    description={description} updated="2026-12-29" faq={faq}
    related={[{ href: "/truth-or-dare", label: "Truth or Dare" }, { href: "/conversation", label: "Conversation topics" }]}
    content={<p>Agree on a penalty before you start. Invite up to 20 players including the host. Once everyone has joined, the host starts a ten-second countdown. Leave the game open. The first phone out ends the round. Table links expire after 24 hours.</p>}>
    <Suspense fallback={<p className="text-center">Getting the table ready…</p>}><Challenge /></Suspense>
    <p className="my-2 text-center text-sm">Never play while driving.</p>
  </GeneratorPageShell>;
}
