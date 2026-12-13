import { Suspense } from "react"
import type { Metadata } from "next"
import Link from "next/link"
import { ThankYou } from "@/components/site/thank-you"

export const metadata: Metadata = { title: "Thank you", robots: { index: false } }

export default function ThankYouPage({ searchParams }: PageProps<"/donate/thank-you">) {
  return (
    <section className="bg-[linear-gradient(160deg,#eaf5e6,#fff_60%)]">
      <div className="container-x max-w-3xl py-20">
        <Suspense fallback={<div className="h-64" />}>
          <Body searchParams={searchParams} />
        </Suspense>
      </div>
    </section>
  )
}

async function Body({ searchParams }: { searchParams: PageProps<"/donate/thank-you">["searchParams"] }) {
  const p = await searchParams
  // Paystack returns ?reference=…; our own links use ?ref=…; PayPal adds ?token=<order id>.
  const reference = [p.ref, p.reference, p.trxref].find((v) => typeof v === "string") as string | undefined
  const paypalOrder = typeof p.token === "string" ? p.token : undefined
  if (!reference)
    return (
      <div className="text-center">
        <h1 className="text-3xl font-extrabold">Thank you for visiting</h1>
        <Link href="/donate" className="btn-gold mt-6">Make a gift</Link>
      </div>
    )
  return <ThankYou reference={reference} paypalOrder={paypalOrder} />
}
