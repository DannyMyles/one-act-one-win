import "server-only"
import { cacheLife, cacheTag } from "next/cache"
import { call, FrappeError } from "@/lib/frappe"
import type { County, Doc, HomeData, ProgramDetail, ProgramSummary, Role, SiteInfo, StoryDetail, StoryPage, Team } from "@/lib/types"

/**
 * Public content is cached and tagged "oaow". Saving anything in the admin portal calls
 * updateTag("oaow"), so visitors see changes straight away while pages stay fast.
 */
export const CONTENT_TAG = "oaow"

/**
 * Only Frappe's own "doesn't exist" (404) becomes null, and so a "not found" page. Any other failure
 * (server restarting, timeout) is thrown: errors are never cached, so the next visit simply tries again,
 * instead of a real page showing "not found" for an hour.
 */
function missingAsNull(error: unknown): null {
  if (error instanceof FrappeError && error.status === 404) return null
  throw error
}

/**
 * Builds (on Vercel, for example) pre-render pages ahead of time, and the build server may not be able to
 * reach Frappe. Then the page is built with safe placeholder content, cached for only a minute, so the
 * live site fetches the real content as soon as it's deployed. A build never fails because Frappe is
 * unreachable. At run time nothing changes: if Frappe is down, the error page shows and isn't cached.
 */
const BUILDING = process.env.NEXT_PHASE === "phase-production-build"
const PLACEHOLDER_LIFE = { stale: 30, revalidate: 60, expire: 3600 }

async function load<T>(endpoint: string, fallback: T, params?: Record<string, string | number | undefined>): Promise<T> {
  try {
    const data = await call<T>(endpoint, params ? { params } : {})
    cacheLife("hours")
    return data
  } catch (error) {
    if (BUILDING && error instanceof FrappeError && error.status === 503) {
      console.warn(`[build] Frappe unreachable for "${endpoint}": using placeholder content until the site is live.`)
      cacheLife(PLACEHOLDER_LIFE)
      return fallback
    }
    throw error
  }
}

const SITE_FALLBACK: SiteInfo = {
  name: "One Act One Win Foundation",
  registration_number: "",
  registration_date: null,
  tagline: "Small Acts. Big Change.",
  contact: { email: null, phone: null, whatsapp: null, address: "Nairobi, Kenya", hours: null },
  social: {},
  giving: { amounts: [500, 1000, 2500, 5000], usd_rate: 129, mpesa: false, card: false, paypal: false, tax_deductible: false },
  impact: [],
  analytics_id: null,
}

export async function getSiteInfo() {
  "use cache"
  cacheTag(CONTENT_TAG)
  return load<SiteInfo>("site_info", SITE_FALLBACK)
}

export async function getHome() {
  "use cache"
  cacheTag(CONTENT_TAG)
  return load<HomeData>("home", { site: SITE_FALLBACK, programs: [], counties: [], stories: [] })
}

export async function getPrograms() {
  "use cache"
  cacheTag(CONTENT_TAG)
  return load<ProgramSummary[]>("programs", [])
}

export async function getProgram(slug: string) {
  "use cache"
  cacheLife("hours")
  cacheTag(CONTENT_TAG)
  return call<ProgramDetail>("program", { params: { slug } }).catch(missingAsNull)
}

export async function getCounties() {
  "use cache"
  cacheTag(CONTENT_TAG)
  return load<County[]>("counties", [])
}

export async function getStories(filters: { category?: string; program?: string; county?: string; start?: number } = {}) {
  "use cache"
  cacheTag(CONTENT_TAG)
  return load<StoryPage>("stories", { rows: [], total: 0, start: 0, limit: 9 }, { ...filters, limit: 9 })
}

export async function getStory(slug: string) {
  "use cache"
  cacheLife("hours")
  cacheTag(CONTENT_TAG)
  return call<StoryDetail>("story", { params: { slug } }).catch(missingAsNull)
}

export async function getTeam() {
  "use cache"
  cacheTag(CONTENT_TAG)
  return load<Team>("team", { board: [], staff: [] })
}

export async function getDocuments() {
  "use cache"
  cacheTag(CONTENT_TAG)
  return load<Doc[]>("documents", [])
}

export async function getRoles() {
  "use cache"
  cacheTag(CONTENT_TAG)
  return load<Role[]>("volunteer_roles", [])
}
