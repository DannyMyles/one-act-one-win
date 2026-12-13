import { cookies } from "next/headers"
import { call } from "@/lib/frappe"
import { openSession, SESSION_COOKIE } from "@/lib/session"

/** New enquiries and volunteer applications, for the sidebar. Read as the signed-in person. */
export async function GET() {
  const session = await openSession((await cookies()).get(SESSION_COOKIE)?.value)
  if (!session) return Response.json({}, { status: 401 })
  try {
    const counts = await call<Record<string, number>>("counts", { token: session.accessToken })
    return Response.json(counts, { headers: { "Cache-Control": "no-store" } })
  } catch {
    return Response.json({}, { status: 502 })
  }
}
