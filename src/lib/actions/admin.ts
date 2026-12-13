"use server"

import { cookies, headers } from "next/headers"
import { redirect } from "next/navigation"
import { updateTag } from "next/cache"
import { admin, call, FrappeError } from "@/lib/frappe"
import { CONTENT_TAG } from "@/lib/public-data"
import { cookieOptions, openSession, sealSession, SESSION_COOKIE, toSession, type TokenResponse } from "@/lib/session"
import type { Me } from "@/lib/types"

export interface AdminState {
  ok: boolean
  error?: string
  message?: string
  name?: string
  /** Set when the password was right and a code from the authenticator app is needed next. */
  ticket?: string
}

const fail = (error: unknown): AdminState => ({ ok: false, error: error instanceof FrappeError ? error.message : "Something went wrong. Please try again." })

async function forwarded() {
  const h = await headers()
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || null
}

/** Only same-site paths, so a crafted ?next= can't send someone elsewhere after signing in. */
function safeNext(value: FormDataEntryValue | null) {
  const next = typeof value === "string" ? value : ""
  return next.startsWith("/admin") && !next.startsWith("//") ? next : "/admin"
}

export async function login(_prev: AdminState | null, form: FormData): Promise<AdminState> {
  let target = "/admin"
  try {
    const result = await call<{ user: Me; tokens: TokenResponse; two_step?: boolean; ticket?: string }>("login", {
      body: { usr: String(form.get("email") ?? "").trim(), pwd: String(form.get("password") ?? "") },
      forwardedFor: await forwarded(),
    })
    if (result.two_step && result.ticket) return { ok: true, ticket: result.ticket }
    ;(await cookies()).set(SESSION_COOKIE, await sealSession(toSession(result.tokens)), cookieOptions())
    target = safeNext(form.get("next"))
  } catch (error) {
    return fail(error)
  }
  redirect(target)
}

export async function loginTwoStep(_prev: AdminState | null, form: FormData): Promise<AdminState> {
  let target = "/admin"
  const ticket = String(form.get("ticket") ?? "")
  try {
    const result = await call<{ user: Me; tokens: TokenResponse }>("login_two_step", {
      body: { ticket, code: String(form.get("code") ?? "").trim() },
      forwardedFor: await forwarded(),
    })
    ;(await cookies()).set(SESSION_COOKIE, await sealSession(toSession(result.tokens)), cookieOptions())
    target = safeNext(form.get("next"))
  } catch (error) {
    return { ...fail(error), ticket }
  }
  redirect(target)
}

export async function startTwoStep(): Promise<AdminState & { secret?: string; uri?: string }> {
  try {
    const r = await admin<{ secret: string; uri: string }>("two_step_start", { body: {} })
    return { ok: true, ...r }
  } catch (error) {
    return fail(error)
  }
}

export async function confirmTwoStep(code: string): Promise<AdminState & { codes?: string[] }> {
  try {
    const r = await admin<{ ok: boolean; recovery_codes: string[] }>("two_step_confirm", { body: { code } })
    return { ok: true, codes: r.recovery_codes }
  } catch (error) {
    return fail(error)
  }
}

export async function disableTwoStep(password: string): Promise<AdminState> {
  try {
    await admin("two_step_disable", { body: { password } })
    return { ok: true, message: "Two-step sign-in is off." }
  } catch (error) {
    return fail(error)
  }
}

export async function resetTwoStep(email: string): Promise<AdminState> {
  try {
    await admin("two_step_reset", { body: { email } })
    return { ok: true, message: "Two-step sign-in reset. They can sign in with their password and set it up again." }
  } catch (error) {
    return fail(error)
  }
}

export async function logout() {
  const jar = await cookies()
  const session = await openSession(jar.get(SESSION_COOKIE)?.value)
  if (session) await call("logout", { body: {}, token: session.accessToken }).catch(() => null)
  jar.delete(SESSION_COOKIE)
  redirect("/admin/login")
}

export async function forgotPassword(_prev: AdminState | null, form: FormData): Promise<AdminState> {
  try {
    const result = await call<{ message: string }>("forgot_password", { body: { email: String(form.get("email") ?? "") }, forwardedFor: await forwarded() })
    return { ok: true, message: result.message }
  } catch (error) {
    return fail(error)
  }
}

export async function resetPassword(_prev: AdminState | null, form: FormData): Promise<AdminState> {
  const password = String(form.get("password") ?? "")
  if (password !== String(form.get("confirm") ?? "")) return { ok: false, error: "The two passwords don't match." }
  try {
    await call("reset_password", { body: { key: String(form.get("key") ?? ""), new_password: password }, forwardedFor: await forwarded() })
    return { ok: true, message: "Your password is set. You can sign in now." }
  } catch (error) {
    return fail(error)
  }
}

export async function changePassword(_prev: AdminState | null, form: FormData): Promise<AdminState> {
  const password = String(form.get("new_password") ?? "")
  if (password !== String(form.get("confirm") ?? "")) return { ok: false, error: "The two new passwords don't match." }
  try {
    await admin("change_password", { body: { old_password: String(form.get("old_password") ?? ""), new_password: password } })
    return { ok: true, message: "Password changed. Other devices have been signed out." }
  } catch (error) {
    return fail(error)
  }
}

