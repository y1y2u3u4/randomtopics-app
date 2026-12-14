"use client";

import { useState } from "react";
import { copyText } from "@/lib/clipboard";
import { birthdayName, MONTHS, MONTH_DAYS } from "@/lib/generators/covey";

export default function CoveyBirthday() {
  const [month, setMonth] = useState(1);
  const [day, setDay] = useState(1);
  const [status, setStatus] = useState("");
  const name = birthdayName(month, day);
  const share = `My Covey name is ${name} — randomtopics.app/covey-name-generator`;
  const selectClass = "ml-2 rounded-lg border border-current bg-[var(--bg-primary)] px-2 py-1";

  return (
    <form className="space-y-3" onChange={() => setStatus("")} onSubmit={async (event) => {
      event.preventDefault();
      setStatus(await copyText(share) ? "Copied!" : share);
    }}>
      <div className="flex flex-wrap gap-3">
        <label>Month
          <select className={selectClass} value={month} onChange={(event) => {
            const next = Number(event.target.value);
            setMonth(next);
            setDay(Math.min(day, MONTH_DAYS[next - 1]));
          }}>
            {MONTHS.map((label, i) => <option key={label} value={i + 1}>{label}</option>)}
          </select>
        </label>
        <label>Day
          <select className={selectClass} value={day} onChange={(event) => setDay(Number(event.target.value))}>
            {Array.from({ length: MONTH_DAYS[month - 1] }, (_, i) => <option key={i}>{i + 1}</option>)}
          </select>
        </label>
      </div>
      <output className="block text-xl font-bold">{name}</output>
      <button type="submit" className="cursor-pointer font-semibold underline underline-offset-4">Copy my Covey name</button>
      <span role="status" className="ml-2 break-words">{status}</span>
    </form>
  );
}
