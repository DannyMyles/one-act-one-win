"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { CreditCard, Loader2, ShieldCheck, Smartphone } from "lucide-react"
import { donationStatus, startDonation } from "@/lib/actions/public"
import type { County, ProgramSummary, SiteInfo } from "@/lib/types"
import { cn } from "@/lib/format"

type Method = "M-Pesa" | "Card" | "PayPal"

export interface DonatePrefill {
  amount?: number
  frequency?: "One-time" | "Monthly"
  program?: string
  county?: string
  giftToken?: string
  method?: Method
  firstName?: string
}

const POLL_MS = 3000
const POLL_LIMIT = 50

export function DonateForm({ site, programs, counties, prefill }: { site: SiteInfo; programs: ProgramSummary[]; counties: County[]; prefill: DonatePrefill }) {
  const router = useRouter()
  const amounts = site.giving.amounts.length ? site.giving.amounts : [500, 1000, 2500, 5000]
  const methods = useMemo(
    () => ([site.giving.mpesa && "M-Pesa", site.giving.card && "Card", site.giving.paypal && "PayPal"].filter(Boolean) as Method[]),
    [site.giving],
  )
  const [frequency, setFrequency] = useState<"One-time" | "Monthly">(prefill.frequency ?? "One-time")
  const [method, setMethod] = useState<Method | null>(prefill.method && methods.includes(prefill.method) ? prefill.method : methods[0] ?? null)
  const [amount, setAmount] = useState<number>(prefill.amount ?? amounts[1] ?? amounts[0])
  const [custom, setCustom] = useState(prefill.amount && !amounts.includes(prefill.amount) ? String(prefill.amount) : "")
  const [designation, setDesignation] = useState(prefill.program ? `program:${prefill.program}` : prefill.county ? `county:${prefill.county}` : "")
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [waiting, setWaiting] = useState<{ reference: string; tries: number } | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const currency = method === "PayPal" ? "USD" : "KES"
  const value = custom ? Number(custom) : amount
  const usd = method === "PayPal" ? Math.max(1, Math.round((value / (site.giving.usd_rate || 129)) * 100) / 100) : null
  const shown = currency === "USD" ? `USD ${usd?.toFixed(2)}` : `KES ${Number(value || 0).toLocaleString("en-KE")}`

  useEffect(() => () => { if (timer.current) clearTimeout(timer.current) }, [])

  useEffect(() => {
    if (!waiting) return
    timer.current = setTimeout(async () => {
      const status = await donationStatus(waiting.reference)
      if (status?.status === "Successful") return router.push(`/donate/thank-you?ref=${waiting.reference}`)
      if (status?.status === "Failed" || status?.status === "Abandoned") {
        setWaiting(null)
        setError(status.message ? `The payment didn't go through: ${status.message}` : "The payment didn't go through. Please try again.")
        return
      }
      if (waiting.tries >= POLL_LIMIT) return router.push(`/donate/thank-you?ref=${waiting.reference}`)
      setWaiting({ ...waiting, tries: waiting.tries + 1 })
    }, POLL_MS)
  }, [waiting, router])

  async function submit(form: FormData) {
    if (!method) return
    setError(null)
    setBusy(true)
    const [kind, target] = designation.split(":")
    const result = await startDonation({
      method,
      frequency,
      amount: currency === "USD" ? usd : value,
      full_name: form.get("full_name"),
      email: form.get("email"),
      phone: form.get("phone"),
      anonymous: form.get("anonymous") ? 1 : 0,
      consent: form.get("consent") ? 1 : 0,
      designation: kind === "program" ? "Program" : kind === "county" ? "County" : "Most needed",
      program: kind === "program" ? target : undefined,
      county: kind === "county" ? target : undefined,
      gift_token: prefill.giftToken,
      website: form.get("website"),
    })
    setBusy(false)
    if (!result.ok || !result.reference) return setError(result.error ?? "The payment could not be started.")
    if (result.redirect_url) return window.location.assign(result.redirect_url)
    setWaiting({ reference: result.reference, tries: 0 })
  }

  if (!methods.length)
    return (
      <div className="card p-8">
        <p className="font-display text-xl font-extrabold text-navy">Online giving opens soon</p>
        <p className="mt-3 text-muted">We’re finishing setting up M-Pesa and card payments. In the meantime, please <Link href="/contact" className="font-semibold text-green underline">contact us</Link> to give.</p>
      </div>
    )

  if (waiting)
    return (
      <div className="card p-10 text-center" role="status" aria-live="polite">
        <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-full border-[6px] border-mint border-t-green motion-safe:animate-spin" />
        <h2 className="mt-6 text-2xl font-extrabold">Check your phone</h2>
        <p className="mx-auto mt-3 max-w-sm text-muted">
          An M-Pesa prompt for <b className="text-navy">{shown}</b> is on its way. Enter your M-Pesa PIN to complete your gift. This page updates by itself.
        </p>
        <button type="button" className="mt-6 text-sm font-bold text-green underline" onClick={() => { setWaiting(null); setError(null) }}>
          Didn’t get a prompt? Try again
        </button>
      </div>
    )

  return (
    <form action={submit} className="card relative p-6 shadow-[0_24px_60px_-30px_rgba(15,47,87,.45)] sm:p-8">
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <input type="text" name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <div className="grid grid-cols-2 bg-canvas p-1" role="radiogroup" aria-label="How often">
        {(["One-time", "Monthly"] as const).map((f) => (
          <button key={f} type="button" role="radio" aria-checked={frequency === f} onClick={() => {
              setFrequency(f)
              // PayPal can't repeat monthly, so a monthly gift moves to the next method on offer.
              if (f === "Monthly" && method === "PayPal") setMethod(methods.find((m) => m !== "PayPal") ?? null)
            }}
            className={cn("py-3 font-display text-sm font-bold", frequency === f ? "bg-navy text-white" : "text-muted")}>
            {f === "One-time" ? "Give once" : "Give monthly"}
          </button>
        ))}
      </div>

      <p className="label mt-6">Choose an amount (KES)</p>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {amounts.map((a) => (
          <button key={a} type="button" onClick={() => { setAmount(a); setCustom("") }}
            className={cn("border-[1.5px] py-3 font-display font-bold", !custom && amount === a ? "border-green bg-mint text-green" : "border-[#cfd7e1] text-ink hover:border-green")}>
            {a.toLocaleString("en-KE")}
          </button>
        ))}
      </div>
      <label className="sr-only" htmlFor="d-other">Other amount in KES</label>
      <input id="d-other" inputMode="numeric" value={custom} onChange={(e) => setCustom(e.target.value.replace(/\D/g, "").slice(0, 7))} placeholder="Other amount" className="field mt-2" />

      <label className="label mt-5" htmlFor="d-for">Direct my gift to</label>
      <select id="d-for" value={designation} onChange={(e) => setDesignation(e.target.value)} className="field">
        <option value="">Where it’s needed most</option>
        <optgroup label="A program">
          {programs.map((p) => <option key={p.slug} value={`program:${p.slug}`}>{p.title}</option>)}
        </optgroup>
        <optgroup label="A county">
          {counties.map((c) => <option key={c.slug} value={`county:${c.name}`}>{c.name}</option>)}
        </optgroup>
      </select>

      <p className="label mt-5">Pay with</p>
      <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Payment method">
        {methods.map((m) => {
          const disabled = m === "PayPal" && frequency === "Monthly"
          return (
            <button key={m} type="button" role="radio" aria-checked={method === m} disabled={disabled} onClick={() => setMethod(m)}
              className={cn("flex items-center justify-center gap-2 border-[1.5px] py-3 text-sm font-bold disabled:opacity-40",
                method === m ? "border-2 border-green text-green" : "border-[#cfd7e1] text-ink")}>
              {m === "M-Pesa" && <Smartphone size={16} />}{m === "Card" && <CreditCard size={16} />}{m === "PayPal" ? <i>PayPal</i> : m}
            </button>
          )
        })}
      </div>
      {method === "PayPal" && <p className="mt-2 text-xs text-muted">PayPal gifts are in US dollars: about {shown} at today’s rate.</p>}

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="d-name">Full name</label>
          <input id="d-name" name="full_name" autoComplete="name" defaultValue={prefill.firstName ?? ""} className="field" />
        </div>
        <div>
          <label className="label" htmlFor="d-email">Email {method === "M-Pesa" && frequency === "One-time" ? "(for your receipt, optional)" : "(for your receipt)"}</label>
          <input id="d-email" name="email" type="email" autoComplete="email" required={method !== "M-Pesa" || frequency === "Monthly"} className="field" />
        </div>
      </div>
      {method === "M-Pesa" && (
        <div className="mt-4">
          <label className="label" htmlFor="d-phone">M-Pesa phone number</label>
          <input id="d-phone" name="phone" type="tel" required placeholder="0712 345 678" autoComplete="tel" className="field" />
        </div>
      )}
      {frequency === "Monthly" && (
        <p className="mt-3 bg-cream px-4 py-3 text-xs leading-5 text-ink">
          {method === "Card" ? "Your card will be charged automatically each month. Cancel any time from the link in your receipt." : "M-Pesa can’t charge automatically, so we’ll email you a reminder each month with a one-tap link to give."}
        </p>
      )}
      <label className="mt-4 flex items-center gap-3 text-sm text-muted">
        <input type="checkbox" name="anonymous" value="1" className="h-[18px] w-[18px] accent-green" /> Give anonymously
      </label>
      <label className="mt-3 flex items-start gap-3 text-[0.8125rem] leading-5 text-muted">
        <input type="checkbox" name="consent" value="1" required className="mt-0.5 h-[18px] w-[18px] shrink-0 accent-green" />
        <span>I agree to my details being used to process this donation and send a receipt. <Link href="/privacy" className="underline">Privacy policy</Link></span>
      </label>

      {error && <p role="alert" className="mt-4 border-l-4 border-[#c0392b] bg-rose px-4 py-3 text-sm text-[#8e2a20]">{error}</p>}
      <button type="submit" disabled={busy || !method || !(value > 0)} className="btn-gold mt-6 w-full py-4 text-base">
        {busy ? <><Loader2 size={18} className="animate-spin" /> Starting…</> : <>Donate {shown}{frequency === "Monthly" ? " a month" : ""}</>}
      </button>
      <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-xs text-[#8a94a3]">
        <ShieldCheck size={14} /> {method === "M-Pesa" ? "You’ll get an M-Pesa prompt on your phone." : method === "PayPal" ? "You’ll finish on PayPal’s secure page." : "You’ll enter your card on Paystack’s secure page."} We never see card details.
      </p>
    </form>
  )
}
