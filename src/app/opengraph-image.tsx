import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

// The share card: the hero line in Allo, and the page's own control, the three looks with
// the graphite knob resting on Taste. Allo only ships as woff2, which the renderer can't
// read, so src/app/_fonts holds static TTF instances of it (SIL OFL 1.1, see OFL.txt).

export const alt = "taste: design taste for coding agents";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const fonts = join(process.cwd(), "src/app/_fonts");

export default async function Image() {
  const [semibold, regular] = await Promise.all([readFile(join(fonts, "Allo-SemiBold.ttf")), readFile(join(fonts, "Allo-Regular.ttf"))]);
  const looks = ["2024", "Today", "Taste"];

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72, background: "#ffffff", fontFamily: "Allo" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 30, fontWeight: 600, color: "#0b0b0d", letterSpacing: "-0.02em" }}>
          <Eye />
          taste
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 84, fontWeight: 600, color: "#0b0b0d", letterSpacing: "-0.04em", lineHeight: 1.02 }}>Design taste for</div>
          <div style={{ fontSize: 84, fontWeight: 600, color: "#0b0b0d", letterSpacing: "-0.04em", lineHeight: 1.02 }}>coding agents.</div>
          <div style={{ marginTop: 28, fontSize: 30, fontWeight: 400, color: "#71717a", letterSpacing: "-0.01em" }}>Rules, a review and ready styles for the UI your agent writes.</div>
        </div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", padding: 6, borderRadius: 18, background: "#f4f4f5", boxShadow: "inset 0 0 0 1.5px rgba(9,9,11,0.08)" }}>
            {looks.map((l) => (
              <div
                key={l}
                style={{
                  display: "flex",
                  width: 150,
                  height: 52,
                  alignItems: "center",
                  justifyContent: "center",
                  borderRadius: 13,
                  fontSize: 24,
                  fontWeight: 600,
                  color: l === "Taste" ? "#ffffff" : "#71717a",
                  background: l === "Taste" ? "#1b1c1f" : "transparent",
                  boxShadow: l === "Taste" ? "inset 0 1.5px 0 rgba(255,255,255,0.14), 0 4px 12px rgba(0,0,0,0.22)" : "none",
                }}
              >
                {l}
              </div>
            ))}
          </div>
          <div style={{ fontSize: 26, color: "#a1a1aa" }}>taste.kshv.me</div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Allo", data: semibold, style: "normal", weight: 600 },
        { name: "Allo", data: regular, style: "normal", weight: 400 },
      ],
    },
  );
}

function Eye() {
  return (
    <svg width="34" height="34" viewBox="0 0 18 18">
      <path d="M9 3.5C5.2 3.5 2.4 6.2 1.2 8.4a1.3 1.3 0 0 0 0 1.2C2.4 11.8 5.2 14.5 9 14.5s6.6-2.7 7.8-4.9a1.3 1.3 0 0 0 0-1.2C15.6 6.2 12.8 3.5 9 3.5Z" fill="#3b82f6" fillOpacity="0.4" />
      <circle cx="9" cy="9" r="3" fill="#2563eb" />
    </svg>
  );
}
