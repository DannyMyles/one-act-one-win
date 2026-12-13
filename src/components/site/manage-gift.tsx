"use client"

import { useState } from "react"
import Link from "next/link"
import { cancelMonthlyGift } from "@/lib/actions/public"
import type { MonthlyGift } from "@/lib/types"
import { longDate, money } from "@/lib/format"

export function ManageGift({ token, gift: initial }: { token: string; gift: MonthlyGift }) {
  const [gift, setGift] = useState(initial)
  const [busy, setBusy] = useState(false)
  const cancelled = gift.status === "Cancelled"
  return (
    <div className="card p-8">
      <h1 className="text-3xl font-extrabold">Your monthly gift</h1>
      <p className="mt-2 text-muted">Hello {gift.first_name}. Thank you for giving every month.</p>
      <dl className="mt-6 divide-y divide-line border-y border-line text-sm">
        <div className="flex justify-between py-3"><dt className="text-muted">Amount</dt><dd className="font-bold">{money(gift.amount, gift.currency)} a month</dd></div>
        <div className="flex justify-between py-3"><dt className="text-muted">Method</dt><dd className="font-bold">{gift.method}</dd></div>
        <div className="flex justify-between py-3"><dt className="text-muted">Status</dt><dd className="font-bold">{gift.status}</dd></div>
        {!cancelled && gift.next_due && <div className="flex justify-between py-3"><dt className="text-muted">Next due</dt><dd className="font-bold">{longDate(gift.next_due)}</dd></div>}
      </dl>
      {cancelled ? (
        <p className="mt-6 border-l-4 border-green bg-mint px-4 py-3 text-sm">Your monthly gift is cancelled. No further charges or reminders will be sent. Thank you for everything you gave.</p>
      ) : (
        <div className="mt-6 flex flex-wrap gap-3">
          {gift.method === "M-Pesa" && <Link href={`/donate?gift=${token}`} className="btn-gold">Give this month’s gift</Link>}
          <button type="button" disabled={busy} className="btn-outline" onClick={async () => {
            if (!confirm("Cancel your monthly gift?")) return
            setBusy(true)
            const next = await cancelMonthlyGift(token)
            setBusy(false)
            if (next) setGift(next)
          }}>
            {busy ? "Cancelling…" : "Cancel my monthly gift"}
          </button>
        </div>
      )}
    </div>
  )
}
