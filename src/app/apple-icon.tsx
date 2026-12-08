import { ImageResponse } from "next/og";

// The home-screen icon: the favicon's eye on graphite, drawn at 180px.
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#1b1c1f" }}>
        <svg width="120" height="120" viewBox="0 0 32 32">
          <path d="M16 9C11.4 9 8.1 12.2 6.7 14.8a2.4 2.4 0 0 0 0 2.4C8.1 19.8 11.4 23 16 23s7.9-3.2 9.3-5.8a2.4 2.4 0 0 0 0-2.4C23.9 12.2 20.6 9 16 9Z" fill="#60a5fa" fillOpacity="0.45" />
          <circle cx="16" cy="16" r="3.6" fill="#60a5fa" />
        </svg>
      </div>
    ),
    size,
  );
}
