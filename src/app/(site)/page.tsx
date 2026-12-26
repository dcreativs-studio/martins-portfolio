import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CallToAction } from "@/components/site/call-to-action";
import { Frame } from "@/components/site/frame";
import { Logos } from "@/components/site/logos";
import { Testimonials } from "@/components/site/testimonials";
import { Timeline } from "@/components/site/timeline";
import {
  getAbout,
  getClients,
  getProjects,
  getServices,
  getSettings,
  getTestimonials,
  paragraphs,
  toCard,
} from "@/lib/content";
import { cn } from "@/lib/utils";

export const metadata = { alternates: { canonical: "/" } };

export default async function Home() {
  const [settings, about, projects, services, testimonials, clients] = await Promise.all([
    getSettings(),
    getAbout(),
    getProjects(),
    getServices(),
    getTestimonials(),
    getClients(),
  ]);
  const featured = projects.filter((p) => p.featured).slice(0, 5);
  const showPortrait = Boolean(settings.portrait || settings.previewMode);
  const quotes = testimonials.filter((t) => t.quote);

  return (
    <>
      <section
        className={cn(
          "wrap grid items-end gap-12 pt-12 pb-16 sm:pt-16 lg:gap-20 lg:pt-20 lg:pb-24",
          showPortrait && "md:grid-cols-[1.35fr_1fr]",
        )}
      >
        <div>
          <h1 className={cn("display text-[clamp(2.75rem,12vw,3.75rem)] lg:text-[5.25rem]", !showPortrait && "sm:text-7xl lg:text-8xl")}>
            {settings.name}
            <span className="mt-3 block text-[0.52em] leading-[1.1] tracking-[-0.01em] text-muted-foreground">{settings.role}</span>
          </h1>
          <p className="mt-7 max-w-xl text-lg sm:text-xl">{settings.intro}</p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Button asChild size="lg">
              <Link href="/work">View My Work</Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/contact">Let&apos;s Work Together</Link>
            </Button>
          </div>
        </div>
        {showPortrait && (
        <div className="relative aspect-[4/5] w-full overflow-hidden rounded-lg">
          <Frame
            src={settings.portrait}
            alt={`${settings.name}, ${settings.role}`}
            label={settings.previewMode ? "Professional photograph to be added" : undefined}
            sizes="(min-width: 1152px) 420px, (min-width: 768px) 40vw, 100vw"
            preload
          />
        </div>
        )}
      </section>

      {featured.length > 0 && (
        <section className="dark bg-background text-foreground">
          <div className="wrap py-16 sm:pb-24">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <h2 className="display text-4xl sm:text-5xl">Featured work</h2>
              <Link
                href="/work"
                className="inline-flex min-h-11 items-center gap-2 font-medium text-gold underline-offset-4 hover:underline"
              >
                See all projects <ArrowRightIcon className="size-4" aria-hidden />
              </Link>
            </div>
            <Timeline projects={featured.map(toCard)} />
          </div>
        </section>
      )}

      <section className="wrap py-16 sm:py-24">
        <h2 className="display max-w-2xl text-4xl sm:text-5xl">What I can do for you</h2>
        <ul className="mt-10 border-t">
          {services.map(({ slug, title, summary }) => (
            <li key={slug} className="border-b">
              <Link
                href={`/services#${slug}`}
                className="group grid gap-1 py-6 md:grid-cols-[1fr_1.1fr_auto] md:items-center md:gap-8"
              >
                <h3 className="text-xl font-semibold tracking-tight decoration-gold decoration-2 underline-offset-4 group-hover:underline sm:text-2xl">
                  {title}
                </h3>
                <p className="text-muted-foreground">{summary}</p>
                <ArrowRightIcon
                  aria-hidden
                  className="hidden size-5 text-muted-foreground transition-transform group-hover:translate-x-1 md:block"
                />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="bg-muted">
        <div className="wrap grid gap-6 py-16 sm:py-24 md:grid-cols-2 md:gap-16">
          <h2 className="display text-4xl sm:text-5xl">{about.headline}</h2>
          <div>
            <p className="text-lg">{paragraphs(about.biography)[1] ?? paragraphs(about.biography)[0]}</p>
            <Link
              href="/about"
              className="mt-5 inline-flex min-h-11 items-center gap-2 font-medium underline decoration-gold decoration-2 underline-offset-4"
            >
              How I work <ArrowRightIcon className="size-4" aria-hidden />
            </Link>
          </div>
        </div>
      </section>

      {(quotes.length > 0 || clients.length > 0) && (
        <section className="wrap py-16 sm:py-24">
          <h2 className="display text-4xl sm:text-5xl">What clients say</h2>
          {quotes.length > 0 && (
            <div className="mt-10">
              <Testimonials
                quotes={quotes.map(({ slug, name, role, quote, photo }) => ({ slug, name, role, quote, photo }))}
              />
            </div>
          )}
          <div className="mt-14">
            <Logos />
          </div>
        </section>
      )}

      <CallToAction />
    </>
  );
}
