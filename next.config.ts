import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // The homepage is the static site in public/raju. Remove this rewrite to
  // bring back the database-driven homepage in src/app/page.tsx.
  async rewrites() {
    return {
      beforeFiles: [{ source: "/", destination: "/raju/index.html" }],
      afterFiles: [],
      fallback: [],
    };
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
