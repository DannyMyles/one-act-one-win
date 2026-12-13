import { Suspense } from "react"
import Link from "next/link"
import { Badge, Empty, FilterBar, FilterSelect, PageTitle, Pager, Stat, td, th } from "@/components/admin/ui"
import { getOptions } from "@/lib/admin-data"
import { admin } from "@/lib/frappe"
import { money, shortDate } from "@/lib/format"
import { pickParams } from "@/lib/search"
import type { Paged } from "@/lib/types"

export const metadata = { title: "Donations" }

interface Row { reference: string; creation: string; status: string; method: string; frequency: string; amount: number; currency: string; donor_name: string | null; email: string | null; anonymous: number; designation: string; county: string | null; program: string | null }

const KEYS = ["search", "status", "method", "frequency", "designation", "county", "program", "from_date", "to_date", "start"]

export default function DonationsPage({ searchParams }: PageProps<"/admin/donations">) {
  return (
    <Suspense>
      <List searchParams={searchParams} />
    </Suspense>
  )
}

async function List({ searchParams }: { searchParams: PageProps<"/admin/donations">["searchParams"] }) {
  const p = pickParams(await searchParams, KEYS)
  const start = Number(p.start ?? 0) || 0
  const [data, options] = await Promise.all([admin<Paged<Row>>("records", { params: { kind: "donations", ...p, start, limit: 25 } }), getOptions()])
  const exportQuery = new URLSearchParams(Object.entries(p).filter(([k, v]) => v && k !== "start") as [string, string][])
  const titles = Object.fromEntries(options.programs.map((x) => [x.name, x.title]))
  return (
    <>
      <PageTitle title="Donations" subtitle="Every gift, confirmed with the payment gateway." actions={<Link href={`/admin/export/donations?${exportQuery}`} className="btn-outline btn-sm">Export to Excel (CSV)</Link>} />
      {data.summary && (
        <div className="mb-4 grid gap-4 sm:grid-cols-2">
          <Stat label="Received (matching these filters)" value={money(data.summary.paid_total_kes)} note={`${data.summary.paid_count} successful gifts`} />
          <Stat label="All records shown" value={String(data.total)} note="including pending and failed" tone="text-muted" />
        </div>
      )}
      <FilterBar action="/admin/donations">
        <label className="text-xs font-semibold text-muted">Search<input name="search" defaultValue={p.search} placeholder="Name, email, phone, reference" className="field mt-1 w-60 py-2 text-sm" /></label>
        <FilterSelect name="status" label="Status" value={p.status} options={["Successful", "Pending", "Failed", "Abandoned", "Refunded"]} />
        <FilterSelect name="method" label="Method" value={p.method} options={["M-Pesa", "Card", "PayPal"]} />
        <FilterSelect name="frequency" label="Frequency" value={p.frequency} options={["One-time", "Monthly"]} />
        <FilterSelect name="county" label="County" value={p.county} options={options.counties} />
        <FilterSelect name="program" label="Program" value={p.program} options={options.programs.map((x) => ({ value: x.name, label: x.title }))} />
        <label className="text-xs font-semibold text-muted">From<input type="date" name="from_date" defaultValue={p.from_date} className="field mt-1 py-2 text-sm" /></label>
        <label className="text-xs font-semibold text-muted">To<input type="date" name="to_date" defaultValue={p.to_date} className="field mt-1 py-2 text-sm" /></label>
      </FilterBar>
      <div className="card overflow-x-auto">
        {data.rows.length ? (
          <table className="w-full min-w-[800px] text-sm">
            <thead><tr className="border-b border-line bg-canvas"><th className={th}>Date</th><th className={th}>Donor</th><th className={th}>Method</th><th className={th}>Directed to</th><th className={th}>Status</th><th className={`${th} text-right`}>Amount</th></tr></thead>
            <tbody>
              {data.rows.map((r) => (
                <tr key={r.reference} className="border-b border-line last:border-0 hover:bg-canvas/60">
                  <td className={td}>{shortDate(r.creation)}</td>
                  <td className={td}><Link href={`/admin/donations/${r.reference}`} className="font-semibold text-navy hover:underline">{r.donor_name || "—"}</Link>{r.anonymous ? <span className="ml-2 text-xs text-muted">(anonymous)</span> : null}<span className="block text-xs text-muted">{r.email}</span></td>
                  <td className={td}>{r.method}{r.frequency === "Monthly" ? " · monthly" : ""}</td>
                  <td className={td}>{r.designation === "County" ? r.county : r.designation === "Program" ? titles[r.program ?? ""] ?? r.program : "Most needed"}</td>
                  <td className={td}><Badge>{r.status}</Badge></td>
                  <td className={`${td} text-right font-bold`}>{money(r.amount, r.currency)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <Empty>No donations match these filters.</Empty>
        )}
      </div>
      <Pager base="/admin/donations" params={p} total={data.total} start={start} limit={25} />
    </>
  )
}
