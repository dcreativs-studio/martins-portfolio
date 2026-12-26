import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The contact action reads site settings at request time on Vercel.
  outputFileTracingIncludes: { "/contact": ["./content/**/*"] },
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
