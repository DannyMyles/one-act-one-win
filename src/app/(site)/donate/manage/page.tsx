import { Suspense } from "react"
import type { Metadata } from "next"
import Link from "next/link"
import { ManageGift } from "@/components/site/manage-gift"
import { publicFresh } from "@/lib/frappe"
import type { MonthlyGift } from "@/lib/types"

export const metadata: Metadata = { title: "Your monthly gift", robots: { index: false } }

export default function ManagePage({ searchParams }: PageProps<"/donate/manage">) {
  return (
    <section className="bg-canvas">
      <div className="container-x max-w-2xl py-20">
        <Suspense fallback={<div className="card h-72 animate-pulse" />}>
          <Body searchParams={searchParams} />
        </Suspense>
      </div>
    </section>
  )
}

async function Body({ searchParams }: { searchParams: PageProps<"/donate/manage">["searchParams"] }) {
  const p = await searchParams
  const token = typeof p.token === "string" ? p.token : ""
  const gift = token ? await publicFresh<MonthlyGift>("monthly_gift", { token }).catch(() => null) : null
  if (!gift)
    return (
      <div className="card p-8">
        <h1 className="text-2xl font-extrabold">We couldn’t find that monthly gift</h1>
        <p className="mt-3 text-muted">Please use the link in your latest receipt, or <Link href="/contact" className="font-semibold text-green underline">contact us</Link> and we’ll help.</p>
      </div>
    )
  return <ManageGift token={token} gift={gift} />
}
