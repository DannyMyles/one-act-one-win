import { NextResponse, type NextRequest } from "next/server"
import { API_BASE, FRONTEND_KEY, siteHeaders } from "@/lib/config"
import { cookieOptions, openSession, sealSession, SESSION_COOKIE, toSession, type SessionTokens, type TokenResponse } from "@/lib/session"

const REFRESH_MARGIN_MS = 2 * 60 * 1000
const SHARE_REFRESH_MS = 30 * 1000
/** Admin pages anyone may open. Everything else under /admin needs a session. */
const OPEN_ADMIN_PATHS = ["/admin/login", "/admin/forgot-password", "/admin/reset-password"]

/** A refresh token works once, and one page load can send several requests, so they share one refresh. */
const refreshes = new Map<string, { at: number; result: Promise<SessionTokens | null> }>()

function refresh(session: SessionTokens) {
  const now = Date.now()
  for (const [key, entry] of refreshes) if (now - entry.at > SHARE_REFRESH_MS) refreshes.delete(key)
  const existing = refreshes.get(session.refreshToken)
  if (existing) return existing.result
  const result = fetch(`${API_BASE}.refresh`, {
    method: "POST",
    cache: "no-store",
    headers: { ...siteHeaders, "X-OAOW-Key": FRONTEND_KEY, "Content-Type": "application/json" },
    body: JSON.stringify({ refresh_token: session.refreshToken }),
  })
    .then(async (response) => {
      if (!response.ok) return null
      const json = (await response.json()) as { message?: { tokens?: TokenResponse } }
      return json.message?.tokens ? toSession(json.message.tokens) : null
    })
    .catch(() => null)
  refreshes.set(session.refreshToken, { at: now, result })
  return result
}

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl
  const open = OPEN_ADMIN_PATHS.some((path) => pathname.startsWith(path))
  let session = await openSession(request.cookies.get(SESSION_COOKIE)?.value)

  if (!session) {
    if (open) return NextResponse.next()
    const login = new URL("/admin/login", request.url)
    if (pathname !== "/admin") login.searchParams.set("next", pathname + search)
    return NextResponse.redirect(login)
  }
  if (pathname.startsWith("/admin/login")) return NextResponse.redirect(new URL("/admin", request.url))
  if (open) return NextResponse.next()
  if (session.expiresAt - Date.now() >= REFRESH_MARGIN_MS) return NextResponse.next()

  session = await refresh(session)
  if (!session) {
    const login = NextResponse.redirect(new URL("/admin/login?expired=1", request.url))
    login.cookies.delete(SESSION_COOKIE)
    return login
  }
  // Rendering reads cookies from the request, so pass the new one along as well as saving it.
  const sealed = await sealSession(session)
  request.cookies.set(SESSION_COOKIE, sealed)
  const forwarded = new Headers(request.headers)
  forwarded.set("cookie", request.cookies.toString())
  const response = NextResponse.next({ request: { headers: forwarded } })
  response.cookies.set(SESSION_COOKIE, sealed, cookieOptions())
  return response
}

export const config = {
  matcher: ["/admin", "/admin/:path*"],
}
