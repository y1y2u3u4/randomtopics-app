"use client";

import { useState } from "react";
import { shuffle } from "@/lib/randomGenerators";
import { secureRng } from "@/lib/generators/secure";
import { downloadPartyPng } from "@/lib/partyPng";
import { usePartyPrint } from "./PartyPrint";

type PickRow = [question: string, answers: string[]];
const yesNo = ["Yes", "No"];
export function predictions(teamA: string, teamB: string, seconds: string): PickRow[] {
  const teams = [teamA.trim() || "Team A", teamB.trim() || "Team B"];
  return [
    ["Coin toss result?", ["Heads", "Tails"]],
    ["Who wins the toss?", teams],
    [`Anthem length (line: ${seconds || "____"} seconds)?`, ["Over", "Under", "Exact"]],
    ["Who receives the opening kickoff?", teams],
    ["First scoring play?", ["Touchdown", "Field goal", "Safety"]],
    ["Who scores first?", teams],
    ["Who scores the first touchdown?", [...teams, "Neither"]],
    ["First touchdown play?", ["Pass", "Run", "Other", "No TD"]],
    ["Any first-quarter touchdown?", yesNo],
    ["Any missed extra-point kick?", yesNo],
    ["Any successful two-point try?", yesNo],
    ["Any field goal of 50+ yards?", yesNo],
    ["Any interception?", yesNo],
    ["Will a coach challenge a call?", yesNo],
    ["Who leads at halftime?", [...teams, "Tie"]],
    ["First commercial after kickoff?", ["Food/drink", "Vehicle", "Movie", "Other"]],
    ["A dog in a commercial?", yesNo],
    ["A commercial for a phone?", yesNo],
    ["A piano on the halftime stage?", yesNo],
    ["Fireworks during the halftime show?", yesNo],
    ["Any points in the last two minutes of Q4?", yesNo],
    ["Does the game go to overtime?", yesNo],
    ["Who wins the game?", teams],
    ["MVP position?", ["QB", "RB", "WR", "Other"]],
    ["First Gatorade splash color?", ["Orange", "Blue", "Other", "None seen"]],
  ];
}

const order = predictions("", "", "").map((_, i) => i);
const instructions = "Circle one pick per row. Host records the answer. Score 1 per match.";
const score = "Name _____________________     Total ______";

function printSheet(rows: PickRow[]) {
  return <div style={{ font: "9pt/1.15 Arial, sans-serif" }}>
    <h2 style={{ fontSize: "16pt", fontWeight: "bold" }}>Super Bowl LXI · Party predictions</h2>
    <p>{instructions}</p>
    <p style={{ margin: "3mm 0" }}>{score} / {rows.length}</p>
    <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
      <thead><tr><th>Prediction · circle one</th><th>Host answer</th><th>Pts</th></tr></thead>
      <tbody>{rows.map(([q, options], i) => (
        <tr key={q} style={{ breakInside: "avoid", borderTop: "1px solid #888" }}>
          <td style={{ padding: "0.4mm 0", lineHeight: 1.05, width: "74%", overflowWrap: "anywhere" }}>
            <strong>{i + 1}. {q}</strong><br />{options.join("   /   ")}
          </td>
          <td>____________</td><td>___</td>
        </tr>
      ))}</tbody>
    </table>
  </div>;
}

function saveSheet(rows: PickRow[]) {
  downloadPartyPng("super-bowl-predictions.png", 1600, 310 + 102 * rows.length, ctx => {
    ctx.fillStyle = "#113d35";
    ctx.font = "bold 56px sans-serif";
    ctx.fillText("Super Bowl LXI · Party predictions", 60, 88);
    ctx.font = "34px sans-serif";
    ctx.fillText(instructions, 60, 150);
    ctx.fillText(score + " / " + rows.length, 60, 220);
    ctx.fillText("Host answer", 1190, 220);
    ctx.fillText("Pts", 1460, 220);
    rows.forEach(([q, options], i) => {
      const y = 248 + i * 102;
      ctx.fillStyle = i % 2 ? "#fff" : "#edf6f3";
      ctx.fillRect(40, y, 1520, 102);
      ctx.fillStyle = "#142e2a";
      ctx.font = "bold 34px sans-serif";
      ctx.fillText(`${i + 1}. ${q}`, 60, y + 39, 1090);
      ctx.font = "33px sans-serif";
      ctx.fillText(options.join("   /   "), 60, y + 81, 1090);
      ctx.fillText("___________", 1190, y + 70);
      ctx.fillText("___", 1460, y + 70);
    });
  });
}

export default function SuperBowlProps() {
  const [a, setA] = useState("");
  const [b, setB] = useState("");
  const [line, setLine] = useState("");
  const [ids, setIds] = useState(order);
  const [selected, setSelected] = useState(order);
  const { print, portal } = usePartyPrint();
  const bank = predictions(a, b, line);
  const rows = ids.filter(id => selected.includes(id)).map(id => bank[id]);
  const input = "block w-full rounded-xl border border-white/20 p-3 mt-1";
  const button = "rounded-xl border border-white/25 px-4 min-h-11 disabled:opacity-40";
  return (
    <section className="max-w-3xl mx-auto px-4">
      <div className="glass-card p-4 sm:p-6">
        <div className="grid gap-3 sm:grid-cols-3">
          <label>Team A<input className={input} maxLength={24} value={a} onChange={e => setA(e.target.value)} /></label>
          <label>Team B<input className={input} maxLength={24} value={b} onChange={e => setB(e.target.value)} /></label>
          <label>Anthem line (seconds)<input className={input} inputMode="numeric" maxLength={3} placeholder="Host fills in" value={line} onChange={e => setLine(e.target.value.replace(/\D/g, ""))} /></label>
        </div>
        <div className="flex flex-wrap gap-2 my-5">
          <button className="btn-generate" disabled={!rows.length} onClick={() => print(printSheet(rows))}>Print sheet</button>
          <button className={button} disabled={!rows.length} onClick={() => saveSheet(rows)}>Download PNG</button>
          <button className={button} onClick={() => setIds(shuffle(ids, secureRng))}>Reshuffle</button>
          <button className={button} onClick={() => setSelected(rows.length === bank.length ? [] : order)}>{rows.length === bank.length ? "Clear all" : "Select all"}</button>
        </div>
        <h2 className="font-bold text-xl" aria-live="polite">{rows.length} of {bank.length} predictions selected</h2>
        <p className="mb-3 text-sm">Uncheck a question to leave it off every copy.</p>
        {ids.map(id => (
          <label key={id} className="flex cursor-pointer items-center gap-3 border-t border-white/15 py-3">
            <input type="checkbox" className="size-5 shrink-0" checked={selected.includes(id)}
              onChange={e => setSelected(e.target.checked ? [...selected, id] : selected.filter(n => n !== id))} />
            <span className="min-w-0 break-words"><strong>{bank[id][0]}</strong>
              <span className="block text-sm text-[var(--neon-cyan)]">{bank[id][1].join("  /  ")}</span>
            </span>
          </label>
        ))}
      </div>
      {portal}
    </section>
  );
}