// ---------------------------------------------------------------- content and records

export async function saveContent(kind: string, values: Record<string, unknown>, name?: string): Promise<AdminState> {
  try {
    const result = await admin<{ name: string }>("content_save", { body: { kind, values, name } })
    updateTag(CONTENT_TAG)
    return { ok: true, name: result.name, message: "Saved. The website shows the change straight away." }
  } catch (error) {
    return fail(error)
  }
}

export async function deleteContent(kind: string, name: string): Promise<AdminState> {
  try {
    await admin("content_delete", { body: { kind, name } })
    updateTag(CONTENT_TAG)
  } catch (error) {
    return fail(error)
  }
  redirect(`/admin/content/${kind}`)
}

export async function updateRecord(kind: string, name: string, values: Record<string, unknown>): Promise<AdminState> {
  try {
    await admin("update_record", { body: { kind, name, values } })
    return { ok: true, message: "Saved." }
  } catch (error) {
    return fail(error)
  }
}

export async function saveSettings(values: Record<string, unknown>): Promise<AdminState> {
  try {
    await admin("save_settings", { body: { values } })
    updateTag(CONTENT_TAG)
    return { ok: true, message: "Settings saved." }
  } catch (error) {
    return fail(error)
  }
}

export async function addTeamMember(_prev: AdminState | null, form: FormData): Promise<AdminState> {
  try {
    const result = await admin<{ ok: boolean; emailed?: boolean }>("add_team_member", { body: { full_name: form.get("full_name"), email: form.get("email"), roles: form.getAll("roles") } })
    return result.emailed === false
      ? { ok: true, message: "Account created, but no invitation was emailed: the Foundation's sending address isn't set up yet (Site & payments > Emails). Once it is, use “Forgot password” on the sign-in page with their address." }
      : { ok: true, message: "Invitation sent. They'll get an email to choose a password." }
  } catch (error) {
    return fail(error)
  }
}

export async function setTeamMember(email: string, values: { roles?: string[]; enabled?: number }): Promise<AdminState> {
  try {
    await admin("set_team_member", { body: { email, ...values } })
    return { ok: true, message: "Saved." }
  } catch (error) {
    return fail(error)
  }
}

export async function replyTo(kind: "enquiries" | "volunteers", name: string, message: string): Promise<AdminState> {
  try {
    await admin("reply", { body: { kind, name, message } })
    return { ok: true, message: "Reply sent." }
  } catch (error) {
    return fail(error)
  }
}

export async function resendReceipt(reference: string): Promise<AdminState> {
  try {
    const result = await admin<{ ok: boolean; email: string }>("resend_receipt", { body: { reference } })
    return { ok: true, message: `Receipt sent to ${result.email}.` }
  } catch (error) {
    return fail(error)
  }
}

export async function eraseData(query: string, confirm: string): Promise<AdminState & { summary?: string[] }> {
  try {
    const result = await admin<{ ok: boolean; records: number; summary: string[] }>("data_request_erase", { body: { query, confirm } })
    return { ok: true, message: `Done: ${result.records} ${result.records === 1 ? "record" : "records"} handled.`, summary: result.summary }
  } catch (error) {
    return fail(error)
  }
}

export async function saveNewsletter(values: { subject: string; body: string }, name?: string): Promise<AdminState> {
  try {
    const result = await admin<{ ok: boolean; name: string }>("newsletter_save", { body: { values, name } })
    return { ok: true, message: "Saved.", name: result.name }
  } catch (error) {
    return fail(error)
  }
}

export async function deleteNewsletter(name: string): Promise<AdminState> {
  try {
    await admin("newsletter_delete", { body: { name } })
  } catch (error) {
    return fail(error)
  }
  redirect("/admin/newsletters")
}

export async function testNewsletter(name: string): Promise<AdminState> {
  try {
    const result = await admin<{ ok: boolean; to: string }>("newsletter_test", { body: { name } })
    return { ok: true, message: `Test sent to ${result.to}.` }
  } catch (error) {
    return fail(error)
  }
}

export async function sendNewsletter(name: string, confirmCount: number): Promise<AdminState> {
  try {
    const result = await admin<{ ok: boolean; recipients: number }>("newsletter_send", { body: { name, confirm_count: confirmCount } })
    return { ok: true, message: `Sending to ${result.recipients} ${result.recipients === 1 ? "subscriber" : "subscribers"}. It goes out over the next few minutes.` }
  } catch (error) {
    return fail(error)
  }
}

export interface LibraryPhoto { url: string; credit: string | null; credit_url: string | null; used_in: string[] }

export async function getPhotoLibrary(): Promise<{ ok: boolean; photos: LibraryPhoto[]; error?: string }> {
  try {
    const result = await admin<{ photos: LibraryPhoto[] }>("photo_library")
    return { ok: true, photos: result.photos }
  } catch (error) {
    return { ...fail(error), photos: [] }
  }
}
