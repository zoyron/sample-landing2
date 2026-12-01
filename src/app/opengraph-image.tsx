import { ImageResponse } from "next/og";

export const alt = "Particle — Where Form Meets Dimension";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const DOTS = [
  { left: 880, top: 90, size: 14 },
  { left: 1000, top: 180, size: 22 },
  { left: 940, top: 300, size: 10 },
  { left: 1080, top: 380, size: 16 },
  { left: 900, top: 470, size: 26 },
  { left: 1040, top: 520, size: 10 },
];

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "0 96px",
          position: "relative",
          background: "#0d1b2a",
        }}
      >
        {DOTS.map((dot) => (
          <div
            key={`${dot.left}-${dot.top}`}
            style={{
              position: "absolute",
              left: dot.left,
              top: dot.top,
              width: dot.size,
              height: dot.size,
              borderRadius: dot.size,
              background: "#c9a87c",
            }}
          />
        ))}
        <div style={{ display: "flex", fontSize: 28, letterSpacing: 10, color: "#c9a87c" }}>PARTICLE</div>
        <div style={{ display: "flex", marginTop: 32, maxWidth: 820, fontSize: 96, lineHeight: 1.05, color: "#f5f0e8" }}>
          Where Form Meets Dimension
        </div>
      </div>
    ),
    size,
  );
}
