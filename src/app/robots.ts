import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

// Preview mode is handled with a noindex tag, which crawlers must be able to read.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/keystatic", "/api/"] },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
