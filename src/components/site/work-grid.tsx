"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, MotionConfig } from "motion/react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import type { ProjectCard } from "@/lib/content";
import { cn } from "@/lib/utils";
import { Frame } from "./frame";
import { PlayBadge, Player } from "./player";
import { useOpenReel } from "./reels";

export function WorkGrid({
  projects,
  categories,
}: {
  projects: ProjectCard[];
  categories: { slug: string; name: string }[];
}) {
  const [filter, setFilter] = useState("all");
  const [open, setOpen] = useState<ProjectCard | null>(null);
  const openReel = useOpenReel();
  const shown = projects.filter((p) => filter === "all" || p.category === filter);
  const filters = [
    { slug: "all", name: "All work" },
    ...categories.filter((c) => projects.some((p) => p.category === c.slug)),
  ];

  return (
    <MotionConfig reducedMotion="user" transition={{ duration: 0.25, ease: "easeOut" }}>
      <div
        role="group"
        aria-label="Filter by category"
        className="-mx-5 flex gap-6 overflow-x-auto border-b px-5 sm:mx-0 sm:px-0"
      >
        {filters.map(({ slug, name }) => (
          <button
            key={slug}
            type="button"
            aria-pressed={filter === slug}
            onClick={() => setFilter(slug)}
            className={cn(
              "relative min-h-12 shrink-0 cursor-pointer whitespace-nowrap focus-visible:-outline-offset-2",
              filter === slug ? "font-medium" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {name}
            {filter === slug && (
              <motion.span layoutId="filter" className="absolute inset-x-0 bottom-0 h-0.5 bg-gold" />
            )}
          </button>
        ))}
      </div>

      <ul className="mt-10 grid gap-x-8 gap-y-12 md:grid-cols-2">
        <AnimatePresence mode="popLayout" initial={false}>
          {shown.map((project) => {
            const vertical = project.orientation === "vertical";
            const still = (
              <span className={cn("relative h-full overflow-hidden", vertical ? "aspect-[9/16]" : "w-full")}>
                <Frame
                  src={project.poster}
                  alt=""
                  label={project.video ? undefined : "Video to be added"}
                  sizes="(min-width: 768px) 540px, 100vw"
                />
              </span>
            );
            const frame =
              "group/play relative flex aspect-[16/11] w-full justify-center overflow-hidden rounded-lg bg-midnight";
            return (
              <motion.li
                key={project.slug}
                layout="position"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                {project.video ? (
                  <button
                    type="button"
                    onClick={() => openReel(project.slug) || setOpen(project)}
                    aria-label={`Play ${project.title}`}
                    className={cn(frame, "cursor-pointer")}
                  >
                    {still}
                    <PlayBadge className="absolute bottom-4 left-4 size-14" />
                  </button>
                ) : (
                  <Link href={`/work/${project.slug}`} tabIndex={-1} aria-hidden className={frame}>
                    {still}
                  </Link>
                )}
                <div className="mt-4 flex items-baseline justify-between gap-4">
                  <h2 className="text-xl font-semibold tracking-tight">
                    <Link
                      href={`/work/${project.slug}`}
                      className="decoration-gold decoration-2 underline-offset-4 hover:underline"
                    >
                      {project.title}
                    </Link>
                  </h2>
                  <span className="shrink-0 text-sm text-muted-foreground tabular-nums">
                    {project.duration}
                  </span>
                </div>
                <p className="mt-1.5 text-muted-foreground">{project.summary}</p>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ul>

      <Dialog open={open !== null} onOpenChange={(next) => !next && setOpen(null)}>
        {open && (
          <DialogContent
            className={cn(
              "dark gap-3 p-3 [&_[data-slot=dialog-close]]:z-70",
              open.orientation === "vertical"
                ? "max-w-[min(calc(100%-2rem),calc((100dvh-8rem)*9/16))] sm:max-w-[min(26rem,calc((100dvh-8rem)*9/16))]"
                : "sm:max-w-[min(64rem,calc(100%-3rem),calc((100dvh-8rem)*16/9))] phone-landscape:h-dvh phone-landscape:max-w-none phone-landscape:rounded-none phone-landscape:p-0",
            )}
          >
            <DialogTitle className="flex min-h-10 items-center pr-12 pl-1">{open.title}</DialogTitle>
            <DialogDescription className="sr-only">Video player</DialogDescription>
            <Player project={open} autoStart sizes="100vw" className="rounded-md" />
          </DialogContent>
        )}
      </Dialog>
    </MotionConfig>
  );
}
