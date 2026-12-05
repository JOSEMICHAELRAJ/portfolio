import { ImageResponse } from "next/og";
import { profile } from "@/content/portfolio";

export const alt = `${profile.name}: ${profile.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Share-preview card: the easel with the name painted on the canvas.
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#f6efe0",
          color: "#1f1d1a",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
          <div style={{ display: "flex", gap: 120 }}>
            <div style={{ width: 20, height: 40, border: "6px solid #1f1d1a", borderBottomWidth: "0px" }} />
            <div style={{ width: 20, height: 40, border: "6px solid #1f1d1a", borderBottomWidth: "0px" }} />
          </div>
          <div
            style={{
              width: 900,
              height: 380,
              border: "10px solid #1f1d1a",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: 14,
            }}
          >
            <div
              style={{
                width: "100%",
                height: "100%",
                border: "5px solid #ea6a1f",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <div style={{ fontSize: 30, color: "#ea6a1f" }}>hello, I&apos;m</div>
              <div style={{ fontSize: 76, fontWeight: 800 }}>{profile.name}</div>
              <div style={{ fontSize: 32, color: "#6b665d", marginTop: 8 }}>{profile.roles.join(" · ")}</div>
              <div style={{ fontSize: 34, marginTop: 14 }}>{profile.tagline}</div>
            </div>
          </div>
          <div style={{ display: "flex", gap: 460 }}>
            <div style={{ width: 8, height: 90, background: "#1f1d1a" }} />
            <div style={{ width: 8, height: 90, background: "#1f1d1a" }} />
          </div>
        </div>
      </div>
    ),
    size,
  );
}
