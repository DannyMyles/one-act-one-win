"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { Send } from "lucide-react"
import { replyTo } from "@/lib/actions/admin"

/** Write and send a reply. It goes out from the Foundation's address and is kept on the record. */
export function ReplyBox({ kind, name, to, firstName, ready, quoted }: { kind: "enquiries" | "volunteers"; name: string; to: string; firstName: string; ready: boolean; quoted: string }) {
  const router = useRouter()
  const [text, setText] = useState(`Dear ${firstName},\n\n`)
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null)
  const [pending, start] = useTransition()
  const empty = text.trim().length === 0 || text.trim() === `Dear ${firstName},`

  function send() {
    start(async () => {
      const r = await replyTo(kind, name, text)
      setResult({ ok: r.ok, text: r.ok ? r.message ?? "Sent." : r.error ?? "Not sent." })
      if (r.ok) {
        setText(`Dear ${firstName},\n\n`)
        router.refresh()
      }
    })
  }

  return (
    <div className="card p-6">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-display text-lg font-bold">Reply</h2>
        <span className="text-xs text-muted">To {to} · {quoted}</span>
      </div>
      {!ready && (
        <p className="mb-3 bg-cream px-4 py-3 text-sm text-gold-dark">
          Replies can’t be sent yet: the Foundation’s sending address isn’t set up. An administrator can do this under Site &amp; payments › Emails.
        </p>
      )}
      <label htmlFor="reply" className="sr-only">Your reply</label>
      <textarea id="reply" value={text} onChange={(e) => setText(e.target.value)} rows={9} maxLength={5000} className="field leading-7" disabled={!ready || pending} />
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <span className="text-xs text-muted">Your name and the Foundation’s name are added at the end. {5000 - text.length} characters left.</span>
        <button type="button" onClick={send} disabled={!ready || pending || empty} className="btn-green btn-sm disabled:cursor-not-allowed disabled:opacity-50">
          <Send size={15} /> {pending ? "Sending…" : "Send reply"}
        </button>
      </div>
      {result && <p role="status" className={`mt-3 text-sm font-semibold ${result.ok ? "text-green" : "text-[#c0392b]"}`}>{result.text}</p>}
    </div>
  )
}
