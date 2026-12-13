"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { CheckCircle2, Loader2, XCircle } from "lucide-react"
import { capturePaypal, donationStatus } from "@/lib/actions/public"
import type { DonationStatus } from "@/lib/types"
import { money } from "@/lib/format"

export function ThankYou({ reference, paypalOrder }: { reference: string; paypalOrder?: string }) {
  const [status, setStatus] = useState<DonationStatus | null>(null)
  const [tries, setTries] = useState(0)

  useEffect(() => {
    let cancelled = false
    const run = async () => {
      const next = paypalOrder && tries === 0 ? await capturePaypal(reference, paypalOrder) : await donationStatus(reference)
      if (cancelled) return
      setStatus(next)
      if (next?.status === "Pending" && tries < 40) setTimeout(() => !cancelled && setTries((t) => t + 1), 3000)
    }
    run()
    return () => { cancelled = true }
  }, [reference, paypalOrder, tries])

  if (!status || status.status === "Pending")
    return (
      <div className="text-center" role="status" aria-live="polite">
        <Loader2 size={56} className="mx-auto animate-spin text-green" />
        <h1 className="mt-6 text-3xl font-extrabold">Confirming your gift…</h1>
        <p className="mt-3 text-muted">This usually takes a few seconds.</p>
        {tries >= 40 && <p className="mt-4 text-sm text-muted">Still waiting. If you completed the payment, your receipt will arrive by email shortly.</p>}
      </div>
    )

  if (status.status !== "Successful")
    return (
      <div className="text-center">
        <XCircle size={64} className="mx-auto text-[#c0392b]" />
        <h1 className="mt-6 text-3xl font-extrabold">Your gift didn’t go through</h1>
        <p className="mx-auto mt-3 max-w-md text-muted">{status.message ?? "No money was taken. Please try again."}</p>
        <Link href="/donate" className="btn-gold mt-8">Try again</Link>
      </div>
    )

  return (
    <div className="text-center">
      <span className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-green text-white"><CheckCircle2 size={48} /></span>
      <h1 className="mt-6 text-4xl font-extrabold">Asante{status.first_name ? `, ${status.first_name}` : ""}!</h1>
      <p className="mx-auto mt-4 max-w-lg text-lg text-muted">
        Your gift of <b className="text-navy">{money(status.amount, status.currency)}</b>{status.frequency === "Monthly" ? " a month" : ""} has been received. A receipt is on its way to your email.
      </p>
      <p className="mt-4 font-display text-lg font-semibold italic text-green">One act. One win.</p>
      <dl className="card mx-auto mt-8 max-w-md divide-y divide-line text-left text-sm">
        <div className="flex justify-between p-4"><dt className="text-muted">Method</dt><dd className="font-bold">{status.method}</dd></div>
        <div className="flex justify-between p-4"><dt className="text-muted">Directed to</dt><dd className="font-bold">{status.designation}</dd></div>
        {status.receipt_reference && <div className="flex justify-between p-4"><dt className="text-muted">Reference</dt><dd className="font-bold">{status.receipt_reference}</dd></div>}
      </dl>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/news" className="btn-outline">See your impact</Link>
        <a href={`https://wa.me/?text=${encodeURIComponent("I just gave to One Act One Win Foundation. Join me!")}`} className="btn-green" target="_blank" rel="noopener noreferrer">Share on WhatsApp</a>
      </div>
    </div>
  )
}
