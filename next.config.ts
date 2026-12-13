import type { NextConfig } from "next"

const nextConfig: NextConfig = {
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
  experimental: { serverActions: { bodySizeLimit: "6mb" } },
  // Uploaded photos come through /media and are resized and converted (WebP/AVIF) for phones.
  images: { localPatterns: [{ pathname: "/media/**" }, { pathname: "/*.png" }, { pathname: "/*.jpg" }, { pathname: "/photos/**" }], formats: ["image/avif", "image/webp"] },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
      { source: "/admin/:path*", headers: [{ key: "X-Frame-Options", value: "DENY" }, { key: "X-Robots-Tag", value: "noindex, nofollow" }] },
      // Reset keys and monthly-gift tokens travel in the address, so they must never leave in a Referer header.
      { source: "/admin/reset-password", headers: [{ key: "Referrer-Policy", value: "no-referrer" }] },
      { source: "/donate/manage", headers: [{ key: "Referrer-Policy", value: "no-referrer" }] },
    ]
  },
}

export default nextConfig
