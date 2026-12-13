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

export async function getSiteInfo() {
  "use cache"
  cacheLife("hours")
  cacheTag(CONTENT_TAG)
  return call<SiteInfo>("site_info")
}

export async function getHome() {
  "use cache"
  cacheLife("hours")
  cacheTag(CONTENT_TAG)
  return call<HomeData>("home")
}

export async function getPrograms() {
  "use cache"
  cacheLife("hours")
  cacheTag(CONTENT_TAG)
  return call<ProgramSummary[]>("programs")
}

export async function getProgram(slug: string) {
  "use cache"
  cacheLife("hours")
  cacheTag(CONTENT_TAG)
  return call<ProgramDetail>("program", { params: { slug } }).catch(missingAsNull)
}

export async function getCounties() {
  "use cache"
  cacheLife("hours")
  cacheTag(CONTENT_TAG)
  return call<County[]>("counties")
}

export async function getStories(filters: { category?: string; program?: string; county?: string; start?: number } = {}) {
  "use cache"
  cacheLife("hours")
  cacheTag(CONTENT_TAG)
  return call<StoryPage>("stories", { params: { ...filters, limit: 9 } })
}

export async function getStory(slug: string) {
  "use cache"
  cacheLife("hours")
  cacheTag(CONTENT_TAG)
  return call<StoryDetail>("story", { params: { slug } }).catch(missingAsNull)
}

export async function getTeam() {
  "use cache"
  cacheLife("hours")
  cacheTag(CONTENT_TAG)
  return call<Team>("team")
}

export async function getDocuments() {
  "use cache"
  cacheLife("hours")
  cacheTag(CONTENT_TAG)
  return call<Doc[]>("documents")
}

export async function getRoles() {
  "use cache"
  cacheLife("hours")
  cacheTag(CONTENT_TAG)
  return call<Role[]>("volunteer_roles")
}
