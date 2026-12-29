import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  async headers() {
    return [
      // The engine's file name includes its version, so browsers can keep it for a year.
      { source: "/engine/:file(stockfish-.*)", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] },
      ...["/opening-book.json", "/puzzle-data/:path*"].map((source) => ({
        source,
        headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }],
      })),
    ];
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
