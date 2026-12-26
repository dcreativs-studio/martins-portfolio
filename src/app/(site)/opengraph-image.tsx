import { ImageResponse } from "next/og";
import { wordmark } from "@/components/site/logo";
import { getSettings } from "@/lib/content";

export const alt = "Portfolio";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpenGraphImage() {
  const { name, role } = await getSettings();
  const logo = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${wordmark.viewBox}"><path fill="#fff" fill-rule="evenodd" d="${wordmark.path}"/></svg>`;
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
        <div style={{ width: 120, height: 6, background: "#c6a75e", marginBottom: 48 }} />
        {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
        <img src={`data:image/svg+xml,${encodeURIComponent(logo)}`} width={826} height={140} />
        <div style={{ fontSize: 38, marginTop: 44, color: "#a9adb4" }}>{`${name}, ${role}`}</div>
      </div>
    ),
    size,
  );
}
