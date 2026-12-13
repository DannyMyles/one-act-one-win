import { Suspense } from "react"
import Link from "next/link"
import { ArrowLeft, Mail, Phone } from "lucide-react"
import { ResendReceipt } from "@/components/admin/resend-receipt"
import { Badge, PageTitle, Panel, td, th } from "@/components/admin/ui"
import { admin } from "@/lib/frappe"
import { money, shortDate } from "@/lib/format"

export const metadata = { title: "Donor" }

interface Gift { reference: string; amount: number; currency: string; amount_kes: number; paid_on: string | null; creation: string; status: string; method: string; frequency: string; designation: string; county: string | null; program: string | null; receipt_sent: number }
interface Plan { name: string; status: string; amount: number; currency: string; method: string; next_due: string | null; last_paid: string | null; creation: string }
interface Donor { key: string; name: string | null; email: string | null; phone: string | null; total_kes: number; totals: Record<string, number>; paid_count: number; first: string | null; last: string | null; gifts: Gift[]; monthly: Plan[] }

export default function DonorPage({ params }: PageProps<"/admin/donors/[key]">) {
  return <Suspense><Detail params={params} /></Suspense>
}

async function Detail({ params }: { params: PageProps<"/admin/donors/[key]">["params"] }) {
  const { key } = await params
  const d = await admin<Donor>("donor", { params: { key: decodeURIComponent(key) } })
  const average = d.paid_count ? d.total_kes / d.paid_count : 0
  const fact = (label: string, value: React.ReactNode) => (
    <div className="border-b border-line py-3 last:border-0"><dt className="text-xs text-muted">{label}</dt><dd className="mt-0.5 font-semibold text-navy">{value || "—"}</dd></div>
  )
  return (
    <>
      <PageTitle
        title={d.name || "Unnamed donor"}
        subtitle={d.paid_count ? `Has given ${d.paid_count} ${d.paid_count === 1 ? "time" : "times"} since ${shortDate(d.first)}` : "No successful gifts yet"}
        actions={<Link href="/admin/donors" className="btn-outline btn-sm"><ArrowLeft size={15} /> All donors</Link>}
      />
      <div className="grid gap-6 xl:grid-cols-[300px_1fr]">
        <aside className="space-y-4">
          <div className="card p-6">
            <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-mint font-display text-lg font-extrabold text-green">
              {(d.name || "?").split(" ").filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase()}
            </span>
            <dl>
              {fact("Given in total", money(d.total_kes))}
              {Object.keys(d.totals).length > 1 && fact("By currency", Object.entries(d.totals).map(([c, v]) => money(v, c)).join(" · "))}
              {fact("Average gift", average ? money(Math.round(average)) : null)}
              {fact("First gift", shortDate(d.first))}
              {fact("Latest gift", shortDate(d.last))}
            </dl>
            <div className="mt-4 space-y-2 text-sm">
              {d.email && <a href={`mailto:${d.email}`} className="flex items-center gap-2 font-semibold text-green hover:underline"><Mail size={15} /> {d.email}</a>}
              {d.phone && <a href={`tel:${d.phone}`} className="flex items-center gap-2 font-semibold text-green hover:underline"><Phone size={15} /> {d.phone}</a>}
              {!d.email && <p className="text-xs text-muted">No email address, so receipts can’t be emailed to this donor.</p>}
            </div>
          </div>
          {d.monthly.length > 0 && (
            <div className="card p-6">
              <h2 className="mb-3 font-display text-lg font-bold">Monthly gifts</h2>
              <ul className="space-y-3 text-sm">
                {d.monthly.map((m) => (
                  <li key={m.name} className="border-b border-line pb-3 last:border-0 last:pb-0">
                    <div className="flex items-center justify-between gap-2"><b>{money(m.amount, m.currency)} by {m.method}</b><Badge>{m.status}</Badge></div>
                    <p className="mt-1 text-xs text-muted">Since {shortDate(m.creation)}{m.next_due && m.status === "Active" ? ` · next due ${shortDate(m.next_due)}` : ""}</p>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
        <Panel title={`All gifts (${d.gifts.length})`}>
          <div className="-mx-6 overflow-x-auto [&_td:first-child]:pl-6 [&_td:last-child]:pr-6 [&_th:first-child]:pl-6 [&_th:last-child]:pr-6">
            <table className="w-full min-w-[720px] text-sm">
              <thead><tr className="border-b border-line"><th className={th}>Date</th><th className={th}>Gift</th><th className={th}>Directed to</th><th className={th}>Status</th><th className={`${th} text-right`}>Receipt</th></tr></thead>
              <tbody>
                {d.gifts.map((g) => (
                  <tr key={g.reference} className="border-b border-line last:border-0">
                    <td className={`${td} whitespace-nowrap`}>
                      <Link href={`/admin/donations/${encodeURIComponent(g.reference)}`} className="font-semibold text-navy hover:text-green hover:underline">{shortDate(g.paid_on || g.creation)}</Link>
                      <span className="block font-mono text-[0.6875rem] text-muted">{g.reference}</span>
                    </td>
                    <td className={`${td} whitespace-nowrap`}><b>{money(g.amount, g.currency)}</b><span className="block text-xs text-muted">{g.method}{g.frequency === "Monthly" ? " · monthly" : ""}</span></td>
                    <td className={`${td} text-muted`}>{g.designation === "County" ? g.county : g.designation === "Program" ? g.program : "Most needed"}</td>
                    <td className={td}><Badge>{g.status}</Badge></td>
                    <td className={`${td} whitespace-nowrap text-right`}>
                      {g.status === "Successful" && d.email ? <ResendReceipt reference={g.reference} compact /> : <span className="text-xs text-muted">—</span>}
                      {g.status === "Successful" && d.email && !g.receipt_sent && <span className="block text-xs text-gold-dark">not sent yet</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      </div>
    </>
  )
}
