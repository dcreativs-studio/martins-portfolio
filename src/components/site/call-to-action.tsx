import Link from "next/link";
import { Button } from "@/components/ui/button";
import { getSettings } from "@/lib/content";

export async function CallToAction() {
  const { whatsappUrl } = await getSettings();
  return (
    <section className="dark bg-background text-foreground">
      <div className="wrap flex flex-col gap-8 py-20 sm:py-24 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h2 className="display max-w-2xl text-4xl sm:text-5xl">Have footage, or just an idea?</h2>
          <p className="mt-4 max-w-xl text-lg text-muted-foreground">
            Tell me what you are making and what it needs to achieve. I&apos;ll reply with how I&apos;d approach it.
          </p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button asChild size="lg">
            <Link href="/contact">Let&apos;s Work Together</Link>
          </Button>
          {whatsappUrl && (
            <Button asChild size="lg" variant="outline">
              <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
                Message on WhatsApp
              </a>
            </Button>
          )}
        </div>
      </div>
    </section>
  );
}
