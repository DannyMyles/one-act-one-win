"use client"

import { useActionState } from "react"
import Link from "next/link"
import { MailCheck, MailX } from "lucide-react"
import { newsletterAction } from "@/lib/actions/public"
import { FormMessage, SubmitButton } from "./form-bits"

export function NewsletterChoice({ action, email, token }: { action: "confirm" | "unsubscribe"; email: string; token: string }) {
  const [state, submit] = useActionState(newsletterAction, null)
  const confirm = action === "confirm"
  const Icon = confirm ? MailCheck : MailX
  if (!email || !token) {
    return (
      <div className="card p-8 text-center">
        <h1 className="text-2xl font-extrabold">This link is incomplete</h1>
        <p className="mt-3 text-muted">Please use the full link from the email, or <Link href="/contact" className="font-semibold text-green underline">contact us</Link>.</p>
      </div>
    )
  }
  return (
    <div className="card p-8 text-center sm:p-10">
      <span className={`mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full ${confirm ? "bg-mint text-green" : "bg-cream text-gold-dark"}`}><Icon size={30} /></span>
      {state?.ok ? (
        <>
          <h1 className="text-2xl font-extrabold">{confirm ? "You’re subscribed" : "You’re unsubscribed"}</h1>
          <div className="mt-4"><FormMessage state={state} /></div>
          <Link href="/" className="btn-outline mt-6">Back to the website</Link>
        </>
      ) : (
        <form action={submit}>
          <input type="hidden" name="action" value={action} />
          <input type="hidden" name="email" value={email} />
          <input type="hidden" name="token" value={token} />
          <h1 className="text-2xl font-extrabold">{confirm ? "Confirm your subscription" : "Unsubscribe from our newsletter"}</h1>
          <p className="mt-3 text-muted">
            {confirm ? <>Press the button to start getting our news at <b className="text-navy">{email}</b>, about once a month.</> : <>Press the button and we’ll stop sending the newsletter to <b className="text-navy">{email}</b>.</>}
          </p>
          <SubmitButton className={`${confirm ? "btn-green" : "btn-navy"} mt-6`}>{confirm ? "Yes, subscribe me" : "Unsubscribe"}</SubmitButton>
          {state && !state.ok && <div className="mt-4"><FormMessage state={state} /></div>}
        </form>
      )}
    </div>
  )
}
