import { Suspense } from "react"
import { PasswordForm } from "@/components/admin/password-form"
import { PageTitle } from "@/components/admin/ui"
import { getMe } from "@/lib/admin-data"

export const metadata = { title: "Your account" }

export default function AccountPage() {
  return (
    <>
      <PageTitle title="Your account" />
      <Suspense><Who /></Suspense>
      <PasswordForm />
    </>
  )
}

async function Who() {
  const me = await getMe()
  return (
    <div className="card mb-5 max-w-md p-6">
      <p className="font-semibold">{me.full_name}</p>
      <p className="text-sm text-muted">{me.email}</p>
      <p className="mt-3 text-xs text-muted">Roles: {me.roles.join(", ")}</p>
    </div>
  )
}
