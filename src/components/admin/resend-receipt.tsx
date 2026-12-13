"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { Mail } from "lucide-react"
import { resendReceipt } from "@/lib/actions/admin"

export function ResendReceipt({ reference, compact = false }: { reference: string; compact?: boolean }) {
  const router = useRouter()
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null)
  const [pending, start] = useTransition()
  return (
    <span className="inline-flex flex-col items-end gap-1">
      <button
        type="button"
        disabled={pending}
        onClick={() => start(async () => {
          const r = await resendReceipt(reference)
          setResult({ ok: r.ok, text: r.ok ? r.message ?? "Sent." : r.error ?? "Not sent." })
          if (r.ok) router.refresh()
        })}
        className={compact ? "inline-flex items-center gap-1.5 text-xs font-semibold text-green hover:underline disabled:opacity-50" : "btn-outline btn-sm"}
      >
        <Mail size={compact ? 13 : 15} /> {pending ? "Sending…" : "Resend receipt"}
      </button>
      {result && <span role="status" className={`max-w-xs text-right text-xs ${result.ok ? "text-green" : "text-[#c0392b]"}`}>{result.text}</span>}
    </span>
  )
}
