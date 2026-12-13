import { Suspense } from "react"
import Link from "next/link"
import { ResetForm } from "@/components/admin/auth-forms"

export const metadata = { title: "Choose a password" }

export default function ResetPage({ searchParams }: PageProps<"/admin/reset-password">) {
  return (
    <Suspense>
      <Form searchParams={searchParams} />
    </Suspense>
  )
}

async function Form({ searchParams }: { searchParams: PageProps<"/admin/reset-password">["searchParams"] }) {
  const p = await searchParams
  const key = typeof p.key === "string" ? p.key : ""
  if (!key)
    return (
      <div>
        <h1 className="text-2xl font-extrabold">This link isn’t complete</h1>
        <Link href="/admin/forgot-password" className="btn-navy mt-6">Ask for a new link</Link>
      </div>
    )
  return <ResetForm resetKey={key} welcome={p.welcome === "1"} />
}
