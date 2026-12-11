import { ImageResponse } from "next/og";

// The share card: the name on its manila folder, and the headline, in the
// page's own colours.
export const alt = "Judah Oka: software developer building systems and AI automations for businesses in Abuja";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "72px 88px",
          background: "#fbf8f1",
          backgroundImage: "radial-gradient(circle at 1px 1px, rgba(20, 28, 77, 0.12) 1.5px, transparent 2px)",
          backgroundSize: "26px 26px",
          color: "#141c4d",
        }}
      >
        <div
          style={{
            display: "flex",
            alignSelf: "flex-start",
            padding: "26px 30px",
            borderRadius: 18,
            background: "#ead9ac",
            transform: "rotate(-2deg)",
            boxShadow: "0 24px 36px -22px rgba(20, 28, 77, 0.6)",
          }}
        >
          <div
            style={{
              display: "flex",
              padding: "10px 26px 8px",
              borderRadius: 4,
              borderTop: "7px solid #b4232c",
              background: "#fffdf6",
              fontSize: 56,
              fontWeight: 700,
              letterSpacing: 6,
              fontFamily: "monospace",
            }}
          >
            JUDAH OKA
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", marginTop: 48, fontSize: 66, fontWeight: 800, lineHeight: 1.05, letterSpacing: -1.5 }}>
          <span>Software developer building systems and AI automations</span>
          <span style={{ color: "#565c70" }}>for businesses in Abuja.</span>
        </div>
        <div style={{ display: "flex", marginTop: 32, fontSize: 32, color: "#34482f" }}>
          Software that takes over the work your team does by hand.
        </div>
      </div>
    ),
    size,
  );
}
