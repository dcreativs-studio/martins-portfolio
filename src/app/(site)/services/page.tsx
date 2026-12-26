import type { Metadata } from "next";
import Link from "next/link";
import { CheckIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CallToAction } from "@/components/site/call-to-action";
import { PageHeader } from "@/components/site/page-header";
import { getServices } from "@/lib/content";

export const metadata: Metadata = {
  title: "Services",
  description:
    "Video editing, short-form content, promotional videos, content repurposing, and digital marketing and content strategy.",
  alternates: { canonical: "/services" },
};

export default async function Services() {
  const services = await getServices();
  return (
    <>
      <PageHeader title="Services">
        Hire me for a single edit, a monthly batch, or the plan behind all of it.
      </PageHeader>
      <div className="wrap pb-10 sm:pb-16">
        {services.map(({ slug, title, summary, description, includes }) => (
          <section
            key={slug}
            id={slug}
            className="grid gap-8 border-t py-12 sm:py-16 md:grid-cols-[1.3fr_1fr] md:gap-16"
          >
            <div>
              <h2 className="display text-3xl sm:text-4xl">{title}</h2>
              <p className="mt-4 text-xl">{summary}</p>
              <p className="mt-3 max-w-xl text-muted-foreground">{description}</p>
              <Button asChild variant="outline" className="mt-7 max-w-full">
                <Link href={`/contact?service=${slug}`}>
                  Ask about this<span className="sr-only">: {title}</span>
                </Link>
              </Button>
            </div>
            {includes.length > 0 && (
              <div>
                <h3 className="font-semibold">What&apos;s included</h3>
                <ul className="mt-4 space-y-3">
                  {includes.map((item) => (
                    <li key={item} className="flex gap-3">
                      <CheckIcon aria-hidden className="mt-1 size-4 shrink-0 text-gold" strokeWidth={3} />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        ))}
      </div>
      <CallToAction />
    </>
  );
}
