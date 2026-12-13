"use server"

import { FrappeError, publicFresh, publicPost } from "@/lib/frappe"
import type { DonationStatus, MonthlyGift } from "@/lib/types"

export interface FormState {
  ok: boolean
  error?: string
  message?: string
}

function fields(form: FormData) {
  const out: Record<string, string> = {}
  for (const [key, value] of form.entries()) if (typeof value === "string") out[key] = value.trim()
  return out
}

function failure(error: unknown): FormState {
  return { ok: false, error: error instanceof FrappeError ? error.message : "Something went wrong. Please try again." }
}

export async function submitVolunteer(_prev: FormState | null, form: FormData): Promise<FormState> {
  try {
    const data = fields(form)
    const skills = form.getAll("skills").filter((v) => typeof v === "string").join(", ")
    await publicPost("volunteer", { data: { ...data, skills: skills || data.skills, consent: data.consent ? 1 : 0 } })
    return { ok: true, message: "Thank you! Your application is in. A member of the team will be in touch soon." }
  } catch (error) {
    return failure(error)
  }
}

export async function submitEnquiry(_prev: FormState | null, form: FormData): Promise<FormState> {
  try {
    const data = fields(form)
    await publicPost("enquiry", { data: { ...data, consent: data.consent ? 1 : 0 } })
    return { ok: true, message: "Thank you for your message. We'll reply as soon as we can." }
  } catch (error) {
    return failure(error)
  }
}

export async function subscribe(_prev: FormState | null, form: FormData): Promise<FormState> {
  try {
    const data = fields(form)
    await publicPost("subscribe", { data: { ...data, consent: data.consent ? 1 : 0 } })
    return { ok: true, message: "Almost done: check your email and click the link to confirm. (Nothing there? Look in your spam folder.)" }
  } catch (error) {
    return failure(error)
  }
}

export interface DonationStart {
  ok: boolean
  error?: string
  reference?: string
  redirect_url?: string | null
  message?: string | null
}

export async function startDonation(data: Record<string, unknown>): Promise<DonationStart> {
  try {
    const result = await publicPost<{ reference: string; redirect_url: string | null; message: string | null }>("donate", { data })
    return { ok: true, ...result }
  } catch (error) {
    return failure(error)
  }
}

export async function donationStatus(reference: string): Promise<DonationStatus | null> {
  try {
    return await publicFresh<DonationStatus>("donation_status", { reference })
  } catch {
    return null
  }
}

export async function capturePaypal(reference: string, orderId: string): Promise<DonationStatus | null> {
  try {
    return await publicPost<DonationStatus>("paypal_capture", { reference, order_id: orderId })
  } catch {
    return null
  }
}

export async function cancelMonthlyGift(token: string): Promise<MonthlyGift | null> {
  try {
    return await publicPost<MonthlyGift>("cancel_monthly_gift", { token })
  } catch {
    return null
  }
}

export async function newsletterAction(_prev: FormState | null, form: FormData): Promise<FormState> {
  const action = form.get("action") === "unsubscribe" ? "unsubscribe" : "confirm"
  try {
    await publicPost(action === "confirm" ? "newsletter_confirm" : "newsletter_unsubscribe", { email: String(form.get("email") ?? ""), token: String(form.get("token") ?? "") })
    return {
      ok: true,
      message: action === "confirm" ? "You're subscribed. Thank you! We'll send our news about once a month." : "You've been unsubscribed. You won't get the newsletter any more.",
    }
  } catch (error) {
    return failure(error)
  }
}
