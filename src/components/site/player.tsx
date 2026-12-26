"use client";

import { useEffect, useRef, useState } from "react";
import { PlayIcon, RotateCwIcon, XIcon } from "lucide-react";
import type { ProjectCard } from "@/lib/content";
import { cn } from "@/lib/utils";
import { Frame } from "./frame";
import { useOpenReel } from "./reels";

export function PlayBadge({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "grid size-16 place-items-center rounded-full bg-gold text-midnight transition-transform duration-200 group-hover/play:scale-105",
        className,
      )}
    >
      <PlayIcon className="ml-0.5 size-6 fill-current" />
    </span>
  );
}

const isPhone = () =>
  window.matchMedia("(pointer: coarse)").matches && Math.min(screen.width, screen.height) < 600;

/** Full screen, turned sideways. Browsers that refuse either one are left as they are. */
async function goLandscape(element: HTMLElement) {
  try {
    if (!document.fullscreenElement) await element.requestFullscreen({ navigationUI: "hide" });
    // Missing from TypeScript's DOM types. Supported by Android browsers.
    const orientation = screen.orientation as ScreenOrientation & {
      lock?: (to: "landscape") => Promise<void>;
    };
    await orientation.lock?.("landscape");
  } catch {
    // Not supported here. The rotate prompt covers it.
  }
}

/**
 * Phones only: a landscape video opens full screen, turned sideways. iPhones
 * do not allow that, so they get a prompt, and the player fills the screen
 * (see the phone-landscape styles below) once the phone is turned.
 */
function useLandscapePlayback(active: boolean) {
  const mediaRef = useRef<HTMLElement | null>(null);
  const [askToRotate, setAskToRotate] = useState(false);

  useEffect(() => {
    if (!active || !isPhone()) return;
    const landscape = window.matchMedia("(orientation: landscape)");
    const enter = () => {
      if (mediaRef.current) void goLandscape(mediaRef.current);
    };
    const onTurn = () => {
      if (landscape.matches) enter();
      else if (document.fullscreenElement) void document.exitFullscreen().catch(() => {});
    };

    enter();
    // The prompt hides itself in landscape, so it only shows if the phone is still upright.
    const prompt = window.setTimeout(() => setAskToRotate(true), 800);
    landscape.addEventListener("change", onTurn);
    return () => {
      window.clearTimeout(prompt);
      landscape.removeEventListener("change", onTurn);
    };
  }, [active]);

  return { mediaRef, askToRotate };
}

/** Loads only a poster image. The video itself loads when someone presses play. */
export function Player({
  project,
  sizes,
  autoStart = false,
  preload,
  className,
}: {
  project: ProjectCard;
  sizes: string;
  autoStart?: boolean;
  preload?: boolean;
  className?: string;
}) {
  const [playing, setPlaying] = useState(autoStart);
  const openReel = useOpenReel();
  const { video, title, poster, orientation } = project;
  const wide = playing && Boolean(video) && orientation === "landscape";
  const { mediaRef, askToRotate } = useLandscapePlayback(wide);

  return (
    <div
      className={cn(
        "relative overflow-hidden bg-black",
        orientation === "vertical" ? "aspect-[9/16]" : "aspect-video",
        className,
        wide &&
          "phone-landscape:fixed phone-landscape:inset-0 phone-landscape:z-60 phone-landscape:m-0 phone-landscape:aspect-auto phone-landscape:size-full phone-landscape:max-w-none phone-landscape:rounded-none",
      )}
    >
      {playing && video?.kind === "file" ? (
        <video
          ref={(node) => {
            mediaRef.current = node;
          }}
          src={video.src}
          poster={poster ?? undefined}
          aria-label={title}
          controls
          autoPlay
          playsInline
          className="absolute inset-0 size-full bg-black object-contain"
        />
      ) : playing && video ? (
        <iframe
          ref={(node) => {
            mediaRef.current = node;
          }}
          src={video.src}
          title={title}
          allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
          allowFullScreen
          className="absolute inset-0 size-full"
        />
      ) : (
        <>
          <Frame src={poster} alt="" label={video ? undefined : "Video to be added"} sizes={sizes} preload={preload} />
          {video && (
            <button
              type="button"
              onClick={() => openReel(project.slug) || setPlaying(true)}
              aria-label={`Play ${title}`}
              className="group/play absolute inset-0 flex cursor-pointer items-end p-4 sm:p-5 focus-visible:-outline-offset-4"
            >
              <PlayBadge />
            </button>
          )}
        </>
      )}
      {wide && askToRotate && (
        <p
          role="status"
          className="pointer-events-none absolute inset-x-0 top-3 mx-auto flex w-max max-w-[calc(100%-1.5rem)] items-center gap-2 rounded-full bg-midnight/85 px-3 py-1.5 text-sm text-white landscape:hidden"
        >
          <RotateCwIcon aria-hidden className="size-4 shrink-0 text-gold" />
          Turn your phone sideways
        </p>
      )}
      {/* The dialog has its own close button. */}
      {wide && !autoStart && (
        <button
          type="button"
          onClick={() => setPlaying(false)}
          aria-label="Close video"
          className="absolute top-3 right-3 hidden size-11 place-items-center rounded-full bg-midnight/70 text-white phone-landscape:grid"
        >
          <XIcon className="size-5" />
        </button>
      )}
    </div>
  );
}
