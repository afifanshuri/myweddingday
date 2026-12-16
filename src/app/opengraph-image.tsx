import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import en from "@/i18n/messages/en";

// The link preview for WhatsApp, Instagram, X and others: the knot, the name and the tagline on the page cream.
export const alt = en.titles.home;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  const mark = await readFile(join(process.cwd(), "public/brand/my-wedding-day-mark-knot.png"));
  const markSrc = `data:image/png;base64,${mark.toString("base64")}`;
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 36, background: "#fffaf7", color: "#4a263b" }}>
      {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse renders plain <img> only. */}
      <img src={markSrc} width={220} height={220} alt="" />
      <div style={{ fontSize: 88, letterSpacing: -2 }}>myweddingday.</div>
      <div style={{ fontSize: 40, opacity: 0.85 }}>{en.titles.tagline}</div>
    </div>,
    size,
  );
}
