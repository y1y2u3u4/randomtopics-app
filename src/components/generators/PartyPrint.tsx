"use client";

import { createPortal, flushSync } from "react-dom";
import { useState, type ReactNode } from "react";

export function usePartyPrint() {
  const [sheet, setSheet] = useState<ReactNode>(null);
  function print(content: ReactNode) {
    flushSync(() => setSheet(content));
    window.addEventListener("afterprint", () => setSheet(null), { once: true });
    window.print();
  }
  return { print, portal: sheet && createPortal(<div id="party-print">{sheet}</div>, document.body) };
}

export function BlankSquares() {
  const { print, portal } = usePartyPrint();
  function grid(count: number) {
    const columns = count === 25 ? 5 : 10;
    const rows = count / columns;
    print(
      <div>
        <h2>Super Bowl Squares · {count} squares</h2>
        <p>Top team _____________________ &nbsp; Side team _____________________</p>
        <p>Fill names first. Shuffle 0–9 separately for each team. Write {10 / columns} digit(s) per column and {10 / rows} per row.</p>
        <table style={{ width: "100%", tableLayout: "fixed", borderCollapse: "collapse", margin: "5mm 0" }}>
          <tbody>{Array.from({ length: rows + 1 }, (_, r) => (
            <tr key={r}>{Array.from({ length: columns + 1 }, (_, c) => (
              <td key={c} style={{ height: r ? 155 / rows + "mm" : "10mm", border: !r || !c ? "2px solid" : "1px solid" }}>
                {!r && !c ? "Digits" : ""}
              </td>
            ))}</tr>
          ))}</tbody>
        </table>
        <p>Use each team’s last score digit to find the winning square.</p>
        <p>Q1 _________ &nbsp; Half _________ &nbsp; Q3 _________ &nbsp; Final _________</p>
      </div>
    );
  }
  return (
    <section className="mb-5 rounded-2xl border border-white/10 p-4">
      <h2 className="font-bold">Printable blank Super Bowl squares</h2>
      <p className="my-2 text-sm">Choose a sheet to print or save as PDF. No board setup needed.</p>
      <div className="flex gap-2 flex-wrap">
        {[100, 50, 25].map(n => <button key={n} type="button" className="min-h-11 rounded-xl border border-[var(--neon-cyan)]/60 px-3 text-sm" onClick={() => grid(n)}>Print {n} ({n === 25 ? 5 : 10}×{n === 100 ? 10 : 5})</button>)}
      </div>
      {portal}
    </section>
  );
}
