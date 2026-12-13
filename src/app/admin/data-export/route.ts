import { cookies } from "next/headers"
import { call, FrappeError } from "@/lib/frappe"
import { SITE_URL } from "@/lib/config"
import { openSession, SESSION_COOKIE } from "@/lib/session"

/**
 * A copy of everything held about one person, for a data access request. POST only, because
 * Frappe logs each export; runs as the signed-in administrator, so Frappe checks their role.
 */
export async function POST(request: Request) {
  // Only this site's own pages may ask for an export, as the session cookie would otherwise ride along.
  const origin = request.headers.get("origin")
  const host = request.headers.get("host")
  if (origin && new URL(origin).host !== host && origin !== SITE_URL) return new Response("Not allowed", { status: 403 })
  const session = await openSession((await cookies()).get(SESSION_COOKIE)?.value)
  if (!session) return new Response("Please sign in", { status: 401 })
  const form = await request.formData()
  const query = String(form.get("query") ?? "").trim()
  if (!query) return new Response("Enter an email or phone number", { status: 400 })
  try {
    const data = await call<Record<string, unknown>>("data_request_export", { body: { query }, token: session.accessToken })
    return new Response(JSON.stringify(data, null, 2), {
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Content-Disposition": `attachment; filename="personal-data-${new Date().toISOString().slice(0, 10)}.json"`,
        "Cache-Control": "no-store",
      },
    })
  } catch (error) {
    const status = error instanceof FrappeError ? error.status : 500
    return new Response(error instanceof Error ? error.message : "Export failed", { status })
  }
}
