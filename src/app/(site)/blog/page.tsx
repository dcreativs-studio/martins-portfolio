import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/site/page-header";
import { getPosts } from "@/lib/content";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Blog",
  description: "Notes on video editing, content strategy and digital marketing.",
  alternates: { canonical: "/blog" },
};

export default async function Blog() {
  const posts = await getPosts();
  if (!posts.length) notFound();
  return (
    <>
      <PageHeader title="Blog">Notes on video editing, content strategy and digital marketing.</PageHeader>
      <ul className="wrap pb-20 sm:pb-28">
        {posts.map(({ slug, title, date, excerpt }) => (
          <li key={slug} className="border-t last:border-b">
            <Link href={`/blog/${slug}`} className="group grid gap-2 py-8 md:grid-cols-[12rem_1fr]">
              <time dateTime={date} className="text-muted-foreground">
                {formatDate(date)}
              </time>
              <span>
                <h2 className="text-2xl font-semibold tracking-tight decoration-gold decoration-2 underline-offset-4 group-hover:underline">
                  {title}
                </h2>
                <span className="mt-2 block max-w-2xl text-muted-foreground">{excerpt}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
