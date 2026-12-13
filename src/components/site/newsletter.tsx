"use client"

import { useActionState } from "react"
import Link from "next/link"
import { subscribe, type FormState } from "@/lib/actions/public"
import { Consent, FormMessage, Honeypot, SubmitButton } from "./form-bits"

export function Newsletter({ light = false }: { light?: boolean }) {
  const [state, action] = useActionState<FormState | null, FormData>(subscribe, null)
  if (state?.ok) return <FormMessage state={state} />
  return (
    <form action={action} className="relative space-y-3">
      <Honeypot />
      <div className="flex gap-2">
        <label className="sr-only" htmlFor={`nl-${light}`}>Email address</label>
        <input id={`nl-${light}`} name="email" type="email" required placeholder="Your email address" className={light ? "field border-white/25 bg-white/10 text-white placeholder:text-white/50" : "field"} />
        <SubmitButton className="btn-gold shrink-0" pendingText="…">Subscribe</SubmitButton>
      </div>
      <Consent light={light}>
        I agree to receive the newsletter. <Link href="/privacy" className="underline">Privacy policy</Link>
      </Consent>
      <FormMessage state={state} />
    </form>
  )
}
