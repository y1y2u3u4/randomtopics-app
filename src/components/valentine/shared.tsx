import { useState, useSyncExternalStore } from "react";
import { SITE_URL } from "@/i18n/config";
import { copyText } from "@/lib/clipboard";
import { track } from "@/lib/track";
import {
  path,
  themes,
  question,
  type Style,
  type Invitation,
} from "@/lib/valentine/model";

export const primary =
  "block w-full rounded-full bg-rose-700 px-4 py-3 text-center font-bold text-white hover:bg-rose-800 disabled:opacity-60";
export const field =
  "block w-full min-w-0 rounded-xl bg-white text-slate-900 border border-rose-200 px-3 py-2 mt-1";
export const panel =
  "mx-auto my-3 max-w-xl rounded-3xl bg-[#fff8ef] p-4 sm:p-6 text-[#54142b] shadow-xl space-y-3 break-words";
export const empty: Style = { theme: themes[0], letter: "", questions: [] };
export type Keys = { id: string; k: string };
export async function post<T>(name: string, body: object): Promise<T> {
  const res = await fetch("/api/valentine/" + name, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    cache: "no-store",
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Please try again later.");
  return data;
}
export function clean(style: Style): Style {
  return {
    theme: style.theme,
    letter: style.letter.trim(),
    questions: style.questions.map((q) => q.trim()).filter(Boolean),
  };
}
export function draftStorage(id: string) {
  const key = "val-draft-" + id;
  return {
    read(): Style | null {
      try {
        return JSON.parse(sessionStorage.getItem(key) ?? "null");
      } catch {
        return null;
      }
    },
    write(style: Style | null) {
      try {
        if (style) sessionStorage.setItem(key, JSON.stringify(clean(style)));
        else sessionStorage.removeItem(key);
      } catch {
        return false;
      }
      return true;
    },
  };
}
export async function checkout(keys: Keys, style: Style) {
  track("val_checkout_click");
  const { url } = await post<{ url: string }>("checkout", keys);
  draftStorage(keys.id).write(style);
  window.location.assign(url);
}
export const subscribe = () => () => {};
export function Links({ keys }: { keys: Keys }) {
  const [copied, setCopied] = useState("");
  const origin = useSyncExternalStore(
    subscribe,
    () => window.location.origin,
    () => SITE_URL,
  );
  const nativeShare = useSyncExternalStore(
    subscribe,
    () => typeof navigator.share === "function",
    () => false,
  );
  const url = origin + path + "/v/" + keys.id;
  const privateUrl = origin + path + "/r/" + keys.id + "?k=" + keys.k;
  async function copy(isPrivate: boolean) {
    if (!isPrivate) track("val_share_click");
    const ok = await copyText(isPrivate ? privateUrl : url);
    setCopied(
      ok
        ? isPrivate
          ? "Private link copied"
          : "Invitation copied"
        : "Select and copy the link manually.",
    );
  }
  return (
    <div className="space-y-2">
      <label>
        Invitation to send
        <input
          className={field}
          readOnly
          value={url}
          onFocus={(e) => e.target.select()}
        />
      </label>
      <button type="button" className={primary} onClick={() => copy(false)}>
        Copy link
      </button>
      {nativeShare && (
        <button
          type="button"
          className="underline"
          onClick={() => {
            track("val_share_click");
            void navigator.share({ url }).catch(() => {});
          }}
        >
          Share invitation
        </button>
      )}
      <div className="rounded-xl bg-rose-100 p-3">
        <a className="font-bold underline" href={privateUrl}>
          Check their answer
        </a>
        <p>Save this — it&apos;s the only way to see their answer.</p>
        <button
          type="button"
          className="underline text-sm"
          onClick={() => copy(true)}
        >
          Copy private link
        </button>
      </div>
      <p role="status">{copied}</p>
    </div>
  );
}

const cards = {
  "Classic Red":
    "bg-gradient-to-br from-red-700 to-rose-950 text-white font-serif",
  "Soft Pink":
    "bg-gradient-to-br from-rose-100 to-pink-200 text-rose-900 font-serif",
  Midnight: "bg-gradient-to-br from-indigo-950 to-slate-900 text-amber-100",
  "Retro Arcade":
    "bg-black text-lime-300 font-mono border-4 border-fuchsia-500",
  Garden:
    "bg-gradient-to-br from-green-100 to-emerald-200 text-emerald-950 font-serif",
  "Galentine Sparkle":
    "bg-gradient-to-br from-purple-800 to-fuchsia-600 text-white",
};
export function Card({ ask, large }: { ask: Invitation; large?: boolean }) {
  return (
    <div
      className={`rounded-2xl text-center break-words ${large ? "px-5 py-12 shadow-2xl space-y-3" : "p-4"} ${cards[ask.theme]}`}
    >
      <div aria-hidden="true">
        {["♥", "♡", "☾ ⋆", "▶ ♥ ◀", "❀", "✦ ♥ ✦"][themes.indexOf(ask.theme)]}
      </div>
      <p
        className={`font-bold ${large ? "text-4xl leading-tight" : "text-2xl"}`}
      >
        {question(ask)}
      </p>
      {ask.message && <p>{ask.message}</p>}
      {ask.letter && <p className="whitespace-pre-wrap">{ask.letter}</p>}
      <p className="italic mt-1">— {ask.from || "You"}</p>
    </div>
  );
}
export function Customize({
  style,
  change,
  paid,
}: {
  style: Style;
  change: (value: Style) => void;
  paid: boolean;
}) {
  return (
    <div className="space-y-3">
      <label>
        Theme
        <select
          className={field}
          value={style.theme}
          onChange={(e) =>
            change({ ...style, theme: e.target.value as Style["theme"] })
          }
        >
          {themes.map((theme, i) => (
            <option key={theme} value={theme}>
              {theme}
              {i > 1 && !paid ? " · Paid" : ""}
            </option>
          ))}
        </select>
      </label>
      <label>
        Longer letter {!paid && "· Paid"}
        <textarea
          className={field}
          maxLength={600}
          value={style.letter}
          onChange={(e) => change({ ...style, letter: e.target.value })}
        />
      </label>
      {[0, 1, 2].map((i) => (
        <label key={i} className="block">
          Extra yes/no question {i + 1} {!paid && "· Paid"}
          <input
            className={field}
            maxLength={120}
            value={style.questions[i] || ""}
            onChange={(e) => {
              const questions = [...style.questions];
              questions[i] = e.target.value;
              change({ ...style, questions });
            }}
          />
        </label>
      ))}
    </div>
  );
}
export function unlock(price: string) {
  return `Unlock all themes, a longer letter and extra questions — ${price} once`;
}
