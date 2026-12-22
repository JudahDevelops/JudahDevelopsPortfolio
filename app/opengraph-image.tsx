import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

// The share card: the front folder, with the name on its label and the headline, in the
// page's own colours and typefaces. The fonts in assets/ are the Google
// Fonts cuts the page uses (Archivo 112% wide at 800, Archivo 500, JetBrains
// Mono 700), because this renderer cannot read variable fonts.
export const alt = "Judah Oka: software developer building systems and AI automations for businesses in Abuja";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const font = (file: string) => readFile(join(process.cwd(), "assets", file));

export default async function Image() {
  const [bold, text, mono] = await Promise.all([font("archivo-800.ttf"), font("archivo-500.ttf"), font("jetbrains-700.ttf")]);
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
          background: "#ead9ac",
          color: "#141c4d",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignSelf: "flex-start",
            borderRadius: 5,
            overflow: "hidden",
            background: "#fffdf6",
            fontSize: 92,
            fontWeight: 700,
            letterSpacing: 8,
            fontFamily: "JetBrains Mono",
            transform: "rotate(-1.5deg)",
            boxShadow: "0 3px 6px rgba(20, 28, 77, 0.25)",
          }}
        >
          <div style={{ display: "flex", height: 12, background: "#b4232c" }} />
          <div style={{ display: "flex", padding: "18px 44px 12px" }}>JUDAH OKA</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", marginTop: 48, fontSize: 64, fontFamily: "Archivo Wide", fontWeight: 800, lineHeight: 1.05, letterSpacing: -1.5 }}>
          <span>Software developer building systems and AI automations</span>
          <span>for businesses in Abuja.</span>
        </div>
        <div style={{ display: "flex", marginTop: 32, fontSize: 32, fontFamily: "Archivo", fontWeight: 500, color: "#141c4d" }}>
          Software that takes over the work your team does by hand.
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Archivo Wide", data: bold, weight: 800, style: "normal" },
        { name: "Archivo", data: text, weight: 500, style: "normal" },
        { name: "JetBrains Mono", data: mono, weight: 700, style: "normal" },
      ],
    },
  );
}
