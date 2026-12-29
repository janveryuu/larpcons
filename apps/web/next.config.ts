import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // The page was called Type before.
  redirects: async () => [{ source: "/type", destination: "/fonts", permanent: true }],
  headers: async () => [
    {
      source: "/:path*",
      headers: [
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "X-Frame-Options", value: "SAMEORIGIN" },
      ],
    },
    // Font files keep their name when they change, so browsers check again after a day.
    { source: "/fonts/:file*", headers: [{ key: "Cache-Control", value: "public, max-age=86400" }, { key: "Access-Control-Allow-Origin", value: "*" }] },
  ],
  cacheComponents: true,
  partialPrefetching: true,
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
