"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { Trash2 } from "lucide-react"
import { eraseData } from "@/lib/actions/admin"

/** Erasure is permanent, so the administrator types the email or phone number again to confirm. */
export function ErasePerson({ query, total }: { query: string; total: number }) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [confirm, setConfirm] = useState("")
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null)
  const [pending, start] = useTransition()

  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className="inline-flex items-center gap-2 border border-[#c0392b] px-4 py-2 text-sm font-bold text-[#c0392b] hover:bg-rose">
        <Trash2 size={16} /> Erase this person’s data…
      </button>
    )
  }

  return (
    <div className="border border-[#c0392b]/50 bg-rose/50 p-5">
      <p className="font-semibold text-[#a93226]">This can’t be undone.</p>
      <p className="mt-1 text-sm text-ink">
        {total} {total === 1 ? "record" : "records"} will be anonymised or deleted as listed above. To confirm, type <b className="font-mono">{query}</b> again.
      </p>
      <label htmlFor="confirm-erase" className="sr-only">Type the email or phone number again</label>
      <input id="confirm-erase" value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="off" className="field mt-3 max-w-md" placeholder={query} />
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <button
          type="button"
          disabled={pending || !confirm.trim()}
          onClick={() => start(async () => {
            const r = await eraseData(query, confirm)
            if (r.ok) {
              // The records are gone, so the page shows the "erased" view; the log below lists what was done.
              router.replace(`/admin/privacy?erased=${encodeURIComponent(query)}`)
              return
            }
            setResult({ ok: false, text: r.error ?? "Not erased." })
          })}
          className="inline-flex items-center gap-2 bg-[#c0392b] px-4 py-2 text-sm font-bold text-white hover:bg-[#a93226] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Trash2 size={16} /> {pending ? "Erasing…" : "Erase permanently"}
        </button>
        <button type="button" onClick={() => { setOpen(false); setConfirm("") }} className="text-sm font-semibold text-muted hover:text-navy">Cancel</button>
        {result && !result.ok && <span role="alert" className="text-sm font-semibold text-[#c0392b]">{result.text}</span>}
      </div>
    </div>
  )
}
