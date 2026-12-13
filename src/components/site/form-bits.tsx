"use client"

import { useFormStatus } from "react-dom"
import { Loader2 } from "lucide-react"
import { cn } from "@/lib/format"

export function SubmitButton({ children, className = "btn-green", pendingText = "Sending…" }: { children: React.ReactNode; className?: string; pendingText?: string }) {
  const { pending } = useFormStatus()
  return (
    <button type="submit" disabled={pending} className={className}>
      {pending ? (
        <>
          <Loader2 size={16} className="animate-spin" /> {pendingText}
        </>
      ) : (
        children
      )}
    </button>
  )
}

/** Hidden from people, irresistible to bots. Anything typed here makes the server refuse the form. */
export function Honeypot() {
  return (
    <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
      <label>
        Leave this empty
        <input type="text" name="website" tabIndex={-1} autoComplete="off" defaultValue="" />
      </label>
    </div>
  )
}

export function Consent({ children, name = "consent", light = false }: { children: React.ReactNode; name?: string; light?: boolean }) {
  return (
    <label className={cn("flex items-start gap-3 text-[0.8125rem] leading-5", light ? "text-white/80" : "text-muted")}>
      <input type="checkbox" name={name} value="1" required className="mt-0.5 h-[18px] w-[18px] shrink-0 accent-green" />
      <span>{children}</span>
    </label>
  )
}

export function FormMessage({ state }: { state: { ok: boolean; error?: string; message?: string } | null }) {
  if (!state) return null
  if (state.error) return <p role="alert" className="border-l-4 border-[#c0392b] bg-rose px-4 py-3 text-sm text-[#8e2a20]">{state.error}</p>
  if (state.ok && state.message) return <p role="status" className="border-l-4 border-green bg-mint px-4 py-3 text-sm text-green-dark">{state.message}</p>
  return null
}
