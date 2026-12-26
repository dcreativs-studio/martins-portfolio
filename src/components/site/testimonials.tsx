"use client";

import { useState } from "react";
import Image from "next/image";
import { ArrowLeftIcon, ArrowRightIcon } from "lucide-react";
import { AnimatePresence, motion, MotionConfig } from "motion/react";
import { Button } from "@/components/ui/button";

export type Quote = { slug: string; name: string; role: string; quote: string; photo: string | null };

/** One quote at a time, moved by the reader rather than a timer. */
export function Testimonials({ quotes }: { quotes: Quote[] }) {
  const [index, setIndex] = useState(0);
  const step = (by: number) => setIndex((i) => (i + by + quotes.length) % quotes.length);
  const { slug, name, role, quote, photo } = quotes[index];

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-64 sm:min-h-56" aria-live="polite">
        <AnimatePresence mode="wait" initial={false}>
          <motion.figure
            key={slug}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <blockquote className="max-w-3xl text-2xl leading-snug font-medium tracking-tight sm:text-3xl">
              {quote}
            </blockquote>
            <figcaption className="mt-6 flex items-center gap-4">
              {photo && (
                <Image src={photo} alt="" width={48} height={48} className="size-12 rounded-full object-cover" />
              )}
              <span>
                <span className="block font-medium">{name}</span>
                <span className="block text-muted-foreground">{role}</span>
              </span>
            </figcaption>
          </motion.figure>
        </AnimatePresence>
      </div>
      {quotes.length > 1 && (
        <div className="mt-8 flex items-center gap-3">
          <Button variant="outline" size="icon" onClick={() => step(-1)} aria-label="Previous testimonial">
            <ArrowLeftIcon />
          </Button>
          <Button variant="outline" size="icon" onClick={() => step(1)} aria-label="Next testimonial">
            <ArrowRightIcon />
          </Button>
          <span className="ml-2 text-muted-foreground tabular-nums">
            {index + 1} of {quotes.length}
          </span>
        </div>
      )}
    </MotionConfig>
  );
}
