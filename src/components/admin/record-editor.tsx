"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { updateRecord } from "@/lib/actions/admin"

/** Status and private notes for a volunteer application or an enquiry, saved in place. */
export function RecordEditor({ kind, name, status, statuses, notes }: { kind: string; name: string; status: string; statuses: string[]; notes?: string | null }) {
  const router = useRouter()
  const [value, setValue] = useState(status)
  const [text, setText] = useState(notes ?? "")
  const [message, setMessage] = useState<string | null>(null)
  const [pending, start] = useTransition()
  const dirty = value !== status || text !== (notes ?? "")
  return (
    <div className="space-y-2">
      <select aria-label="Status" value={value} onChange={(e) => setValue(e.target.value)} className="field py-2 text-sm">
        {statuses.map((s) => <option key={s}>{s}</option>)}
      </select>
      {notes !== undefined && (
        <textarea aria-label="Internal notes" value={text} onChange={(e) => setText(e.target.value)} rows={2} placeholder="Internal notes" className="field py-2 text-sm" />
      )}
      {dirty && (
        <button type="button" disabled={pending} className="btn-green btn-sm" onClick={() => start(async () => {
          const result = await updateRecord(kind, name, notes !== undefined ? { status: value, notes: text } : { status: value })
          setMessage(result.ok ? "Saved" : result.error ?? "Not saved")
          if (result.ok) router.refresh()
        })}>
          {pending ? "Saving…" : "Save"}
        </button>
      )}
      {message && <p className="text-xs text-muted">{message}</p>}
    </div>
  )
}
