import type { Metadata } from "next";
import { CallToAction } from "@/components/site/call-to-action";
import { Frame } from "@/components/site/frame";
import { PageHeader } from "@/components/site/page-header";
import { getAbout, getSettings, paragraphs } from "@/lib/content";
import { cn } from "@/lib/utils";

export async function generateMetadata(): Promise<Metadata> {
  const { name, role } = await getSettings();
  return {
    title: "About",
    description: `About ${name}, ${role}: experience, skills, approach and tools.`,
    alternates: { canonical: "/about" },
  };
}

export default async function About() {
  const [settings, about] = await Promise.all([getSettings(), getAbout()]);
  const showPortrait = Boolean(settings.portrait || settings.previewMode);
  return (
    <>
      <PageHeader title={about.headline} />
      <section
        className={cn("wrap grid gap-10 pb-16 sm:pb-24 md:gap-16", showPortrait && "md:grid-cols-[1fr_1.35fr]")}
      >
        {showPortrait && (
        <div className="relative aspect-[4/5] overflow-hidden rounded-lg">
          <Frame
            src={settings.portrait}
            alt={`Portrait of ${settings.name}`}
            label={settings.previewMode ? "Professional photograph to be added" : undefined}
            sizes="(min-width: 768px) 460px, 100vw"
            preload
          />
        </div>
        )}
        <div className="max-w-3xl space-y-5 text-lg sm:text-xl">
          {paragraphs(about.biography).map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
      </section>

      <section className="bg-muted">
        <div className="wrap py-16 sm:py-24">
          <h2 className="display text-4xl sm:text-5xl">Experience and skills</h2>
          <dl className="mt-10 grid gap-x-12 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
            {about.skills.map(({ title, description }) => (
              <div key={title}>
                <dt className="text-xl font-semibold tracking-tight">{title}</dt>
                <dd className="mt-2 text-muted-foreground">{description}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="wrap py-16 sm:py-24">
        <h2 className="display text-4xl sm:text-5xl">How a project runs</h2>
        <ol className="mt-10 grid gap-8 md:grid-cols-4 md:gap-6">
          {about.approach.map(({ title, description }, i) => (
            <li key={title} className="border-t-2 border-gold pt-5">
              <h3 className="text-xl font-semibold tracking-tight">
                {i + 1}. {title}
              </h3>
              <p className="mt-2 text-muted-foreground">{description}</p>
            </li>
          ))}
        </ol>
      </section>

      {about.tools.length > 0 && (
        <section className="wrap pb-16 sm:pb-24">
          <h2 className="display text-4xl sm:text-5xl">Software and tools</h2>
          <ul className="mt-8 grid gap-x-12 border-t sm:grid-cols-2">
            {about.tools.map(({ name, use }) => (
              <li key={name} className="flex justify-between gap-4 border-b py-4">
                <span className="font-medium">{name}</span>
                <span className="text-muted-foreground">{use}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
      <CallToAction />
    </>
  );
}
