import type { MetadataRoute } from "next"
import { SITE_URL } from "@/lib/config"

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/donate/thank-you", "/donate/manage"] }],
    sitemap: `${SITE_URL}/sitemap.xml`,
  }
}
