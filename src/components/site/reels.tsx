"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { LoaderCircleIcon, PlayIcon, Volume2Icon, VolumeXIcon, XIcon } from "lucide-react";
import { Dialog as DialogPrimitive } from "radix-ui";
import { Button } from "@/components/ui/button";
import type { ProjectCard } from "@/lib/content";
import { Frame } from "./frame";

type OpenReel = (slug: string) => boolean;

const ReelsContext = createContext<OpenReel>(() => false);

/** Opens a portrait video full screen on phones. Returns false when it should play in place instead. */
export const useOpenReel = () => useContext(ReelsContext);

export function ReelsProvider({ projects, children }: { projects: ProjectCard[]; children: React.ReactNode }) {
  const [start, setStart] = useState<number | null>(null);

  const open = useCallback<OpenReel>(
    (slug) => {
      const index = projects.findIndex((p) => p.slug === slug);
      if (index < 0 || !window.matchMedia("(max-width: 767px)").matches) return false;
      // A history entry, so the phone's back button closes the viewer and stays on the page.
      window.history.pushState(null, "");
      setStart(index);
      return true;
    },
    [projects],
  );

  useEffect(() => {
    if (start === null) return;
    const onBack = () => setStart(null);
    window.addEventListener("popstate", onBack);
    return () => window.removeEventListener("popstate", onBack);
  }, [start]);

  return (
    <ReelsContext value={open}>
      {children}
      <DialogPrimitive.Root open={start !== null} onOpenChange={(next) => !next && window.history.back()}>
        <DialogPrimitive.Portal>
          <DialogPrimitive.Content className="dark fixed inset-0 z-50 h-dvh bg-black text-white outline-none data-open:animate-in data-open:fade-in-0 data-open:slide-in-from-bottom-8 motion-reduce:animate-none!">
            {start !== null && (
              <Viewer projects={projects} start={start} onLeave={() => setStart(null)} />
            )}
          </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>
    </ReelsContext>
  );
}

function Viewer({ projects, start, onLeave }: { projects: ProjectCard[]; start: number; onLeave: () => void }) {
  const scrollerRef = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState(start);
  const [muted, setMuted] = useState(false);
  const [swiped, setSwiped] = useState(false);

  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    scroller.scrollTop = start * scroller.clientHeight;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const index = Number((entry.target as HTMLElement).dataset.index);
          setActive(index);
          if (index !== start) setSwiped(true);
        }
      },
      { root: scroller, threshold: 0.6 },
    );
    for (const slide of scroller.children) observer.observe(slide);
    return () => observer.disconnect();
  }, [start]);

  const soundBlocked = useCallback(() => setMuted(true), []);

  return (
    <>
      <ul
        ref={scrollerRef}
        className="h-full snap-y snap-mandatory overflow-y-auto overscroll-contain [scrollbar-width:none]"
      >
        {projects.map((project, index) => (
          <li
            key={project.slug}
            data-index={index}
            aria-hidden={index !== active}
            className="relative h-full snap-start snap-always overflow-hidden"
          >
            <Reel
              project={project}
              active={index === active}
              near={Math.abs(index - active) <= 1}
              muted={muted}
              onSoundBlocked={soundBlocked}
              onLeave={onLeave}
            />
          </li>
        ))}
      </ul>

      {/* Stays put while the videos move underneath. */}
      <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start gap-2 bg-linear-to-b from-black/75 to-transparent px-5 pt-4 pb-14">
        <div className="min-w-0 flex-1 pt-1">
          <DialogPrimitive.Title className="line-clamp-2 text-lg leading-tight font-semibold tracking-tight">
            {projects[active].title}
          </DialogPrimitive.Title>
          <DialogPrimitive.Description className="mt-0.5 text-sm text-white/80 tabular-nums">
            {active + 1} of {projects.length}
            {!swiped && active < projects.length - 1 && ". Swipe up for the next."}
          </DialogPrimitive.Description>
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="pointer-events-auto bg-midnight/50 hover:bg-midnight/80"
          onClick={() => setMuted(!muted)}
          aria-label={muted ? "Turn sound on" : "Turn sound off"}
        >
          {muted ? <VolumeXIcon className="size-5" /> : <Volume2Icon className="size-5" />}
        </Button>
        <DialogPrimitive.Close asChild>
          <Button
            variant="ghost"
            size="icon"
            className="pointer-events-auto bg-midnight/50 hover:bg-midnight/80"
            aria-label="Close"
          >
            <XIcon className="size-5" />
          </Button>
        </DialogPrimitive.Close>
      </div>
    </>
  );
}

function Reel({
  project,
  active,
  near,
  muted,
  onSoundBlocked,
  onLeave,
}: {
  project: ProjectCard;
  active: boolean;
  near: boolean;
  muted: boolean;
  onSoundBlocked: () => void;
  onLeave: () => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);
  const [paused, setPaused] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (videoRef.current) videoRef.current.muted = muted;
  }, [muted, near]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !active) return;
    video.play().catch((error: DOMException) => {
      // Some phones only allow sound straight after a tap. Carry on silently.
      if (error.name !== "NotAllowedError") return;
      video.muted = true;
      onSoundBlocked();
      video.play().catch(() => setPaused(true));
    });
    return () => {
      video.pause();
      video.currentTime = 0;
    };
  }, [active, onSoundBlocked]);

  const toggle = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) void video.play().catch(() => {});
    else video.pause();
  };

  return (
    <>
      <Frame src={project.poster} alt="" sizes="100vw" />
      {near && project.video && (
        <video
          ref={videoRef}
          src={project.video.src}
          loop
          playsInline
          preload={active ? "auto" : "metadata"}
          aria-label={project.title}
          onPlay={() => setPaused(false)}
          onPause={() => setPaused(true)}
          onWaiting={() => setLoading(true)}
          onPlaying={() => setLoading(false)}
          onTimeUpdate={({ currentTarget: { currentTime, duration } }) => {
            if (barRef.current && duration) barRef.current.style.scale = `${currentTime / duration} 1`;
          }}
          className="absolute inset-0 size-full object-cover phone-landscape:object-contain"
        />
      )}
      <button
        type="button"
        onClick={toggle}
        tabIndex={active ? 0 : -1}
        aria-label={paused ? "Play" : "Pause"}
        className="absolute inset-0 grid place-items-center focus-visible:-outline-offset-4"
      >
        {active && paused ? (
          <span className="grid size-16 place-items-center rounded-full bg-gold text-midnight">
            <PlayIcon className="ml-0.5 size-6 fill-current" />
          </span>
        ) : (
          active && loading && <LoaderCircleIcon className="size-9 animate-spin text-white/90" />
        )}
      </button>

      {/* Kept low so it clears captions that are part of the video. */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-linear-to-t from-black/85 via-black/50 to-transparent px-5 pt-14 pb-4">
        <p className="max-w-sm text-sm leading-snug">{project.summary}</p>
        <Button asChild size="lg" className="pointer-events-auto mt-3 w-full" tabIndex={active ? 0 : -1}>
          {/* Replaces the viewer's history entry, so Back returns to the page. */}
          <Link href="/contact" replace onClick={onLeave}>
            Let&apos;s Work Together
          </Link>
        </Button>
      </div>
      <span aria-hidden className="absolute inset-x-0 bottom-0 h-1 bg-white/20">
        <span ref={barRef} className="block h-full origin-left scale-x-0 bg-gold" />
      </span>
    </>
  );
}
