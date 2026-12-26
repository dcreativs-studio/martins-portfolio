export type Video =
  | { kind: "file"; src: string; poster: null }
  | { kind: "embed"; src: string; poster: string | null };

/** Turns a normal share link into an embeddable player URL. */
export function parseVideo(link: string | null | undefined): Video | null {
  if (!link) return null;
  let url: URL;
  try {
    url = new URL(link);
  } catch {
    return null;
  }
  const host = url.hostname.replace(/^(www|m|music)\./, "");
  const path = url.pathname.split("/").filter(Boolean);

  if (host === "youtu.be" || host === "youtube.com" || host === "youtube-nocookie.com") {
    const id =
      host === "youtu.be"
        ? path[0]
        : (url.searchParams.get("v") ??
          (["shorts", "embed", "live"].includes(path[0]) ? path[1] : undefined));
    if (!id || !/^[\w-]{6,}$/.test(id)) return null;
    return {
      kind: "embed",
      src: `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1`,
      poster: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
    };
  }

  if (host === "vimeo.com" || host === "player.vimeo.com") {
    const index = path.findIndex((part) => /^\d+$/.test(part));
    if (index < 0) return null;
    // Unlisted Vimeo videos carry a privacy hash after the id.
    const hash = url.searchParams.get("h") ?? path[index + 1];
    const query = new URLSearchParams({ autoplay: "1", dnt: "1", ...(hash ? { h: hash } : {}) });
    return { kind: "embed", src: `https://player.vimeo.com/video/${path[index]}?${query}`, poster: null };
  }

  if (host === "drive.google.com") {
    const id = path[0] === "file" && path[1] === "d" ? path[2] : url.searchParams.get("id");
    if (!id) return null;
    return { kind: "embed", src: `https://drive.google.com/file/d/${id}/preview`, poster: null };
  }

  return null;
}

/** "1:30" -> 90 */
export function seconds(duration: string) {
  const parts = duration.split(":").map(Number);
  return parts.some(Number.isNaN) ? 0 : parts.reduce((total, part) => total * 60 + part, 0);
}
