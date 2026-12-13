"use client"

import { useActionState } from "react"
import Link from "next/link"
import { submitEnquiry, type FormState } from "@/lib/actions/public"
import { Consent, FormMessage, Honeypot, SubmitButton } from "./form-bits"

export function ContactForm() {
  const [state, action] = useActionState<FormState | null, FormData>(submitEnquiry, null)
  if (state?.ok) return <div className="card p-8"><FormMessage state={state} /></div>
  return (
    <form action={action} className="card relative space-y-4 p-7">
      <Honeypot />
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="c-name">Name</label>
          <input id="c-name" name="full_name" required autoComplete="name" className="field" />
        </div>
        <div>
          <label className="label" htmlFor="c-email">Email</label>
          <input id="c-email" name="email" type="email" required autoComplete="email" className="field" />
        </div>
      </div>
      <div>
        <label className="label" htmlFor="c-topic">I’m getting in touch about</label>
        <select id="c-topic" name="topic" className="field" defaultValue="General">
          {["General", "Partnership", "Media", "Volunteering", "Donations"].map((t) => <option key={t}>{t}</option>)}
        </select>
      </div>
      <div>
        <label className="label" htmlFor="c-msg">Message</label>
        <textarea id="c-msg" name="message" required rows={6} className="field" />
      </div>
      <Consent>
        I agree to the Foundation using my details to reply. <Link href="/privacy" className="underline">Privacy policy</Link>
      </Consent>
      <FormMessage state={state} />
      <SubmitButton className="btn-green w-full">Send message</SubmitButton>
    </form>
  )
}
