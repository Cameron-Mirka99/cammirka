import type { NextConfig } from "next";

const cloudfrontDomain = process.env.NEXT_PUBLIC_CLOUDFRONT_DOMAIN;

const nextConfig: NextConfig = {
  images: {
    remotePatterns: cloudfrontDomain
      ? [{ protocol: "https", hostname: cloudfrontDomain }]
      : [],
  },
  experimental: {
    // The on-disk dev cache kept restoring an old stylesheet, so classes added
    // since it was written never appeared, even after restarting `next dev`.
    turbopackFileSystemCacheForDev: false,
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
