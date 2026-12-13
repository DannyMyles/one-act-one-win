"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { Copy, Plus, Trash2 } from "lucide-react"
import { saveSettings } from "@/lib/actions/admin"
import { cn } from "@/lib/format"

type Values = Record<string, unknown> & { impact_figures: { label: string; value: string; verified: number }[]; secrets_set: Record<string, boolean>; paystack_webhook: string }

export function SettingsForm({ initial }: { initial: Values }) {
  const router = useRouter()
  const [v, setV] = useState<Values>(initial)
  const [secrets, setSecrets] = useState({ paystack_secret_key: "", paypal_client_secret: "" })
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null)
  const [pending, start] = useTransition()
  const set = (k: string, value: unknown) => setV((x) => ({ ...x, [k]: value }))
  const text = (k: string, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div>
      <label className="label" htmlFor={k}>{label}</label>
      <input id={k} value={(v[k] as string) ?? ""} onChange={(e) => set(k, e.target.value)} className="field" {...props} />
    </div>
  )
  const check = (k: string, label: string) => (
    <label className="flex items-center gap-3 text-sm"><input type="checkbox" checked={Boolean(Number(v[k] ?? 0))} onChange={(e) => set(k, e.target.checked ? 1 : 0)} className="h-[18px] w-[18px] accent-green" />{label}</label>
  )
  const secret = (k: keyof typeof secrets, label: string) => (
    <div>
      <label className="label" htmlFor={k}>{label}</label>
      <input id={k} type="password" autoComplete="off" value={secrets[k]} onChange={(e) => setSecrets((s) => ({ ...s, [k]: e.target.value }))} placeholder={v.secrets_set[k] ? "Saved. Type a new one to replace it." : "Not set"} className="field" />
    </div>
  )

  function save(event: React.FormEvent) {
    event.preventDefault()
    start(async () => {
      const rest: Record<string, unknown> = { ...v }
      delete rest.secrets_set
      delete rest.paystack_webhook
      delete rest.email_ready
      const result = await saveSettings({ ...rest, ...Object.fromEntries(Object.entries(secrets).filter(([, x]) => x)) })
      setMessage({ ok: result.ok, text: result.ok ? result.message ?? "Saved." : result.error ?? "Not saved." })
      if (result.ok) { setSecrets({ paystack_secret_key: "", paypal_client_secret: "" }); router.refresh() }
    })
  }

  const section = "card grid gap-4 p-6 sm:grid-cols-2"
  return (
    <form onSubmit={save} className="space-y-5">
      <section className={section}>
        <h2 className="font-display text-lg font-bold sm:col-span-2">Organisation</h2>
        {text("organisation_name", "Name")}
        {text("registration_number", "Registration certificate no.")}
        {text("registration_date", "Registration date", { type: "date" })}
        {text("tagline", "Tagline")}
        {text("contact_email", "Public email", { type: "email" })}
        {text("contact_phone", "Public phone")}
        {text("whatsapp_number", "WhatsApp number (shows the chat button), e.g. 254712345678")}
        {text("office_address", "Office address")}
        {text("office_hours", "Office hours")}
        {text("facebook_url", "Facebook link")}
        {text("instagram_url", "Instagram link")}
        {text("x_url", "X link")}
        {text("tiktok_url", "TikTok link")}
      </section>

      <section className={section}>
        <h2 className="font-display text-lg font-bold sm:col-span-2">Giving</h2>
        {text("suggested_amounts", "Suggested amounts (KES, comma separated)")}
        {text("usd_rate", "Shillings per US dollar", { type: "number", step: "0.01" })}
        <div className="sm:col-span-2">{check("tax_deductible", "Donations are tax-deductible (tick only with a KRA exemption certificate)")}</div>
        {text("site_url", "Website address (for payment return links)")}
      </section>

      <section className={section} id="security">
        <div className="sm:col-span-2">
          <h2 className="font-display text-lg font-bold">Security</h2>
          <p className="mt-1 text-sm text-muted">Administrators can change payment keys and see every record, so their accounts matter most. With this on, each administrator must set up two-step sign-in (a code from a phone app) before they can use the portal. Set up your own first, under Your account.</p>
        </div>
        <div className="sm:col-span-2">{check("two_step_required", "Require two-step sign-in for administrators")}</div>
      </section>

      <section className={section} id="analytics">
        <div className="sm:col-span-2">
          <h2 className="font-display text-lg font-bold">Website analytics</h2>
          <p className="mt-1 text-sm text-muted">Optional. With a Google Analytics ID set, visitors are asked first, and analytics only runs if they accept. Leave it empty for no analytics. (Visitors are still asked about cookies, because the Google map sets its own.)</p>
        </div>
        {text("analytics_id", "Google Analytics measurement ID", { placeholder: "G-XXXXXXXXXX" })}
      </section>

      <section className={section} id="emails">
        <div className="sm:col-span-2">
          <h2 className="font-display text-lg font-bold">Emails</h2>
          <p className="mt-1 text-sm text-muted">Receipts, reminders, staff invitations and alerts all go out from the Foundation’s own address, never from anyone else’s on this server.</p>
        </div>
        <div className="sm:col-span-2">
          {text("email_sender", "Send all emails from", { type: "email", placeholder: "info@oneactonewin.org" })}
          <p className={`mt-2 flex items-start gap-2 text-sm ${v.email_ready ? "text-green" : "text-gold-dark"}`} role="status">
            {v.email_ready
              ? "Ready. Emails are being sent from this address."
              : "Not sending yet. Your system administrator first adds this address in Frappe Desk as an Email Account with outgoing mail on (not the site’s default account). Then enter it here and save. Until then no receipts, reminders or invitations are sent."}
          </p>
        </div>
        {text("receipt_sender_name", "Name shown as the sender")}
        <div />
        {text("finance_email", "Send donation alerts to", { type: "email" })}
        {text("notify_email", "Send volunteer and enquiry alerts to", { type: "email" })}
        <div className="sm:col-span-2">
          <label className="label" htmlFor="receipt_footer">Receipt footer</label>
          <textarea id="receipt_footer" rows={2} value={(v.receipt_footer as string) ?? ""} onChange={(e) => set("receipt_footer", e.target.value)} className="field" />
        </div>
      </section>

      <section className={section}>
        <h2 className="font-display text-lg font-bold sm:col-span-2">Paystack (M-Pesa and cards)</h2>
        <div className="flex flex-wrap gap-6 sm:col-span-2">{check("paystack_enabled", "Paystack switched on")}{check("mpesa_enabled", "Offer M-Pesa")}{check("cards_enabled", "Offer cards")}</div>
        {text("paystack_public_key", "Public key")}
        {secret("paystack_secret_key", "Secret key")}
        <div className="sm:col-span-2">
          <p className="label">Webhook address (paste into Paystack → Settings → API keys &amp; webhooks)</p>
          <div className="flex gap-2"><code className="field overflow-x-auto bg-canvas py-2.5 text-xs">{v.paystack_webhook}</code>
            <button type="button" className="btn-outline btn-sm" onClick={() => navigator.clipboard.writeText(v.paystack_webhook)}><Copy size={14} /> Copy</button></div>
        </div>
      </section>

      <section className={section}>
        <h2 className="font-display text-lg font-bold sm:col-span-2">PayPal (donors abroad)</h2>
        <div className="sm:col-span-2">{check("paypal_enabled", "PayPal switched on")}</div>
        <div>
          <label className="label" htmlFor="paypal_mode">Mode</label>
          <select id="paypal_mode" value={(v.paypal_mode as string) ?? "Sandbox"} onChange={(e) => set("paypal_mode", e.target.value)} className="field"><option>Sandbox</option><option>Live</option></select>
        </div>
        {text("paypal_client_id", "Client ID")}
        {secret("paypal_client_secret", "Client secret")}
      </section>

      <section className="card p-6">
        <h2 className="font-display text-lg font-bold">Impact figures</h2>
        <p className="mt-1 text-sm text-muted">Shown on the home page only when ticked as verified. Never publish a figure you can’t stand behind.</p>
        <div className="mt-4 space-y-2">
          {v.impact_figures.map((row, i) => (
            <div key={i} className="grid items-center gap-2 border border-line p-3 sm:grid-cols-[1fr_160px_auto_auto]">
              <input aria-label="Label" placeholder="e.g. people reached" value={row.label} onChange={(e) => set("impact_figures", v.impact_figures.map((r, j) => (j === i ? { ...r, label: e.target.value } : r)))} className="field py-2 text-sm" />
              <input aria-label="Value" placeholder="e.g. 1,200" value={row.value} onChange={(e) => set("impact_figures", v.impact_figures.map((r, j) => (j === i ? { ...r, value: e.target.value } : r)))} className="field py-2 text-sm" />
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={Boolean(row.verified)} onChange={(e) => set("impact_figures", v.impact_figures.map((r, j) => (j === i ? { ...r, verified: e.target.checked ? 1 : 0 } : r)))} className="accent-green" /> Verified</label>
              <button type="button" aria-label="Remove" onClick={() => set("impact_figures", v.impact_figures.filter((_, j) => j !== i))} className="px-2 text-[#c0392b]"><Trash2 size={16} /></button>
            </div>
          ))}
        </div>
        <button type="button" onClick={() => set("impact_figures", [...v.impact_figures, { label: "", value: "", verified: 0 }])} className="mt-3 flex items-center gap-1.5 text-sm font-semibold text-green"><Plus size={15} /> Add figure</button>
      </section>

      <div className="sticky bottom-0 -mx-4 flex items-center justify-end gap-4 border-t border-line bg-white/95 px-4 py-3 sm:-mx-8 sm:px-8">
        {message && <p role="status" className={cn("text-sm font-semibold", message.ok ? "text-green" : "text-[#c0392b]")}>{message.text}</p>}
        <button type="submit" disabled={pending} className="btn-green">{pending ? "Saving…" : "Save settings"}</button>
      </div>
    </form>
  )
}
