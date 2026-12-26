import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { CallToAction } from "@/components/site/call-to-action";
import { Logos } from "@/components/site/logos";
import { PageHeader } from "@/components/site/page-header";
import { getClients, getTestimonials } from "@/lib/content";

export const metadata: Metadata = {
  title: "Testimonials",
  description: "Feedback from clients on video editing and content strategy projects.",
  alternates: { canonical: "/testimonials" },
};

export default async function TestimonialsPage() {
  const [testimonials, clients] = await Promise.all([getTestimonials(), getClients()]);
  if (!testimonials.length && !clients.length) notFound();
  const quotes = testimonials.filter((t) => t.quote);
  const screenshots = testimonials.filter((t) => t.screenshot);

  return (
    <>
      <PageHeader title="What clients say" />
      <div className="wrap space-y-16 pb-20 sm:pb-28">
        {quotes.length > 0 && (
          <ul className="grid gap-x-12 gap-y-12 md:grid-cols-2">
            {quotes.map(({ slug, name, role, quote, photo }) => (
              <li key={slug}>
                <figure className="border-t-2 border-gold pt-6">
                  <blockquote className="text-xl leading-snug font-medium">{quote}</blockquote>
                  <figcaption className="mt-5 flex items-center gap-4">
                    {photo && (
                      <Image src={photo} alt="" width={48} height={48} className="size-12 rounded-full object-cover" />
                    )}
                    <span>
                      <span className="block font-medium">{name}</span>
                      <span className="block text-muted-foreground">{role}</span>
                    </span>
                  </figcaption>
                </figure>
              </li>
            ))}
          </ul>
        )}
        {screenshots.length > 0 && (
          <section>
            <h2 className="display text-3xl sm:text-4xl">Messages</h2>
            <ul className="mt-8 columns-1 gap-6 sm:columns-2 lg:columns-3">
              {screenshots.map(({ slug, name, screenshot }) => (
                <li key={slug} className="mb-6 break-inside-avoid">
                  <Image
                    src={screenshot!}
                    alt={`Message from ${name}`}
                    width={800}
                    height={1000}
                    sizes="(min-width: 1024px) 350px, (min-width: 640px) 50vw, 100vw"
                    className="h-auto w-full rounded-lg border"
                  />
                </li>
              ))}
            </ul>
          </section>
        )}
        {clients.length > 0 && (
          <section>
            <h2 className="display mb-8 text-3xl sm:text-4xl">Who I&apos;ve worked with</h2>
            <Logos />
          </section>
        )}
      </div>
      <CallToAction />
    </>
  );
}
