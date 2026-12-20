import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "uploads.example.com",
        pathname: "/**",
      },
    ],
  },
  async redirects() {
    // TODO: Add redirect rules when routing ownership is assigned.
    return [];
  },
  async rewrites() {
    // TODO: Add rewrite rules when routing ownership is assigned.
    return [];
  },
};

export default nextConfig;
