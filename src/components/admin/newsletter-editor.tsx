"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { Eye, Send, TestTube2, Trash2 } from "lucide-react"
import { RichText } from "./rich-text"
import { Badge } from "./ui"
import { deleteNewsletter, saveNewsletter, sendNewsletter, testNewsletter } from "@/lib/actions/admin"
import { shortDate } from "@/lib/format"
import type { NewsletterDoc } from "@/app/admin/(portal)/newsletters/[name]/page"

export function NewsletterEditor({ doc, audience }: { doc: NewsletterDoc | null; audience: number }) {
  const router = useRouter()
  const [subject, setSubject] = useState(doc?.subject ?? "")
  const [body, setBody] = useState(doc?.body ?? "")
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null)
  const [confirming, setConfirming] = useState(false)
  const [pending, start] = useTransition()
  const sent = doc && doc.status !== "Draft"
  const dirty = !doc || subject !== doc.subject || body !== (doc.body ?? "")
  const say = (r: { ok: boolean; message?: string; error?: string }) => setMessage({ ok: r.ok, text: r.ok ? r.message ?? "Done." : r.error ?? "Something went wrong." })

  if (sent) {
    return (
      <div className="grid gap-6 xl:grid-cols-[1fr_320px]">
        <Preview html={doc.html} />
        <aside className="card h-max p-6 text-sm">
          <dl className="space-y-3">
            <div><dt className="text-muted">Status</dt><dd className="mt-1"><Badge>{doc.status}</Badge></dd></div>
            <div><dt className="text-muted">Sent</dt><dd className="font-semibold">{doc.sent_on ? shortDate(doc.sent_on) : "—"} by {doc.sent_by}</dd></div>
            <div><dt className="text-muted">Recipients</dt><dd className="font-semibold">{doc.recipients}</dd></div>
          </dl>
        </aside>
      </div>
    )
  }

  const save = () => start(async () => {
    const r = await saveNewsletter({ subject, body }, doc?.name)
    say(r)
    if (r.ok && !doc && r.name) router.replace(`/admin/newsletters/${encodeURIComponent(r.name)}`)
    else if (r.ok) router.refresh()
  })

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
      <div className="space-y-6">
        <div className="card space-y-4 p-6">
          <div>
            <label className="label" htmlFor="nl-subject">Subject</label>
            <input id="nl-subject" value={subject} onChange={(e) => setSubject(e.target.value)} maxLength={140} className="field" placeholder="e.g. December: a health day in Kisii" />
          </div>
          <div>
            <span className="label">Message</span>
            <RichText label="Message" value={body} onChange={setBody} />
            <p className="mt-1.5 text-xs text-muted">The Foundation’s name goes at the top, and an unsubscribe link at the bottom, automatically.</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button type="button" onClick={save} disabled={pending || !subject.trim() || !dirty} className="btn-green btn-sm disabled:opacity-50">{pending ? "Saving…" : "Save draft"}</button>
            {doc && <button type="button" onClick={() => confirm("Delete this draft?") && start(async () => say(await deleteNewsletter(doc.name)))} className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#c0392b] hover:underline"><Trash2 size={15} /> Delete draft</button>}
            {dirty && doc && <span className="text-xs text-gold-dark">Unsaved changes: save to update the preview and before sending.</span>}
          </div>
        </div>
        {doc && <Preview html={doc.html} />}
      </div>
      <aside className="space-y-4">
        <div className="card p-6">
          <h2 className="font-display text-lg font-bold">Send</h2>
          {!doc ? (
            <p className="mt-2 text-sm text-muted">Save the draft first.</p>
          ) : !doc.email_ready ? (
            <p className="mt-2 bg-cream px-3 py-2 text-sm text-gold-dark">Sending needs the Foundation’s sending address (Site &amp; payments › Emails).</p>
          ) : (
            <div className="mt-3 space-y-3">
              <button type="button" disabled={pending || dirty} onClick={() => start(async () => say(await testNewsletter(doc.name)))} className="btn-outline btn-sm w-full disabled:opacity-50"><TestTube2 size={15} /> Send me a test</button>
              {!confirming ? (
                <button type="button" disabled={pending || dirty || audience === 0} onClick={() => setConfirming(true)} className="btn-green btn-sm w-full disabled:opacity-50"><Send size={15} /> Send to {audience} {audience === 1 ? "subscriber" : "subscribers"}…</button>
              ) : (
                <div className="border border-gold/60 bg-cream p-3 text-sm">
                  <p className="font-semibold text-navy">Send “{doc.subject}” to {audience} {audience === 1 ? "person" : "people"} now? This can’t be undone.</p>
                  <div className="mt-3 flex gap-2">
                    <button type="button" disabled={pending} onClick={() => start(async () => { const r = await sendNewsletter(doc.name, audience); say(r); setConfirming(false); if (r.ok) router.refresh() })} className="btn-green btn-sm flex-1">{pending ? "Sending…" : "Yes, send"}</button>
                    <button type="button" onClick={() => setConfirming(false)} className="btn-outline btn-sm flex-1">Cancel</button>
                  </div>
                </div>
              )}
              {audience === 0 && <p className="text-xs text-muted">No confirmed subscribers yet.</p>}
            </div>
          )}
          {message && <p role="status" className={`mt-3 text-sm font-semibold ${message.ok ? "text-green" : "text-[#c0392b]"}`}>{message.text}</p>}
        </div>
      </aside>
    </div>
  )
}

function Preview({ html }: { html: string }) {
  return (
    <div className="card overflow-hidden">
      <p className="flex items-center gap-2 border-b border-line bg-canvas px-5 py-3 text-sm font-semibold text-navy"><Eye size={15} /> How it looks in the inbox</p>
      <iframe title="Newsletter preview" sandbox="" srcDoc={`<!doctype html><meta charset="utf-8"><body style="margin:24px">${html}</body>`} className="h-[520px] w-full bg-white" />
    </div>
  )
}
