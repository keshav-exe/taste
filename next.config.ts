import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      { source: "/free", destination: "/", permanent: true },
      // Every style is a preset in the studio: /studio/ink, /studio/chamfer, with your picks in ?t=.
      { source: "/studio", destination: "/studio/ink", permanent: false },
      { source: "/studio/:slug(ink|dew|toplight|chamfer|mdxcn)-taste", destination: "/studio/:slug", permanent: true },
      { source: "/studio/:slug(taste)", destination: "/#styles", permanent: false },
      { source: "/:old(styles|skills)/:slug(ink|dew|toplight|chamfer|mdxcn)", destination: "/studio/:slug", permanent: true },
      { source: "/:old(styles|skills)/:slug(ink|dew|toplight|chamfer|mdxcn)-taste", destination: "/studio/:slug", permanent: true },
      { source: "/:old(styles|skills|docs)", destination: "/studio/ink", permanent: true },
      { source: "/:old(styles|skills|docs)/:path*", destination: "/#styles", permanent: true },
    ];
  },
  // The install route reads the presets' skill files at request time.
  outputFileTracingIncludes: { "/api/t/[code]/[file]": ["./skills/**/*"] },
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
