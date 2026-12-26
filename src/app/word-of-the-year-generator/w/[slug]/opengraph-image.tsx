import { ImageResponse } from "next/og";
import { notFound } from "next/navigation";
import { ACCENTS, WORDS } from "@/data/wordOfTheYear";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "My word for 2027";

export default async function OgImage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const entry = WORDS.find((word) => word.slug === slug);
  if (!entry) notFound();
  return new ImageResponse(
    <div style={{
      display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
      width: "100%", height: "100%", padding: 64, background: "#fffaf0", color: "#40352c",
      fontSize: 40, textAlign: "center",
    }}>
      <div>My word for 2027</div>
      <div style={{ fontSize: 124, margin: "32px 0", color: ACCENTS[entry.tags[0]] }}>{entry.word}</div>
      <div>{entry.meaning}</div>
    </div>, size,
  );
}
