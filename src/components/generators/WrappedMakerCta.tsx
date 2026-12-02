"use client";

import { track } from "@/lib/track";
import { WRAPPED_MAKER_URL } from "@/data/generators/friendsWrapped";

/** Big outbound button to the standalone Friends Wrapped maker. */
export default function WrappedMakerCta({ placement, label = "Make your Friends Wrapped →" }: { placement: string; label?: string }) {
  const href = `${WRAPPED_MAKER_URL}?utm_source=randomtopics&utm_medium=referral&utm_campaign=friends_wrapped_${placement}`;
  return (
    <a href={href} rel="noopener" onClick={() => track("outbound_click", { tool_type: "friends_wrapped", link_url: WRAPPED_MAKER_URL, placement, locale: "en" })}
      className="inline-flex items-center justify-center w-full sm:w-auto px-8 py-4 rounded-2xl text-lg font-extrabold text-white transition-transform active:scale-95 shadow-lg shadow-fuchsia-900/40"
      style={{ background: "linear-gradient(135deg, #7b2ff7, #f107a3)" }}>
      {label}
    </a>
  );
}
