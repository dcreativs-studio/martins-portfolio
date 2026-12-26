"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MenuIcon, XIcon } from "lucide-react";
import { AnimatePresence, motion, MotionConfig } from "motion/react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Wordmark } from "./logo";

type NavLink = { href: string; label: string };

export function Header({ brand, nav }: { brand: string; nav: NavLink[] }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      toggleRef.current?.focus();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const current = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="sticky top-0 z-40 border-b bg-background">
      <div className="wrap flex h-16 items-center justify-between gap-6 lg:h-[4.5rem]">
        <Link href="/" aria-label={`${brand} home`} className="flex min-h-11 items-center">
          <Wordmark className="h-5 w-auto lg:h-[1.375rem]" />
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-8 lg:flex">
          {nav.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              aria-current={current(href) ? "page" : undefined}
              className={cn(
                "relative py-2",
                current(href) ? "text-foreground" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {label}
              {current(href) && (
                <motion.span layoutId="nav" className="absolute inset-x-0 bottom-0.5 h-0.5 bg-gold" />
              )}
            </Link>
          ))}
          <Button asChild>
            <Link href="/contact">Let&apos;s Work Together</Link>
          </Button>
        </nav>

        <Button
          ref={toggleRef}
          variant="ghost"
          size="icon"
          className="-mr-2.5 lg:hidden"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen(!open)}
        >
          {open ? <XIcon className="size-6" /> : <MenuIcon className="size-6" />}
        </Button>
      </div>

      <MotionConfig reducedMotion="user">
        <AnimatePresence>
          {open && (
            <motion.div
              key="backdrop"
              aria-hidden
              onClick={() => setOpen(false)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="absolute inset-x-0 top-full h-dvh bg-midnight/25 lg:hidden"
            />
          )}
          {open && (
            // Clips the panel so it slides out from under the header.
            <motion.div
              key="menu"
              id="mobile-menu"
              exit={{ pointerEvents: "none" }}
              className="absolute inset-x-0 top-full overflow-hidden rounded-b-xl lg:hidden"
            >
              <motion.nav
                aria-label="Mobile"
                initial={{ y: "-100%" }}
                animate={{ y: 0 }}
                exit={{ y: "-100%" }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                className="grid grid-cols-2 gap-x-4 gap-y-2 bg-white/65 px-5 pt-3 pb-6 backdrop-blur-2xl backdrop-saturate-150 sm:px-8"
              >
                {nav.map(({ href, label }) => (
                  <Link
                    key={href}
                    href={href}
                    onClick={() => setOpen(false)}
                    aria-current={current(href) ? "page" : undefined}
                    className="flex min-h-14 items-center border-b border-midnight/15 text-xl font-semibold tracking-tight decoration-gold decoration-2 underline-offset-8 aria-[current]:underline"
                  >
                    {label}
                  </Link>
                ))}
                {/* Fills the last cell, or a full row when the links already pair up. */}
                <Button asChild className={cn("h-12 self-center px-2", nav.length % 2 === 0 && "col-span-2 mt-3")}>
                  <Link href="/contact" onClick={() => setOpen(false)}>
                    Let&apos;s Work Together
                  </Link>
                </Button>
              </motion.nav>
            </motion.div>
          )}
        </AnimatePresence>
      </MotionConfig>
    </header>
  );
}
