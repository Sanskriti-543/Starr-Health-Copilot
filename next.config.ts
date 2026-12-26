import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The app uses connection() for request-time Supabase data access.
  cacheComponents: true,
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
