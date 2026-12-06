import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
  },
  experimental: {
    // Lets app/global-not-found.tsx render outside the route-group layouts.
    globalNotFound: true,
  },
};

export default nextConfig;
