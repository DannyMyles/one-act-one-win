import { cookies } from "next/headers"
import { call, FrappeError } from "@/lib/frappe"
import { openSession, SESSION_COOKIE } from "@/lib/session"

const KINDS = ["donations", "monthly", "volunteers", "enquiries", "subscribers"]

function csvCell(value: unknown) {
  const text = value === null || value === undefined ? "" : String(value)
  // A leading =, +, - or @ would run as a formula in Excel, so it is neutralised.
  const safe = /^[=+\-@\t\r]/.test(text) ? `'${text}` : text
  return /[",\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe
}

/** Downloads a list as CSV, as the signed-in person, so Frappe applies their role. */
export async function GET(request: Request, ctx: RouteContext<"/admin/export/[kind]">) {
  const { kind } = await ctx.params
  if (!KINDS.includes(kind)) return new Response("Not found", { status: 404 })
  const session = await openSession((await cookies()).get(SESSION_COOKIE)?.value)
  if (!session) return new Response("Please sign in", { status: 401 })
  const params: Record<string, string> = { kind, limit: "0" }
  new URL(request.url).searchParams.forEach((value, key) => { if (key !== "kind" && key !== "limit") params[key] = value })
  try {
    const data = await call<{ rows: Record<string, unknown>[] }>("records", { params, token: session.accessToken })
    const columns = data.rows.length ? Object.keys(data.rows[0]) : ["name"]
    const body = [columns.join(","), ...data.rows.map((row) => columns.map((c) => csvCell(row[c])).join(","))].join("\r\n")
    return new Response("﻿" + body, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="oaow-${kind}-${new Date().toISOString().slice(0, 10)}.csv"`,
        "Cache-Control": "no-store",
      },
    })
  } catch (error) {
    const status = error instanceof FrappeError ? error.status : 500
    return new Response(error instanceof Error ? error.message : "Export failed", { status })
  }
}
