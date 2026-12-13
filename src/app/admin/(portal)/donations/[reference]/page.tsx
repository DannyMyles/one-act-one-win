import { Suspense } from "react"
import Link from "next/link"
import { ResendReceipt } from "@/components/admin/resend-receipt"
import { Badge, PageTitle } from "@/components/admin/ui"
import { admin } from "@/lib/frappe"
import { money, shortDate } from "@/lib/format"

export const metadata = { title: "Donation" }

type Doc = Record<string, string | number | null>

export default function DonationPage({ params }: PageProps<"/admin/donations/[reference]">) {
  return (
    <Suspense>
      <Detail params={params} />
    </Suspense>
  )
}

async function Detail({ params }: { params: PageProps<"/admin/donations/[reference]">["params"] }) {
  const { reference } = await params
  const d = await admin<Doc>("donation", { params: { reference } })
  const realEmail = d.email && !String(d.email).endsWith("@donors.oneactonewin.org") ? String(d.email).trim().toLowerCase() : null
  const donorKey = realEmail ?? (d.phone ? `tel:${String(d.phone).trim()}` : null)
  const row = (label: string, value: React.ReactNode) => (
    <div className="flex justify-between gap-6 border-b border-line py-3 text-sm last:border-0"><dt className="text-muted">{label}</dt><dd className="text-right font-semibold">{value || "—"}</dd></div>
  )
  return (
    <>
      <PageTitle title={money(Number(d.amount), String(d.currency))} subtitle={`Reference ${d.reference}`} actions={
        <>
          {d.status === "Successful" && d.email && !String(d.email).endsWith("@donors.oneactonewin.org") && <ResendReceipt reference={String(d.reference)} />}
          {donorKey && <Link href={`/admin/donors/${encodeURIComponent(donorKey)}`} className="btn-outline btn-sm">All gifts from this donor</Link>}
          <Link href="/admin/donations" className="btn-outline btn-sm">Back to donations</Link>
        </>
      } />
      <div className="grid gap-4 lg:grid-cols-2">
        <dl className="card p-5">
          <h2 className="mb-2 font-display font-bold">Gift</h2>
          {row("Status", <Badge>{String(d.status)}</Badge>)}
          {row("Method", d.method)}
          {row("Frequency", d.frequency)}
          {row("Amount in KES", money(Number(d.amount_kes)))}
          {row("Directed to", d.designation === "County" ? d.county : d.designation === "Program" ? d.program : "Most needed")}
          {row("Started", shortDate(String(d.creation)))}
          {row("Paid", d.paid_on ? shortDate(String(d.paid_on)) : null)}
          {row("Receipt emailed", d.receipt_sent ? "Yes" : "No")}
        </dl>
        <dl className="card p-5">
          <h2 className="mb-2 font-display font-bold">Donor</h2>
          {row("Name", d.donor_name)}
          {row("Email", realEmail ?? "None given")}
          {row("Phone", d.phone)}
          {row("Anonymous on the website", d.anonymous ? "Yes" : "No")}
          {row("Consent recorded", d.consent ? "Yes" : "No")}
          <h2 className="mb-2 mt-6 font-display font-bold">Gateway</h2>
          {row("Gateway", d.gateway)}
          {row("Gateway reference", d.gateway_reference)}
          {row("Channel", d.channel)}
          {row("Fees", d.fees ? money(Number(d.fees), String(d.currency)) : null)}
          {row("Gateway status", d.gateway_status)}
          {d.gateway_message ? row("Message", d.gateway_message) : null}
        </dl>
      </div>
    </>
  )
}
