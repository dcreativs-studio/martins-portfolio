import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import sharp from "sharp";
import { wordmark } from "@/components/site/logo";

export const shareSize = { width: 1200, height: 630 };

const { width, height } = shareSize;
const portraitWidth = 460;
const logo = `data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${wordmark.viewBox}"><path fill="#fff" fill-rule="evenodd" d="${wordmark.path}"/></svg>`,
)}`;

async function photo(src: string | null, w: number) {
  if (!src?.startsWith("/")) return null;
  try {
    const file = await readFile(path.join(process.cwd(), "public", src));
    const jpeg = await sharp(file).rotate().resize(w, height, { fit: "cover", position: "top" }).jpeg({ quality: 90 }).toBuffer();
    return `data:image/jpeg;base64,${jpeg.toString("base64")}`;
  } catch {
    return null;
  }
}

/**
 * The picture shown when a link is shared. Saved as a JPEG because WhatsApp
 * skips large images, and a PNG with a photo in it goes past its limit.
 */
export async function shareImage({
  title,
  subtitle,
  image,
  wide = false,
}: {
  /** Leave out to show the logo large instead. */
  title?: string;
  subtitle: string;
  image: string | null;
  /** Landscape pictures fill the card. Portrait ones sit on the right. */
  wide?: boolean;
}) {
  const picture = await photo(image, wide ? width : portraitWidth);
  const beside = picture && !wide;
  const textWidth = beside ? width - portraitWidth - 130 : width - 140;

  const png = new ImageResponse(
    (
      <div style={{ width, height, display: "flex", position: "relative", background: "#121417", color: "#fff" }}>
        {/* eslint-disable @next/next/no-img-element, jsx-a11y/alt-text */}
        {picture && (
          <img
            src={picture}
            width={wide ? width : portraitWidth}
            height={height}
            style={{ position: "absolute", top: 0, right: 0 }}
          />
        )}
        {picture && wide && (
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width,
              height,
              backgroundImage:
                "linear-gradient(to bottom, rgba(18,20,23,0.7) 0%, rgba(18,20,23,0.1) 32%, rgba(18,20,23,0.8) 68%, rgba(18,20,23,0.95) 100%)",
            }}
          />
        )}
        <div
          style={{
            width: textWidth + 70,
            height,
            display: "flex",
            flexDirection: "column",
            justifyContent: title ? "space-between" : "center",
            padding: "64px 0 64px 70px",
          }}
        >
          <img src={logo} width={title ? 236 : 540} height={title ? 40 : 91.5} />
          <div style={{ display: "flex", flexDirection: "column", marginTop: title ? 0 : 44 }}>
            <div style={{ width: 96, height: 6, background: "#c6a75e", marginBottom: 28 }} />
            {title && (
              <div style={{ fontSize: title.length > 22 ? 62 : 76, letterSpacing: -2, lineHeight: 1.08 }}>{title}</div>
            )}
            <div style={{ fontSize: 34, marginTop: title ? 18 : 0, lineHeight: 1.3, color: "#d5d8dc" }}>{subtitle}</div>
          </div>
        </div>
      </div>
    ),
    shareSize,
  );
  const jpeg = await sharp(Buffer.from(await png.arrayBuffer())).jpeg({ quality: 84, mozjpeg: true }).toBuffer();
  return new Response(new Uint8Array(jpeg), { headers: { "Content-Type": "image/jpeg" } });
}
