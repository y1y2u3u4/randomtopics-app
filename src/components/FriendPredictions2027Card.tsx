"use client";

import { track } from "@/lib/track";

export default function FriendPredictions2027Card({ path }: { path: string }) {
  const page = path.slice(1).replaceAll("/", "-");
  return (
    <aside className="glass-card max-w-2xl mx-4 sm:mx-auto mt-10 p-6 sm:p-8 text-center print:hidden">
      <h2 className="section-heading text-2xl font-bold text-[var(--text-primary)]">Let your friends predict your 2027</h2>
      <p className="mt-3 text-[var(--text-secondary)] leading-relaxed">
        Send one link to the group chat. Each friend finishes “In 2027, you will finally…” and you open the answers.
      </p>
      <a
        className="btn-generate inline-flex mt-5"
        href={`https://friendshipwrapped.com/2027-predictions-from-friends/?utm_source=randomtopics&utm_medium=crosspromo&utm_campaign=p27_newyear&utm_content=${page}`}
        target="_blank"
        rel="noopener"
        onClick={() => track("friend_predictions_click", { page })}
      >
        Get my link
      </a>
      <p className="mt-3 text-sm text-[var(--text-muted)]">Free, no sign-up. Made by the same team.</p>
    </aside>
  );
}
