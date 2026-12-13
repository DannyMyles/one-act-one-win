import { Suspense } from "react"
import { SettingsForm } from "@/components/admin/settings-form"
import { PageTitle } from "@/components/admin/ui"
import { admin } from "@/lib/frappe"

export const metadata = { title: "Settings" }

export default function SettingsPage() {
  return (
    <>
      <PageTitle title="Site & payment settings" subtitle="Changes appear on the website as soon as you save. Secret keys are never shown again once saved." />
      <Suspense>
        <Form />
      </Suspense>
    </>
  )
}

async function Form() {
  const initial = await admin<Parameters<typeof SettingsForm>[0]["initial"]>("settings")
  return <SettingsForm initial={initial} />
}
