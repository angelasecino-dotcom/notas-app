import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: true,
    serverActions: {                              // ← NUEVO
      allowedOrigins: ["*.trycloudflare.com"],    // ← NUEVO
    },                                            // ← NUEVO
  },
  allowedDevOrigins: ["*.trycloudflare.com"],     // ← NUEVO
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