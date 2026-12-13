import { Suspense } from "react"
import Link from "next/link"
import { MessageSquareReply } from "lucide-react"
import { RecordEditor } from "@/components/admin/record-editor"
import { Empty, FilterBar, FilterSelect, PageTitle, Pager, td, th } from "@/components/admin/ui"
import { admin } from "@/lib/frappe"
import { shortDate } from "@/lib/format"
import { pickParams } from "@/lib/search"
import type { Paged } from "@/lib/types"

export const metadata = { title: "Enquiries" }

interface Row { name: string; creation: string; full_name: string; email: string; topic: string; message: string; status: string; notes: string | null }

export default function EnquiriesPage({ searchParams }: PageProps<"/admin/enquiries">) {
  return <Suspense><List searchParams={searchParams} /></Suspense>
}

async function List({ searchParams }: { searchParams: PageProps<"/admin/enquiries">["searchParams"] }) {
  const p = pickParams(await searchParams, ["search", "status", "topic", "start"])
  const start = Number(p.start ?? 0) || 0
  const data = await admin<Paged<Row>>("records", { params: { kind: "enquiries", ...p, start, limit: 25 } })
  return (
    <>
      <PageTitle title="Enquiries" subtitle="Messages from the contact form. Open one to reply from the Foundation’s address; replies are kept with the enquiry." />
      <FilterBar action="/admin/enquiries">
        <label className="text-xs font-semibold text-muted">Search<input name="search" defaultValue={p.search} className="field mt-1 w-56 py-2 text-sm" /></label>
        <FilterSelect name="status" label="Status" value={p.status} options={["New", "Replied", "Closed"]} />
        <FilterSelect name="topic" label="Topic" value={p.topic} options={["General", "Partnership", "Media", "Volunteering", "Donations"]} />
      </FilterBar>
      <div className="card overflow-x-auto">
        {data.rows.length ? (
          <table className="w-full min-w-[820px] text-sm">
            <thead><tr className="border-b border-line bg-canvas"><th className={th}>From</th><th className={th}>Message</th><th className={`${th} w-64`}>Status &amp; notes</th></tr></thead>
            <tbody>
              {data.rows.map((r) => (
                <tr key={r.name} className="border-b border-line last:border-0">
                  <td className={td}>
                    <Link href={`/admin/enquiries/${encodeURIComponent(r.name)}`} className="font-semibold text-navy hover:text-green hover:underline">{r.full_name}</Link>
                    <span className="block text-xs text-muted">{r.email}</span>
                    <span className="block text-xs text-muted">{r.topic} · {shortDate(r.creation)}</span>
                    <Link href={`/admin/enquiries/${encodeURIComponent(r.name)}`} className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-green hover:underline"><MessageSquareReply size={14} /> {r.status === "New" ? "Reply" : "Open"}</Link>
                  </td>
                  <td className={td}><p className="line-clamp-4 max-w-xl whitespace-pre-line leading-6">{r.message}</p></td>
                  <td className={td}><RecordEditor kind="enquiries" name={r.name} status={r.status} statuses={["New", "Replied", "Closed"]} notes={r.notes} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : <Empty>No enquiries match.</Empty>}
      </div>
      <Pager base="/admin/enquiries" params={p} total={data.total} start={start} limit={25} />
    </>
  )
}
