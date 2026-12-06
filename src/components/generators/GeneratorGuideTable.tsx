import type { ReactNode } from "react";

export default function GeneratorGuideTable({ columns, rows }: { columns: string[]; rows: ReactNode[][] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-sm">
        <thead><tr className="text-left">{columns.map((column) => <th key={column} scope="col" className="py-2 pr-3">{column}</th>)}</tr></thead>
        <tbody>{rows.map((cells, i) => (
          <tr key={i} className="border-t border-white/15 align-top">
            {cells.map((cell, j) => <td key={j} className="py-2 pr-3">{cell}</td>)}
          </tr>
        ))}</tbody>
      </table>
    </div>
  );
}
