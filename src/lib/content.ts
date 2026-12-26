import "server-only";
import { cache } from "react";
import { createReader } from "@keystatic/core/reader";
import config from "../../keystatic.config";
import { parseVideo } from "./video";

const reader = createReader(process.cwd(), config);

const visible = <T extends { entry: { isSample?: boolean } }>(items: T[], preview: boolean) =>
  items.filter((item) => preview || !item.entry.isSample);

const byOrder = (a: { entry: { order: number | null } }, b: { entry: { order: number | null } }) =>
  (a.entry.order ?? 999) - (b.entry.order ?? 999);

export const paragraphs = (text: string) =>
  text.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);

export const getSettings = cache(async () => {
  const settings = await reader.singletons.settings.readOrThrow();
  const digits = settings.whatsapp.replace(/\D/g, "");
  return {
    ...settings,
    email: settings.email.trim(),
    whatsappUrl: digits ? `https://wa.me/${digits}` : null,
    socials: settings.socials.filter((s): s is { label: string; handle: string; url: string } =>
      Boolean(s.label && s.url),
    ),
  };
});

export const getAbout = cache(() => reader.singletons.about.readOrThrow());

export const getCategories = cache(async () =>
  (await reader.collections.categories.all())
    .sort(byOrder)
    .map(({ slug, entry }) => ({ slug, name: entry.name })),
);

export const getProjects = cache(async () => {
  const [{ previewMode }, categories, all] = await Promise.all([
    getSettings(),
    getCategories(),
    reader.collections.projects.all(),
  ]);
  return visible(all, previewMode)
    .sort(byOrder)
    .map(({ slug, entry }) => {
      const video = entry.videoFile
        ? ({ kind: "file", src: entry.videoFile, poster: null } as const)
        : parseVideo(entry.videoUrl);
      return {
        ...entry,
        slug,
        video,
        poster: entry.thumbnail ?? video?.poster ?? null,
        categoryName: categories.find((c) => c.slug === entry.category)?.name ?? "",
      };
    });
});

export type Project = Awaited<ReturnType<typeof getProjects>>[number];

/** The subset of a project that client components need. */
export const toCard = (p: Project) => ({
  slug: p.slug,
  title: p.title,
  summary: p.summary,
  category: p.category,
  categoryName: p.categoryName,
  orientation: p.orientation,
  duration: p.duration,
  video: p.video,
  poster: p.poster,
});

export type ProjectCard = ReturnType<typeof toCard>;

export const getServices = cache(async () =>
  (await reader.collections.services.all())
    .sort(byOrder)
    .map(({ slug, entry }) => ({ ...entry, slug })),
);

export const getTestimonials = cache(async () => {
  const { previewMode } = await getSettings();
  return visible(await reader.collections.testimonials.all(), previewMode)
    .sort(byOrder)
    .map(({ slug, entry }) => ({ ...entry, slug }));
});

export const getClients = cache(async () => {
  const { previewMode } = await getSettings();
  return visible(await reader.collections.clients.all(), previewMode)
    .sort(byOrder)
    .map(({ slug, entry }) => ({ ...entry, slug }));
});

export const getPosts = cache(async () => {
  const { previewMode } = await getSettings();
  return visible(await reader.collections.posts.all(), previewMode)
    .sort((a, b) => b.entry.date.localeCompare(a.entry.date))
    .map(({ slug, entry }) => ({ ...entry, slug }));
});

/** Pages without content stay out of the menu, footer and sitemap. */
export const getNav = cache(async () => {
  const [testimonials, clients, posts] = await Promise.all([
    getTestimonials(),
    getClients(),
    getPosts(),
  ]);
  return [
    { href: "/work", label: "Work" },
    { href: "/services", label: "Services" },
    { href: "/about", label: "About" },
    ...(testimonials.length || clients.length
      ? [{ href: "/testimonials", label: "Testimonials" }]
      : []),
    ...(posts.length ? [{ href: "/blog", label: "Blog" }] : []),
  ];
});
