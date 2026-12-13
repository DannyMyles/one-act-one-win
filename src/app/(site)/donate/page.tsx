import { Suspense } from "react"
import type { Metadata } from "next"
import { FileCheck2, Mail, ShieldCheck } from "lucide-react"
import { DonateForm, type DonatePrefill } from "@/components/site/donate-form"
import { publicFresh } from "@/lib/frappe"
import { getCounties, getPrograms, getSiteInfo } from "@/lib/public-data"
import type { MonthlyGift } from "@/lib/types"

export const metadata: Metadata = { title: "Donate", description: "Give in under a minute with M-Pesa, card or PayPal." }

export default function DonatePage({ searchParams }: PageProps<"/donate">) {
  return (
    <section className="bg-canvas">
      <div className="container-x grid gap-8 py-10 lg:grid-cols-[1fr_560px] lg:gap-12 lg:py-20">
        <Intro />
        <Suspense fallback={<div className="card h-[640px] animate-pulse" />}>
          <Form searchParams={searchParams} />
        </Suspense>
      </div>
    </section>
  )
}

async function Intro() {
  const site = await getSiteInfo()
  return (
    <div>
      <p className="eyebrow">Donate</p>
      <h1 className="mt-3 text-4xl font-extrabold leading-tight sm:text-5xl">Small acts. Big change.<br />Give in under a minute.</h1>
      <p className="mt-5 hidden max-w-xl text-lg leading-8 text-muted sm:block">
        Every shilling supports health awareness, mental wellness and care for vulnerable people in five Kenyan counties.
      </p>
      <div className="mt-10 hidden space-y-4 text-[0.9375rem] text-muted lg:block">
        <p className="flex gap-3"><ShieldCheck className="shrink-0 text-green" /> Registered NGO in Kenya, Cert. No. {site.registration_number}</p>
        <p className="flex gap-3"><Mail className="shrink-0 text-green" /> An email receipt for every gift</p>
        <p className="flex gap-3"><FileCheck2 className="shrink-0 text-green" /> Independently audited accounts, published on our About page</p>
      </div>
      {!site.giving.tax_deductible && (
        <p className="mt-10 hidden max-w-xl text-xs leading-5 text-[#8a94a3] lg:block">Donations are not currently tax-deductible in Kenya.</p>
      )}
    </div>
  )
}

async function Form({ searchParams }: { searchParams: PageProps<"/donate">["searchParams"] }) {
  const p = await searchParams
  const pick = (k: string) => (typeof p[k] === "string" ? (p[k] as string) : undefined)
  const [site, programs, counties] = await Promise.all([getSiteInfo(), getPrograms(), getCounties()])
  const prefill: DonatePrefill = {
    amount: Number(pick("amount")) > 0 ? Number(pick("amount")) : undefined,
    program: pick("program"),
    county: pick("county"),
  }
  const giftToken = pick("gift")
  let note: string | null = null
  if (giftToken) {
    const gift = await publicFresh<MonthlyGift>("monthly_gift", { token: giftToken }).catch(() => null)
    if (gift && gift.status === "Active") {
      Object.assign(prefill, { amount: gift.amount, giftToken, method: gift.method === "Card" ? "Card" : "M-Pesa", firstName: gift.first_name, program: gift.program ?? undefined, county: gift.county ?? undefined })
      note = `Welcome back, ${gift.first_name}. Here’s this month’s gift, ready to go.`
    }
  }
  return (
    <div>
      {note && <p className="mb-4 border-l-4 border-green bg-mint px-4 py-3 text-sm text-green-dark">{note}</p>}
      <DonateForm site={site} programs={programs} counties={counties} prefill={prefill} />
    </div>
  )
}
