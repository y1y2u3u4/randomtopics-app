"use client";

import { useState } from "react";
import { copyText } from "@/lib/clipboard";
import { googleMapsUrl, randomWorldLocation, streetViewUrl } from "@/lib/generators/randomWorldLocation";
import { track } from "@/lib/track";

type LocationResult = ReturnType<typeof randomWorldLocation>;

function coordinates({ lat, lng }: LocationResult) {
  return `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
}

function Pin({ location }: { location: LocationResult }) {
  const [status, setStatus] = useState("");
  const { lat, lng, region, country } = location;

  async function copy() {
    const copied = await copyText(coordinates(location));
    setStatus(copied ? "Copied!" : "Select the coordinates above to copy them manually.");
    if (copied) track("copy_result", { tool_type: "random_world_location", locale: "en" });
  }

  return (
    <div className="mt-4 space-y-2">
      <p className="font-mono select-all text-[var(--text-primary)]">{coordinates(location)}</p>
      <p>{region}, {country}</p>
      <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-[var(--neon-cyan)]">
        <a href={googleMapsUrl(lat, lng)} target="_blank" rel="noopener noreferrer" className="hover:underline">Open in Google Maps</a>
        <a href={streetViewUrl(lat, lng)} target="_blank" rel="noopener noreferrer" className="hover:underline">Try Street View</a>
      </div>
      <button type="button" onClick={copy} className="rounded-lg border border-white/20 px-3 py-2 text-sm hover:border-[var(--neon-cyan)]">
        Copy coordinates
      </button>
      {status && <p className="text-sm">{status}</p>}
    </div>
  );
}

export default function RandomWorldLocation() {
  const [history, setHistory] = useState<LocationResult[]>([]);

  function pick() {
    const location = randomWorldLocation();
    setHistory((previous) => [location, ...previous].slice(0, 5));
    track("generate_success", { tool_type: "random_world_location", result_count: 1, result_source: "land_boxes", locale: "en" });
  }

  return (
    <div className="min-w-0 rounded-2xl border border-white/10 bg-white/[0.02] p-4 text-[var(--text-secondary)] [overflow-wrap:anywhere]">
      <button type="button" onClick={pick} className="btn-generate max-w-full whitespace-normal">
        Pick a random location in the world
      </button>
      <div aria-live="polite">
        {history[0] && <Pin key={coordinates(history[0])} location={history[0]} />}
      </div>
      {history.length > 0 && (
        <ol aria-label="Recent locations" className="mt-4 divide-y divide-white/10 border-t border-white/10 text-sm">
          {history.map((point, index) => (
            <li key={`${coordinates(point)}-${index}`} className="py-2">
              {point.region}, {point.country} · <span className="font-mono">{coordinates(point)}</span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
