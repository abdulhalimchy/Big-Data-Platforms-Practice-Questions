import type { NextConfig } from "next";

// Frontend-only app: `next build` produces a fully static site in `out/`.
// Cache Components and Partial Prefetching are not supported with static
// exports, so they are turned off here.
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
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
