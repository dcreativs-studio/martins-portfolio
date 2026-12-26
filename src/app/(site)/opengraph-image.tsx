import { ImageResponse } from "next/og";
import { getSettings } from "@/lib/content";

export const alt = "Portfolio";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpenGraphImage() {
  const { brand, name, role } = await getSettings();
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-end",
          padding: 80,
          background: "#121417",
          color: "#ffffff",
        }}
      >
        <div style={{ width: 120, height: 6, background: "#c6a75e", marginBottom: 40 }} />
        <div style={{ fontSize: 96, letterSpacing: -3, lineHeight: 1 }}>{brand}</div>
        <div style={{ fontSize: 44, marginTop: 24, color: "#a9adb4" }}>{`${name}, ${role}`}</div>
      </div>
    ),
    size,
  );
}
