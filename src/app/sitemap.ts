import type { MetadataRoute } from "next";
import { getNav, getPosts, getProjects } from "@/lib/content";
import { siteUrl } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [nav, projects, posts] = await Promise.all([getNav(), getProjects(), getPosts()]);
  return [
    "",
    ...nav.map((n) => n.href),
    "/contact",
    ...projects.map((p) => `/work/${p.slug}`),
    ...posts.map((p) => `/blog/${p.slug}`),
  ].map((path) => ({ url: `${siteUrl}${path}` }));
}
