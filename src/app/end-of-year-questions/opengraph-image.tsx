import { ImageResponse } from "next/og";
import { END_OF_YEAR } from "@/data/endOfYearQuestions";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = `End of year questions ${END_OF_YEAR}`;

const MONTHS = ["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"];

export default function OgImage() {
  return new ImageResponse(
    <div style={{
      display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
      width: "100%", height: "100%", padding: 56, background: "#f7efdc", color: "#2a2118",
    }}>
      <div style={{ display: "flex", gap: 22, fontSize: 40, color: "#b83a22", textDecoration: "line-through" }}>
        {MONTHS.map((m, i) => <div key={i}>{m}</div>)}
      </div>
      <div style={{ fontSize: 210, fontWeight: 700, lineHeight: 1.1, marginTop: 8 }}>{String(END_OF_YEAR)}</div>
      <div style={{ fontSize: 58, fontStyle: "italic", color: "#b83a22" }}>End of year questions</div>
      <div style={{ fontSize: 30, marginTop: 22 }}>Answer 7, get a recap card · randomtopics.app</div>
    </div>, size,
  );
}
