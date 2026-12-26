import type { Metadata } from "next";
import { Suspense } from "react";
import { ContactForm } from "@/components/site/contact-form";
import { ContactLinks } from "@/components/site/contact-links";
import { PageHeader } from "@/components/site/page-header";
import { getServices, getSettings } from "@/lib/content";

export const metadata: Metadata = {
  title: "Contact",
  description: "Start a video editing or content strategy project by WhatsApp, email or the contact form.",
  alternates: { canonical: "/contact" },
};

export default async function Contact() {
  const [settings, services] = await Promise.all([getSettings(), getServices()]);
  const emailReady = Boolean(process.env.RESEND_API_KEY && settings.email);

  return (
    <>
      <PageHeader title="Let's work together">
        Share a few details about the project, or message me directly.
      </PageHeader>
      <div className="wrap grid gap-16 pb-20 sm:pb-28 md:grid-cols-[1.4fr_1fr]">
        <Suspense>
          <ContactForm
            emailReady={emailReady}
            email={settings.email}
            whatsappUrl={settings.whatsappUrl}
            services={services.map(({ slug, title }) => ({ slug, title }))}
          />
        </Suspense>
        <section>
          <h2 className="mb-5 text-xl font-semibold tracking-tight">Contact me directly</h2>
          <ContactLinks large />
        </section>
      </div>
    </>
  );
}
