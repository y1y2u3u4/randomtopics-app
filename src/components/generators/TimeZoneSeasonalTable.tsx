import { convertWall, formatClock, zoneAbbr } from "@/lib/generators/timeZoneConverter";

// Server-rendered reference table: each hour in the source zone converted for a
// winter date and a summer date, so the page answers both PST and PDT (or EST and
// EDT) searches without JavaScript. Offsets still come from Intl at build time.
const WINTER = { year: 2027, month: 1, day: 15 };
const SUMMER = { year: 2027, month: 7, day: 15 };

interface Props {
  fromTz: string;
  toTz: string;
  caption: string;
}

export default function SeasonalTable({ fromTz, toTz, caption }: Props) {
  const rows = Array.from({ length: 24 }, (_, hour) => ({
    hour,
    winter: convertWall({ ...WINTER, hour, minute: 0 }, fromTz, toTz),
    summer: convertWall({ ...SUMMER, hour, minute: 0 }, fromTz, toTz),
  }));
  const fromW = zoneAbbr(rows[12].winter.ms, fromTz);
  const fromS = zoneAbbr(rows[12].summer.ms, fromTz);
  const toW = zoneAbbr(rows[12].winter.ms, toTz);
  const toS = zoneAbbr(rows[12].summer.ms, toTz);
  const sameAllYear = rows.every((r) => formatClock(r.winter.to) === formatClock(r.summer.to));
  const day = (d: number) => (d > 0 ? " (+1 day)" : d < 0 ? " (−1 day)" : "");
  const fromHeader = fromW === fromS ? fromW : `${fromW} / ${fromS}`;

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm tabular-nums" data-seasonal-table>
        <caption className="text-left text-xs text-[var(--text-muted)] pb-2">{caption}</caption>
        <thead>
          <tr className="text-left text-[var(--text-secondary)]">
            <th className="py-1.5 pr-4 font-semibold">{fromHeader}</th>
            {sameAllYear ? (
              <th className="py-1.5 pr-4 font-semibold">{toW === toS ? toW : `${toW} / ${toS}`}</th>
            ) : (
              <>
                <th className="py-1.5 pr-4 font-semibold">{toW} (winter)</th>
                <th className="py-1.5 pr-4 font-semibold">{toS} (summer)</th>
              </>
            )}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.hour} className="border-t border-white/5">
              <td className="py-1 pr-4">{formatClock(r.winter.from)}</td>
              <td className="py-1 pr-4">
                {formatClock(r.winter.to)}
                {day(r.winter.dayDelta)}
              </td>
              {sameAllYear ? null : (
                <td className="py-1 pr-4">
                  {formatClock(r.summer.to)}
                  {day(r.summer.dayDelta)}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
