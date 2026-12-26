"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";
import { motion, MotionConfig } from "motion/react";
import type { ProjectCard } from "@/lib/content";
import { cn } from "@/lib/utils";
import { seconds } from "@/lib/video";
import { Frame } from "./frame";
import { Player } from "./player";

/** Featured work as an editing timeline: pick a clip, the playhead moves to it. */
export function Timeline({ projects }: { projects: ProjectCard[] }) {
  const [slug, setSlug] = useState(projects[0].slug);
  const active = projects.find((p) => p.slug === slug) ?? projects[0];

  return (
    <MotionConfig reducedMotion="user" transition={{ type: "spring", stiffness: 380, damping: 38 }}>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_21rem] lg:gap-10">
        <div
          className={cn(
            "flex justify-center overflow-hidden rounded-lg bg-black sm:aspect-video",
            active.orientation === "vertical" ? "aspect-[4/5]" : "aspect-video",
          )}
        >
          <Player
            key={active.slug}
            project={active}
            sizes="(min-width: 1024px) 800px, 100vw"
            className={active.orientation === "vertical" ? "h-full" : "my-auto w-full"}
          />
        </div>

        <div className="flex flex-col lg:justify-end" aria-live="polite">
          <p className="text-muted-foreground">{active.categoryName}</p>
          <h3 className="mt-1 text-2xl font-semibold tracking-tight">{active.title}</h3>
          <p className="mt-3 text-muted-foreground lg:min-h-24">{active.summary}</p>
          <Link
            href={`/work/${active.slug}`}
            className="mt-4 inline-flex min-h-11 items-center gap-2 self-start font-medium text-gold underline-offset-4 hover:underline"
          >
            About this project <ArrowRightIcon className="size-4" aria-hidden />
          </Link>
        </div>
      </div>

      <div className="-mx-5 mt-8 overflow-x-auto px-5 pb-2 sm:mx-0 sm:px-0">
        <div className="min-w-max sm:min-w-0">
          <div aria-hidden className="ruler h-3" />
          <div className="flex gap-1 pt-3" role="group" aria-label="Choose a featured project">
            {projects.map((project) => {
              const selected = project.slug === active.slug;
              return (
                <button
                  key={project.slug}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setSlug(project.slug)}
                  // Clip width follows video length, softened so short clips stay readable.
                  style={{ flexGrow: Math.sqrt(Math.min(seconds(project.duration) || 60, 240)) }}
                  className="relative w-40 cursor-pointer text-left sm:w-0 sm:min-w-28"
                >
                  {selected && (
                    <motion.span
                      layoutId="playhead"
                      aria-hidden
                      className="absolute -top-3 -bottom-1 left-0 z-10 w-0.5 bg-gold"
                    >
                      <span className="absolute -top-px left-1/2 h-2.5 w-3 -translate-x-1/2 bg-gold [clip-path:polygon(0_0,100%_0,100%_40%,50%_100%,0_40%)]" />
                    </motion.span>
                  )}
                  <span
                    className={cn(
                      "relative block h-14 overflow-hidden rounded-sm transition-opacity",
                      selected ? "opacity-100" : "opacity-55 hover:opacity-90",
                    )}
                  >
                    <Frame src={project.poster} alt="" sizes="320px" marks={false} />
                  </span>
                  <span className="mt-2 flex justify-between gap-3 pl-2 text-sm">
                    <span className={cn("truncate", !selected && "text-muted-foreground")}>
                      {project.title}
                    </span>
                    <span className="text-muted-foreground tabular-nums">{project.duration}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </MotionConfig>
  );
}
