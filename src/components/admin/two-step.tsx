"use client"

import { useEffect, useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import QRCode from "qrcode"
import { ShieldCheck, ShieldOff } from "lucide-react"
import { confirmTwoStep, disableTwoStep, startTwoStep } from "@/lib/actions/admin"

/** Set up, or turn off, two-step sign-in for your own account. */
export function TwoStepPanel({ enabled, required }: { enabled: boolean; required: boolean }) {
  const router = useRouter()
  const [setup, setSetup] = useState<{ secret: string; uri: string } | null>(null)
  const [qr, setQr] = useState<string | null>(null)
  const [code, setCode] = useState("")
  const [password, setPassword] = useState("")
  const [codes, setCodes] = useState<string[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [pending, start] = useTransition()

  useEffect(() => {
    if (setup) QRCode.toDataURL(setup.uri, { margin: 1, width: 220 }).then(setQr).catch(() => setQr(null))
  }, [setup])

  if (codes) {
    return (
      <div className="card max-w-xl p-6">
        <p className="flex items-center gap-2 font-display text-lg font-bold text-green"><ShieldCheck size={20} /> Two-step sign-in is on</p>
        <p className="mt-2 text-sm text-ink">Keep these recovery codes somewhere safe, such as a password manager or a printed copy in a locked drawer. Each works once if you lose your phone. <b>They won’t be shown again.</b></p>
        <ul className="mt-4 grid grid-cols-2 gap-2 font-mono text-sm">{codes.map((c) => <li key={c} className="border border-line bg-canvas px-3 py-2 text-center">{c}</li>)}</ul>
        <button type="button" onClick={() => { setCodes(null); router.refresh() }} className="btn-green btn-sm mt-5">I’ve saved them</button>
      </div>
    )
  }

  if (enabled) {
    return (
      <div className="card max-w-xl p-6">
        <p className="flex items-center gap-2 font-display text-lg font-bold text-green"><ShieldCheck size={20} /> Two-step sign-in is on</p>
        <p className="mt-2 text-sm text-muted">You enter a code from your authenticator app after your password.</p>
        {required ? (
          <p className="mt-3 text-xs text-muted">It’s required for administrators, so it can’t be turned off. To move it to a new phone, ask another administrator to reset it.</p>
        ) : (
          <div className="mt-4 flex flex-wrap items-end gap-2">
            <label className="text-sm font-semibold text-navy">Your password, to turn it off
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" className="field mt-1 py-2 text-sm" />
            </label>
            <button type="button" disabled={pending || !password} onClick={() => start(async () => { const r = await disableTwoStep(password); if (r.ok) router.refresh(); else setError(r.error ?? "Not changed.") })} className="btn-outline btn-sm"><ShieldOff size={15} /> Turn off</button>
          </div>
        )}
        {error && <p role="alert" className="mt-3 text-sm font-semibold text-[#c0392b]">{error}</p>}
      </div>
    )
  }

  return (
    <div className={`card max-w-xl p-6 ${required ? "border-gold" : ""}`}>
      <p className="font-display text-lg font-bold">Two-step sign-in</p>
      {required && <p className="mt-2 bg-cream px-3 py-2 text-sm font-semibold text-gold-dark">Required for administrators: set it up to keep using the portal.</p>}
      <p className="mt-2 text-sm text-muted">After your password, you’ll also enter a 6-digit code from an app on your phone, such as Google Authenticator, Microsoft Authenticator or Authy. Someone who learns your password still can’t sign in.</p>
      {!setup ? (
        <button type="button" disabled={pending} onClick={() => start(async () => { const r = await startTwoStep(); if (r.ok && r.secret && r.uri) setSetup({ secret: r.secret, uri: r.uri }); else setError(r.error ?? "Couldn’t start.") })} className="btn-green btn-sm mt-4"><ShieldCheck size={15} /> Set up two-step sign-in</button>
      ) : (
        <div className="mt-5 grid gap-5 sm:grid-cols-[220px_1fr]">
          <div>
            {qr ? <Image src={qr} alt="QR code to scan with your authenticator app" width={220} height={220} unoptimized className="border border-line" /> : <div className="h-[220px] w-[220px] animate-pulse bg-canvas" />}
          </div>
          <div className="text-sm">
            <ol className="list-decimal space-y-1.5 pl-5">
              <li>Open your authenticator app and add an account.</li>
              <li>Scan this QR code. (Can’t scan? Enter this key: <code className="break-all bg-canvas px-1 font-mono text-xs">{setup.secret}</code>)</li>
              <li>Enter the 6-digit code it shows:</li>
            </ol>
            <div className="mt-3 flex gap-2">
              <input value={code} onChange={(e) => setCode(e.target.value)} inputMode="numeric" autoComplete="one-time-code" maxLength={6} aria-label="Code from your app" className="field w-36 py-2 text-center font-mono text-lg tracking-[0.3em]" placeholder="123456" />
              <button type="button" disabled={pending || code.length !== 6} onClick={() => start(async () => { const r = await confirmTwoStep(code); if (r.ok && r.codes) { setCodes(r.codes); setError(null) } else setError(r.error ?? "That code isn’t right.") })} className="btn-green btn-sm">Turn on</button>
            </div>
          </div>
        </div>
      )}
      {error && <p role="alert" className="mt-3 text-sm font-semibold text-[#c0392b]">{error}</p>}
    </div>
  )
}
