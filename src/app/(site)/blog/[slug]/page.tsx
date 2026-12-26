import React from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import Markdoc from "@markdoc/markdoc";
import { ArrowLeftIcon } from "lucide-react";
import { getPosts } from "@/lib/content";
import { formatDate } from "@/lib/utils";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await getPosts()).map(({ slug }) => ({ slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = (await getPosts()).find((p) => p.slug === slug);
  if (!post) return {};
  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: `/blog/${slug}` },
    openGraph: { type: "article", publishedTime: post.date, ...(post.cover ? { images: [post.cover] } : {}) },
  };
}

export default async function Post({ params }: Props) {
  const { slug } = await params;
  const post = (await getPosts()).find((p) => p.slug === slug);
  if (!post) notFound();
  const { node } = await post.content();

  return (
    <article className="wrap pt-8 pb-20 sm:pt-12 sm:pb-28">
      <div className="mx-auto max-w-2xl">
        <Link
          href="/blog"
          className="inline-flex min-h-11 items-center gap-2 text-muted-foreground hover:text-foreground"
        >
          <ArrowLeftIcon className="size-4" aria-hidden /> All posts
        </Link>
        <h1 className="display mt-4 text-4xl sm:text-5xl">{post.title}</h1>
        <time dateTime={post.date} className="mt-4 block text-muted-foreground">
          {formatDate(post.date)}
        </time>
        {post.cover && (
          <Image
            src={post.cover}
            alt=""
            width={1200}
            height={675}
            preload
            sizes="(min-width: 672px) 672px, 100vw"
            className="mt-8 h-auto w-full rounded-lg"
          />
        )}
        <div className="prose-post mt-10">{Markdoc.renderers.react(Markdoc.transform(node), React)}</div>
      </div>
    </article>
  );
}
