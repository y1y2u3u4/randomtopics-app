"use client";
import { useState, useSyncExternalStore } from "react";
import { modes, themes } from "@/lib/valentine/model";
import { track } from "@/lib/track";
import {
  Card,
  Customize,
  Links,
  checkout,
  clean,
  empty,
  field,
  panel,
  post,
  primary,
  subscribe,
  unlock,
  type Keys,
} from "./shared";

export default function Maker({ price }: { price: string }) {
  // Someone who just answered an invitation arrives with #friend, so their first link is for a friend.
  const forFriend = useSyncExternalStore(
    subscribe,
    () => window.location.hash === "#friend",
    () => false,
  );
  const [chosen, setMode] = useState<keyof typeof modes>();
  const mode = chosen ?? (forFriend ? "friend" : "valentine");
  const [from, setFrom] = useState(""),
    [to, setTo] = useState(""),
    [message, setMessage] = useState("");
  const [style, setStyle] = useState(empty);
  const [keys, setKeys] = useState<Keys>();
  const [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const premium =
    themes.indexOf(style.theme) > 1 ||
    !!clean(style).letter ||
    clean(style).questions.length > 0;
  async function submit() {
    setBusy(true);
    setError("");
    try {
      const saved =
        keys ||
        (await post<Keys>("create", {
          from,
          to,
          mode,
          message,
          theme: themes.indexOf(style.theme) > 1 ? themes[0] : style.theme,
        }));
      if (!keys) {
        setKeys(saved);
        track("val_create");
      }
      if (keys || premium) await checkout(saved, style);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Please try again.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <form
      className="px-3"
      onSubmit={(e) => {
        e.preventDefault();
        void submit();
      }}
    >
      <div className={panel}>
        {keys ? (
          <Links keys={keys} />
        ) : (
          <>
            <div className="flex rounded-full bg-rose-100 p-1 text-sm">
              {Object.entries(modes).map(([key, label]) => (
                <button
                  type="button"
                  key={key}
                  aria-pressed={mode === key}
                  className="flex-1 rounded-full py-2 aria-pressed:bg-white aria-pressed:shadow"
                  onClick={() => setMode(key as keyof typeof modes)}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-2">
              <label>
                Your name
                <input
                  className={field}
                  required
                  pattern=".*\S.*"
                  maxLength={40}
                  value={from}
                  onChange={(e) => setFrom(e.target.value)}
                />
              </label>
              <label>
                Their name
                <input
                  className={field}
                  required
                  pattern=".*\S.*"
                  maxLength={40}
                  value={to}
                  onChange={(e) => setTo(e.target.value)}
                />
              </label>
            </div>
            <Card ask={{ mode, from, to, message, ...style }} />
          </>
        )}
        <button className={primary} disabled={busy}>
          {busy
            ? "One moment…"
            : premium || keys
              ? unlock(price)
              : "Create my link"}
        </button>
        {error && <p role="alert">{error}</p>}
        {!keys && (
          <details>
            <summary className="cursor-pointer font-bold">Customize</summary>
            <label>
              One-line message · Free
              <input
                maxLength={120}
                className={field}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
            </label>
            <Customize style={style} change={setStyle} paid={false} />
          </details>
        )}
      </div>
    </form>
  );
}
