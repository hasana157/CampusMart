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
      {
        protocol: "https",
        hostname: "picsum.photos",
        pathname: "/seed/**",
      },
    ],
  },
  async redirects() {
    return [
      {
        source: "/shop/:id",
        destination: "/products/:id",
        permanent: true,
      },
      {
        source: "/old-help/:path*",
        destination: "/help/:path*",
        permanent: false,
      },
    ];
  },
  async rewrites() {
    return [
      {
        source: "/s/:slug",
        destination: "/vendors/:slug",
      },
    ];
  },
};

export default nextConfig;
