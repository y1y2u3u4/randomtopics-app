"use client";
import { useEffect, useState } from "react";
import { track } from "@/lib/track";
import { type Owner } from "@/lib/valentine/model";
import {
  Customize,
  draftStorage,
  Links,
  checkout,
  clean,
  panel,
  post,
  primary,
  unlock,
  type Keys,
} from "./shared";

export default function Status({
  initial,
  keys,
  price,
  returning,
}: {
  initial: Owner;
  keys: Keys;
  price: string;
  returning: boolean;
}) {
  const [ask, setAsk] = useState(initial);
  const [style, setStyle] = useState({
    theme: initial.theme,
    letter: initial.letter,
    questions: initial.extra_questions.filter((q) => typeof q === "string"),
  });
  const [pending, setPending] = useState(returning);
  const [notice, setNotice] = useState(""),
    [busy, setBusy] = useState(false);
  useEffect(() => {
    let stopped = false;
    const storage = draftStorage(keys.id);
    async function sync() {
      try {
        const draft = storage.read();
        if (draft && !initial.answer) setStyle(draft);
        if (!returning) return;
        let current = initial;
        for (let i = 0; !current.paid && i < 15; i++) {
          setNotice("Waiting for payment confirmation…");
          await new Promise((resolve) => setTimeout(resolve, 2000));
          if (stopped) return;
          current = await post<Owner>("owner", keys);
        }
        if (stopped) return;
        if (!current.paid) {
          setNotice("Payment not confirmed yet. Refresh to check again.");
          return;
        }
        setAsk(current);
        // Drop the one-time return parameters so a later reload is a plain status page.
        const url = new URL(window.location.href);
        url.searchParams.delete("return");
        url.searchParams.delete("session_id");
        window.history.replaceState(null, "", url);
        if (current.answer) {
          storage.write(null);
          setNotice(
            draft
              ? "They answered before your payment went through, so the upgrade can’t be used. Write to us from the Contact page and we’ll refund it."
              : "",
          );
          return;
        }
        if (draft) {
          await post("save", { ...keys, ...draft });
          storage.write(null);
          track("val_paid");
        }
        setNotice(
          draft
            ? "Unlocked for this link."
            : "Unlocked. Review your theme, letter and questions below.",
        );
      } catch {
        setNotice("Check your settings and save again.");
      } finally {
        if (!stopped) setPending(false);
      }
    }
    void sync();
    return () => {
      stopped = true;
    };
  }, [initial, keys, returning]);
  async function save() {
    setBusy(true);
    try {
      if (ask.paid) {
        await post("save", { ...keys, ...clean(style) });
        draftStorage(keys.id).write(null);
        setNotice("Changes saved.");
      } else await checkout(keys, style);
    } catch (e) {
      setNotice(e instanceof Error ? e.message : "Please try again.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className={panel}>
      <h1 className="font-bold text-2xl">Check their answer</h1>
      <p>
        {ask.opened_at
          ? `First opened ${new Date(ask.opened_at).toUTCString()} · Opens: ${ask.open_count}`
          : "Not opened yet · Opens: 0"}
      </p>
      <p>
        Answer:{" "}
        {ask.answer
          ? {
              yes: "Yes",
              no: "No",
              friends: "Let’s be friends",
              think: "Let me think",
            }[ask.answer]
          : "Waiting"}
      </p>
      {ask.reply && <p className="whitespace-pre-wrap">Reply: {ask.reply}</p>}
      {ask.extra_questions.map((q, i) =>
        typeof q !== "string" && q.choice ? (
          <p key={i}>
            {q.text} — {q.choice}
          </p>
        ) : null,
      )}
      <a
        className="block underline"
        href={`?k=${keys.k}${returning && !ask.paid ? "&return=1" : ""}`}
      >
        Refresh status
      </a>
      {!ask.answer && <Links keys={keys} />}
      {notice && <p role="status">{notice}</p>}
      {!ask.answer && (
        <fieldset disabled={pending || busy}>
          <Customize style={style} change={setStyle} paid={ask.paid} />
          <button disabled={busy || pending} className={primary} onClick={save}>
            {ask.paid ? "Save changes" : unlock(price)}
          </button>
        </fieldset>
      )}
    </section>
  );
}
