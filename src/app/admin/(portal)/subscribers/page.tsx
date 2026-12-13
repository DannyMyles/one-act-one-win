import { Suspense } from "react"
import Link from "next/link"
import { RecordEditor } from "@/components/admin/record-editor"
import { Empty, FilterBar, FilterSelect, PageTitle, Pager, td, th } from "@/components/admin/ui"
import { admin } from "@/lib/frappe"
import { shortDate } from "@/lib/format"
import { pickParams } from "@/lib/search"
import type { Paged } from "@/lib/types"

export const metadata = { title: "Subscribers" }

interface Row { name: string; creation: string; email: string; status: string; source: string }

export default function SubscribersPage({ searchParams }: PageProps<"/admin/subscribers">) {
  return <Suspense><List searchParams={searchParams} /></Suspense>
}

async function List({ searchParams }: { searchParams: PageProps<"/admin/subscribers">["searchParams"] }) {
  const p = pickParams(await searchParams, ["search", "status", "start"])
  const start = Number(p.start ?? 0) || 0
  const data = await admin<Paged<Row>>("records", { params: { kind: "subscribers", ...p, start, limit: 50 } })
  return (
    <>
      <PageTitle title="Newsletter subscribers" subtitle="People who signed up on the website. Only confirmed subscribers get newsletters; Pending means they haven’t clicked the link in their confirmation email yet." actions={<Link href="/admin/export/subscribers?status=Subscribed" className="btn-outline btn-sm">Export subscribed (CSV)</Link>} />
      <FilterBar action="/admin/subscribers">
        <label className="text-xs font-semibold text-muted">Search<input name="search" defaultValue={p.search} className="field mt-1 w-56 py-2 text-sm" /></label>
        <FilterSelect name="status" label="Status" value={p.status} options={["Pending", "Subscribed", "Unsubscribed"]} />
      </FilterBar>
      <div className="card overflow-x-auto">
        {data.rows.length ? (
          <table className="w-full min-w-[560px] text-sm">
            <thead><tr className="border-b border-line bg-canvas"><th className={th}>Email</th><th className={th}>Joined</th><th className={`${th} w-48`}>Status</th></tr></thead>
            <tbody>
              {data.rows.map((r) => (
                <tr key={r.name} className="border-b border-line last:border-0">
                  <td className={td}><b>{r.email}</b><span className="block text-xs text-muted">{r.source}</span></td>
                  <td className={td}>{shortDate(r.creation)}</td>
                  <td className={td}><RecordEditor kind="subscribers" name={r.name} status={r.status} statuses={r.status === "Pending" ? ["Pending", "Subscribed", "Unsubscribed"] : ["Subscribed", "Unsubscribed"]} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : <Empty>No subscribers yet.</Empty>}
      </div>
      <Pager base="/admin/subscribers" params={p} total={data.total} start={start} limit={50} />
    </>
  )
}
