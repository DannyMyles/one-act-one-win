"use client"

import { useActionState } from "react"
import { changePassword, type AdminState } from "@/lib/actions/admin"
import { FormMessage, SubmitButton } from "@/components/site/form-bits"

export function PasswordForm() {
  const [state, action] = useActionState<AdminState | null, FormData>(changePassword, null)
  return (
    <form action={action} className="card max-w-md space-y-4 p-6" key={state?.ok ? "done" : "form"}>
      <h2 className="font-display text-lg font-bold">Change password</h2>
      <div><label className="label" htmlFor="old">Current password</label><input id="old" name="old_password" type="password" required autoComplete="current-password" className="field" /></div>
      <div><label className="label" htmlFor="new">New password</label><input id="new" name="new_password" type="password" required minLength={10} autoComplete="new-password" className="field" /></div>
      <div><label className="label" htmlFor="confirm">Type it again</label><input id="confirm" name="confirm" type="password" required minLength={10} autoComplete="new-password" className="field" /></div>
      <FormMessage state={state} />
      <SubmitButton className="btn-navy">Change password</SubmitButton>
    </form>
  )
}
