import type { MetadataRoute } from "next"
import { SITE_URL } from "@/lib/config"
import { getPrograms, getStories } from "@/lib/public-data"

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = ["", "/about", "/our-work", "/where-we-work", "/get-involved", "/partner", "/news", "/faq", "/contact", "/donate", "/privacy", "/terms", "/cookies", "/safeguarding"]
  const [programs, stories] = await Promise.all([getPrograms().catch(() => []), getStories().catch(() => ({ rows: [] }))])
  return [
    ...pages.map((path) => ({ url: `${SITE_URL}${path}`, changeFrequency: "weekly" as const, priority: path === "" ? 1 : 0.7 })),
    ...programs.map((p) => ({ url: `${SITE_URL}/our-work/${p.slug}`, changeFrequency: "monthly" as const, priority: 0.6 })),
    ...stories.rows.map((s) => ({ url: `${SITE_URL}/news/${s.slug}`, lastModified: s.published_on ?? undefined, priority: 0.5 })),
  ]
}
