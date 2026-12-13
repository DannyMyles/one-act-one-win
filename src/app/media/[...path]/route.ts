import { FRAPPE_URL, siteHeaders } from "@/lib/config"

/**
 * Public files uploaded in the admin portal live in Frappe. Browsers fetch them here instead, so Frappe
 * stays private. Only Frappe's public /files folder is reachable; private files never pass through.
 */
export async function GET(_request: Request, ctx: RouteContext<"/media/[...path]">) {
  const { path } = await ctx.params
  if (path[0] !== "files" || path.some((part) => part === ".." || part.includes("\\"))) return new Response("Not found", { status: 404 })
  const upstream = await fetch(`${FRAPPE_URL}/${path.map(encodeURIComponent).join("/")}`, { headers: siteHeaders, cache: "no-store" }).catch(() => null)
  if (!upstream || !upstream.ok || !upstream.body) return new Response("Not found", { status: 404 })
  const headers = new Headers()
  for (const key of ["content-type", "content-length", "last-modified", "etag"]) {
    const value = upstream.headers.get(key)
    if (value) headers.set(key, value)
  }
  headers.set("Cache-Control", "public, max-age=86400, stale-while-revalidate=604800")
  headers.set("X-Content-Type-Options", "nosniff")
  return new Response(upstream.body, { status: 200, headers })
}
