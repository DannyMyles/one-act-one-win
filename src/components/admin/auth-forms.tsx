"use client"

import { useActionState } from "react"
import Link from "next/link"
import { forgotPassword, login, resetPassword, type AdminState } from "@/lib/actions/admin"
import { FormMessage, SubmitButton } from "@/components/site/form-bits"

export function LoginForm({ next, expired }: { next?: string; expired?: boolean }) {
  const [state, action] = useActionState<AdminState | null, FormData>(login, null)
  return (
    <form action={action} className="space-y-5">
      <div>
        <h1 className="text-3xl font-extrabold">Sign in</h1>
        <p className="mt-2 text-muted">Use your One Act One Win staff account.</p>
      </div>
      {expired && !state && <p className="border-l-4 border-gold bg-cream px-4 py-3 text-sm">Your session ended. Please sign in again.</p>}
      <input type="hidden" name="next" value={next ?? ""} />
      <div>
        <label className="label" htmlFor="email">Email</label>
        <input id="email" name="email" type="email" required autoComplete="username" className="field" />
      </div>
      <div>
        <div className="flex items-center justify-between">
          <label className="label" htmlFor="password">Password</label>
          <Link href="/admin/forgot-password" className="mb-1.5 text-xs font-semibold text-green">Forgot password?</Link>
        </div>
        <input id="password" name="password" type="password" required autoComplete="current-password" className="field" />
      </div>
      <FormMessage state={state} />
      <SubmitButton className="btn-navy w-full" pendingText="Signing in…">Sign in</SubmitButton>
    </form>
  )
}

export function ForgotForm() {
  const [state, action] = useActionState<AdminState | null, FormData>(forgotPassword, null)
  return (
    <form action={action} className="space-y-5">
      <div>
        <h1 className="text-3xl font-extrabold">Reset your password</h1>
        <p className="mt-2 text-muted">We’ll email you a link to choose a new one.</p>
      </div>
      <div>
        <label className="label" htmlFor="email">Email</label>
        <input id="email" name="email" type="email" required autoComplete="username" className="field" />
      </div>
      <FormMessage state={state} />
      <SubmitButton className="btn-navy w-full">Send reset link</SubmitButton>
      <Link href="/admin/login" className="block text-center text-sm font-semibold text-green">Back to sign in</Link>
    </form>
  )
}

export function ResetForm({ resetKey, welcome }: { resetKey: string; welcome: boolean }) {
  const [state, action] = useActionState<AdminState | null, FormData>(resetPassword, null)
  if (state?.ok)
    return (
      <div className="space-y-5">
        <FormMessage state={state} />
        <Link href="/admin/login" className="btn-navy w-full">Sign in</Link>
      </div>
    )
  return (
    <form action={action} className="space-y-5">
      <div>
        <h1 className="text-3xl font-extrabold">{welcome ? "Welcome! Choose your password" : "Choose a new password"}</h1>
        <p className="mt-2 text-muted">At least 10 characters. Avoid common words and your name.</p>
      </div>
      <input type="hidden" name="key" value={resetKey} />
      <div>
        <label className="label" htmlFor="password">New password</label>
        <input id="password" name="password" type="password" required minLength={10} autoComplete="new-password" className="field" />
      </div>
      <div>
        <label className="label" htmlFor="confirm">Type it again</label>
        <input id="confirm" name="confirm" type="password" required minLength={10} autoComplete="new-password" className="field" />
      </div>
      <FormMessage state={state} />
      <SubmitButton className="btn-navy w-full">Save password</SubmitButton>
    </form>
  )
}
