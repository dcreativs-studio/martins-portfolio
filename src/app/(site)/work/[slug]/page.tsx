import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeftIcon, ArrowRightIcon } from "lucide-react";
import { CallToAction } from "@/components/site/call-to-action";
import { JsonLd } from "@/components/site/json-ld";
import { Player } from "@/components/site/player";
import { getProjects, paragraphs, toCard } from "@/lib/content";
import { siteUrl } from "@/lib/site";
import { cn } from "@/lib/utils";
import { seconds } from "@/lib/video";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export async function generateStaticParams() {
  return (await getProjects()).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = (await getProjects()).find((p) => p.slug === slug);
  if (!project) return {};
  return {
    title: project.title,
    description: project.summary,
    alternates: { canonical: `/work/${slug}` },
  };
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const projects = await getProjects();
  const index = projects.findIndex((p) => p.slug === slug);
  if (index < 0) notFound();
  const project = projects[index];
  const next = projects[(index + 1) % projects.length];
  const length = seconds(project.duration);
  const vertical = project.orientation === "vertical";

  const facts = [
    ["Client", project.client],
    ["Category", project.categoryName],
    ["Year", project.year],
    ["My role", project.role.join(", ")],
    ["Tools", project.tools.join(", ")],
  ].filter(([, value]) => value);
  const proof = project.proof.filter((p) => p.image);

  return (
    <>
      {project.video && project.poster && project.date && (
        <JsonLd
          data={{
            "@type": "VideoObject",
            name: project.title,
            description: project.summary,
            thumbnailUrl: new URL(project.poster, siteUrl).href,
            uploadDate: `${project.date}T00:00:00Z`,
            ...(length ? { duration: `PT${length}S` } : {}),
            ...(project.video.kind === "file"
              ? { contentUrl: new URL(project.video.src, siteUrl).href }
              : { embedUrl: project.video.src }),
            creator: { "@id": `${siteUrl}/#person` },
          }}
        />
      )}
      <article className="wrap pt-8 pb-16 sm:pt-12 sm:pb-24">
        <Link
          href="/work"
          className="inline-flex min-h-11 items-center gap-2 text-muted-foreground hover:text-foreground"
        >
          <ArrowLeftIcon className="size-4" aria-hidden /> All work
        </Link>

        <div className={cn("mt-4", vertical && "grid gap-10 md:grid-cols-[22rem_1fr] md:grid-rows-[auto_1fr] md:gap-x-16 md:gap-y-0")}>
          <div className={cn(vertical && "md:col-start-2")}>
            <h1 className="display text-5xl sm:text-6xl">{project.title}</h1>
            <p className="mt-5 max-w-2xl text-lg text-muted-foreground sm:text-xl">{project.summary}</p>
          </div>
          <Player
            project={toCard(project)}
            sizes={vertical ? "(min-width: 768px) 352px, 100vw" : "(min-width: 1152px) 1088px, 100vw"}
            preload
            className={cn("rounded-lg", vertical ? "mx-auto w-full max-w-88 md:col-start-1 md:row-span-2 md:row-start-1" : "mt-10")}
          />
          <Details facts={facts} description={project.description} wide={!vertical} />
        </div>

        {(project.outcomes.length > 0 || proof.length > 0) && (
          <section className="mt-16">
            <h2 className="text-2xl font-semibold tracking-tight">Outcome</h2>
            {project.outcomes.length > 0 && (
              <dl className="mt-6 grid gap-6 sm:grid-cols-3">
                {project.outcomes.map(({ value, label }) => (
                  <div key={label + value} className="flex flex-col-reverse justify-end border-t-2 border-gold pt-4">
                    <dt className="text-muted-foreground">{label}</dt>
                    <dd className="display text-4xl">{value}</dd>
                  </div>
                ))}
              </dl>
            )}
            {proof.length > 0 && (
              <ul className="mt-8 grid gap-6 sm:grid-cols-2">
                {proof.map(({ image, alt }) => (
                  <li key={image}>
                    <Image
                      src={image!}
                      alt={alt || "Performance screenshot"}
                      width={1000}
                      height={700}
                      sizes="(min-width: 640px) 540px, 100vw"
                      className="h-auto w-full rounded-lg border"
                    />
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}

        {next.slug !== project.slug && (
          <Link href={`/work/${next.slug}`} className="group mt-16 flex items-center justify-between gap-6 border-t pt-8">
            <span>
              <span className="block text-muted-foreground">Next project</span>
              <span className="mt-1 block text-2xl font-semibold tracking-tight decoration-gold decoration-2 underline-offset-4 group-hover:underline">
                {next.title}
              </span>
            </span>
            <ArrowRightIcon aria-hidden className="size-6 transition-transform group-hover:translate-x-1" />
          </Link>
        )}
      </article>
      <CallToAction />
    </>
  );
}

function Details({ facts, description, wide }: { facts: string[][]; description: string; wide?: boolean }) {
  return (
    <div className={cn("grid gap-10 md:mt-10", wide && "mt-10 md:grid-cols-[1.6fr_1fr] md:gap-16")}>
      <div className="max-w-2xl space-y-4 text-lg">
        {paragraphs(description).map((p) => (
          <p key={p}>{p}</p>
        ))}
      </div>
      <dl className="self-start border-t">
        {facts.map(([label, value]) => (
          <div key={label} className="grid grid-cols-[6rem_1fr] gap-4 border-b py-3">
            <dt className="text-muted-foreground">{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
