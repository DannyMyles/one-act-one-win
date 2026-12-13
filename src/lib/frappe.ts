import "server-only"
import { cookies, headers } from "next/headers"
import { notFound, redirect } from "next/navigation"
import { API_BASE, FRONTEND_KEY, siteHeaders } from "@/lib/config"
import { openSession, SESSION_COOKIE } from "@/lib/session"

export class FrappeError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message)
  }
}

/** Frappe's error envelope, turned into the sentence meant for the person using the site. */
export function errorMessage(body: Record<string, unknown>, status: number) {
  try {
    const messages = JSON.parse((body._server_messages as string) ?? "[]") as string[]
    const text = messages
      .map((m) => (JSON.parse(m) as { message?: string }).message)
      .filter(Boolean)
      .join(" ")
      .replace(/<[^>]+>/g, "")
    if (text) return text
  } catch {
    // Not the usual envelope.
  }
  if (status === 429) return "Too many attempts. Please wait a little and try again."
  if (status === 403) return "Your role does not include this."
  if (status === 401) return "Please sign in again."
  return "Something went wrong. Please try again."
}

type Params = Record<string, string | number | boolean | undefined | null>

interface CallOptions {
  params?: Params
  body?: Record<string, unknown>
  token?: string
  forwardedFor?: string | null
}

export async function call<T>(endpoint: string, { params, body, token, forwardedFor }: CallOptions = {}): Promise<T> {
  const url = new URL(`${API_BASE}.${endpoint}`)
  for (const [key, value] of Object.entries(params ?? {})) {
    if (value !== undefined && value !== null && value !== "") url.searchParams.set(key, String(value))
  }
  let response: Response
  try {
    response = await fetch(url, {
      method: body ? "POST" : "GET",
      cache: "no-store",
      headers: {
        ...siteHeaders,
        "X-OAOW-Key": FRONTEND_KEY,
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(forwardedFor ? { "X-Forwarded-For": forwardedFor } : {}),
        ...(body ? { "Content-Type": "application/json" } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new FrappeError("We can't reach the server right now. Please try again shortly.", 503)
  }
  const json = (await response.json().catch(() => ({}))) as Record<string, unknown>
  if (!response.ok) throw new FrappeError(errorMessage(json, response.status), response.status)
  return json.message as T
}

/** The visitor's address, passed on so Frappe's rate limits count each visitor, not this server. */
async function visitorAddress() {
  const h = await headers()
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || null
}

/** A public write (forms, donations). Never cached. */
export async function publicPost<T>(endpoint: string, body: Record<string, unknown>) {
  return call<T>(endpoint, { body, forwardedFor: await visitorAddress() })
}

/** A public read that must be fresh, such as a donation's status. */
export async function publicFresh<T>(endpoint: string, params?: Params) {
  return call<T>(endpoint, { params, forwardedFor: await visitorAddress() })
}

export async function accessToken() {
  const session = await openSession((await cookies()).get(SESSION_COOKIE)?.value)
  return session?.accessToken
}

/** An admin call, made as the signed-in person so Frappe applies their roles. */
export async function admin<T>(endpoint: string, options: { params?: Params; body?: Record<string, unknown> } = {}): Promise<T> {
  const token = await accessToken()
  if (!token) redirect("/admin/login")
  try {
    return await call<T>(endpoint, { ...options, token })
  } catch (error) {
    if (error instanceof FrappeError && error.status === 401) redirect("/admin/login?expired=1")
    if (error instanceof FrappeError && error.status === 403 && !options.body) redirect("/admin/no-access")
    if (error instanceof FrappeError && error.status === 404 && !options.body) notFound()
    throw error
  }
}
