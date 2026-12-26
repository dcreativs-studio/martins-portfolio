import type { Metadata } from "next";
import { CallToAction } from "@/components/site/call-to-action";
import { PageHeader } from "@/components/site/page-header";
import { WorkGrid } from "@/components/site/work-grid";
import { getCategories, getProjects, toCard } from "@/lib/content";

export const metadata: Metadata = {
  title: "Work",
  description: "Selected video editing projects: event coverage, short-form, promotional and to-camera videos.",
  alternates: { canonical: "/work" },
};

export default async function Work() {
  const [projects, categories] = await Promise.all([getProjects(), getCategories()]);
  return (
    <>
      <PageHeader title="Selected work">
        Press play to watch, or open a project for the brief, my role and the result.
      </PageHeader>
      <section className="wrap pb-20 sm:pb-28">
        {projects.length > 0 ? (
          <WorkGrid projects={projects.map(toCard)} categories={categories} />
        ) : (
          <p className="text-lg">Projects are being added. Get in touch and I&apos;ll send samples directly.</p>
        )}
      </section>
      <CallToAction />
    </>
  );
}
