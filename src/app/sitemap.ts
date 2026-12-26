import type { MetadataRoute } from "next";
import { getNav, getPosts, getProjects } from "@/lib/content";
import { siteUrl } from "@/lib/site";
import { seconds } from "@/lib/video";

// Next.js writes video details into the XML as they are, so escape them here.
const xml = (text: string) =>
  text.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [nav, projects, posts] = await Promise.all([getNav(), getProjects(), getPosts()]);
  return [
    ...["", ...nav.map((n) => n.href), "/contact"].map((path) => ({ url: `${siteUrl}${path}` })),
    ...projects.map(({ slug, title, summary, poster, video, duration }) => ({
      url: `${siteUrl}/work/${slug}`,
      ...(poster && video?.kind === "file"
        ? {
            videos: [
              {
                title: xml(title),
                description: xml(summary),
                thumbnail_loc: xml(new URL(poster, siteUrl).href),
                content_loc: xml(new URL(video.src, siteUrl).href),
                ...(seconds(duration) ? { duration: seconds(duration) } : {}),
              },
            ],
          }
        : {}),
    })),
    ...posts.map((p) => ({ url: `${siteUrl}/blog/${p.slug}` })),
  ];
}
