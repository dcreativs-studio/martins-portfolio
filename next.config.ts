import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Pages rendered on request, like the 404 page and the contact form, read
  // the content files on Vercel. The videos are served separately.
  outputFileTracingIncludes: { "/**": ["./content/**/*"] },
  outputFileTracingExcludes: { "/**": ["./public/videos/**/*", "./videos-original/**/*"] },
  // Let browsers keep videos for a week so replays and seeking stay quick.
  async headers() {
    return [
      {
        source: "/videos/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=604800" }],
      },
    ];
  },
  images: {
    formats: ["image/avif", "image/webp"],
    // Automatic poster frames for YouTube projects without an uploaded thumbnail.
    remotePatterns: [new URL("https://i.ytimg.com/vi/**")],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
