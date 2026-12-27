"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { usePartyPrint } from "./PartyPrint";

function Worksheet({ dad }: { dad: boolean }) {
  const parent = dad ? "Dad" : "Mom";
  const who = dad ? "He" : "She";
  const whose = dad ? "His" : "Her";
  const [short, setShort] = useState(false);
  const [child, setChild] = useState("");
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const { print, portal } = usePartyPrint();
  const questions = [
    `My ${parent.toLowerCase()} is this many years old`,
    `${whose} favorite snack is`,
    `${who} makes me laugh by`,
    `I love it when we`,
    `${who} gives the best`,
    `I love ${parent} because`,
    `${whose} secret talent is`,
    `${who} always says`,
    `If ${parent} were an animal, I’d pick`,
    `A song that reminds me of ${parent} is`,
    `One thing ${who.toLowerCase()} taught me is`,
    `If I planned our whole day, we’d`,
  ].slice(0, short ? 6 : 12);

  function sheet(blank: boolean) {
    return (
      <article style={{ border: "1.5pt solid #503961", padding: "6mm", color: "#31263b", overflowWrap: "anywhere", breakInside: "avoid" }}>
        <h2 style={{ textAlign: "center", font: "bold 23pt/1.2 Georgia, serif" }}>All About My {parent}</h2>
        <p style={{ textAlign: "center", margin: "2mm 0 4mm" }}>By {child.trim() || "____________________"}</p>
        {questions.map((q, index) => (
          <p key={q} style={{ fontSize: short ? "16pt" : "12pt", lineHeight: short ? "8mm" : "5.5mm", minHeight: short ? "19mm" : "12mm", marginBottom: "1mm", borderBottom: "1px solid #695676" }}>
            <strong>{q} </strong>{!blank && answers[parent + index]}
          </p>
        ))}
        <div style={{ border: "1pt dashed #695676", height: short ? "70mm" : "42mm", marginTop: "5mm", textAlign: "center" }}>
          Draw your {parent.toLowerCase()} here
        </div>
      </article>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-5 px-4">
      <div className="flex flex-wrap justify-center gap-3">
        {["Mom", "Dad"].map(option => (
          <button key={option} aria-pressed={parent === option}
            className="min-h-11 rounded-full border px-7 aria-pressed:bg-cyan-200 aria-pressed:text-slate-950"
            onClick={() => {
              const url = new URL(window.location.href);
              if (option === "Dad") url.searchParams.set("for", "dad");
              else url.searchParams.delete("for");
              window.history.replaceState(null, "", url);
            }}>{option}</button>
        ))}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label>Child’s name (optional)
          <input className="mt-1 block w-full rounded-xl border p-3" value={child} maxLength={30} onChange={e => setChild(e.target.value)} />
        </label>
        <label>Age group
          <select className="mt-1 block w-full rounded-xl border bg-[var(--bg-primary)] p-3" value={short ? "early" : "full"} onChange={e => setShort(e.target.value === "early")}>
            <option value="full">Grade 1–5 · 12 questions</option>
            <option value="early">Pre-K · 6 questions, large print</option>
          </select>
        </label>
      </div>
      <div className="flex flex-wrap justify-center gap-3">
        <button className="btn-generate" onClick={() => print(sheet(true))}>Print blank</button>
        <button className="min-h-11 rounded-xl border px-4" onClick={() => print(sheet(false))}>Print with answers</button>
      </div>
      <section className="rounded-2xl border-2 border-purple-300 bg-white p-5 text-slate-900 sm:p-8">
        <h2 className="text-center font-serif text-3xl font-bold">All About My {parent}</h2>
        <p className="mb-5 text-center wrap-anywhere">By {child.trim() || "____________________"}</p>
        {questions.map((q, index) => (
          <label key={q} className={`mb-4 block font-semibold ${short ? "text-xl" : ""}`}>{q}
            <input className="block w-full border-b border-purple-800 py-1 font-normal" maxLength={24}
              value={answers[parent + index] ?? ""} onChange={e => setAnswers({ ...answers, [parent + index]: e.target.value })} />
          </label>
        ))}
        <p className="h-40 border border-dashed p-2 text-center">Draw your {parent.toLowerCase()} here</p>
      </section>
      <button className="btn-generate" onClick={() => print(sheet(false))}>Print with answers</button>
      {portal}
    </div>
  );
}

function SelectedWorksheet() {
  const params = useSearchParams();
  const dad = params.get("for") === "dad";
  return <Worksheet dad={dad} />;
}

export default function ParentQuestionnaire() {
  return <Suspense fallback={<p className="text-center" role="status">Loading questionnaire…</p>}><SelectedWorksheet /></Suspense>;
}
