import { Suspense } from "react"
import Link from "next/link"
import { Badge, Empty, FilterBar, FilterSelect, PageTitle, Pager, td, th } from "@/components/admin/ui"
import { admin } from "@/lib/frappe"
import { money, shortDate } from "@/lib/format"
import { pickParams } from "@/lib/search"
import type { Paged } from "@/lib/types"

export const metadata = { title: "Monthly gifts" }

interface Row { name: string; donor_name: string | null; email: string; status: string; amount: number; currency: string; method: string; next_due: string | null; last_paid: string | null; failed_attempts: number }

export default function MonthlyPage({ searchParams }: PageProps<"/admin/monthly">) {
  return <Suspense><List searchParams={searchParams} /></Suspense>
}

async function List({ searchParams }: { searchParams: PageProps<"/admin/monthly">["searchParams"] }) {
  const p = pickParams(await searchParams, ["search", "status", "method", "start"])
  const start = Number(p.start ?? 0) || 0
  const data = await admin<Paged<Row>>("records", { params: { kind: "monthly", ...p, start, limit: 25 } })
  return (
    <>
      <PageTitle title="Monthly gifts" subtitle="Cards are charged automatically. M-Pesa donors get a monthly reminder with a one-tap link." actions={<Link href="/admin/export/monthly" className="btn-outline btn-sm">Export (CSV)</Link>} />
      <FilterBar action="/admin/monthly">
        <label className="text-xs font-semibold text-muted">Search<input name="search" defaultValue={p.search} className="field mt-1 w-56 py-2 text-sm" /></label>
        <FilterSelect name="status" label="Status" value={p.status} options={["Active", "Paused", "Cancelled", "Pending"]} />
        <FilterSelect name="method" label="Method" value={p.method} options={["Card", "M-Pesa"]} />
      </FilterBar>
      <div className="card overflow-x-auto">
        {data.rows.length ? (
          <table className="w-full min-w-[720px] text-sm">
            <thead><tr className="border-b border-line bg-canvas"><th className={th}>Donor</th><th className={th}>Method</th><th className={th}>Status</th><th className={th}>Last paid</th><th className={th}>Next due</th><th className={`${th} text-right`}>Amount</th></tr></thead>
            <tbody>
              {data.rows.map((r) => (
                <tr key={r.name} className="border-b border-line last:border-0">
                  <td className={td}><b>{r.donor_name || "—"}</b><span className="block text-xs text-muted">{r.email}</span></td>
                  <td className={td}>{r.method}</td>
                  <td className={td}><Badge>{r.status}</Badge>{r.failed_attempts ? <span className="block text-xs text-[#c0392b]">{r.failed_attempts} failed charge(s)</span> : null}</td>
                  <td className={td}>{shortDate(r.last_paid)}</td>
                  <td className={td}>{r.status === "Active" ? shortDate(r.next_due) : "—"}</td>
                  <td className={`${td} text-right font-bold`}>{money(r.amount, r.currency)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : <Empty>No monthly gifts yet.</Empty>}
      </div>
      <Pager base="/admin/monthly" params={p} total={data.total} start={start} limit={25} />
    </>
  )
}
