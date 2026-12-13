import { Suspense } from "react"
import Link from "next/link"
import { MessageSquareReply } from "lucide-react"
import { RecordEditor } from "@/components/admin/record-editor"
import { Empty, FilterBar, FilterSelect, PageTitle, Pager, td, th } from "@/components/admin/ui"
import { getOptions } from "@/lib/admin-data"
import { admin } from "@/lib/frappe"
import { shortDate } from "@/lib/format"
import { pickParams } from "@/lib/search"
import type { Paged } from "@/lib/types"

export const metadata = { title: "Volunteers" }

interface Row { name: string; creation: string; full_name: string; email: string; phone: string | null; county: string | null; role: string | null; availability: string | null; skills: string | null; message: string | null; status: string; notes: string | null }

export default function VolunteersPage({ searchParams }: PageProps<"/admin/volunteers">) {
  return <Suspense><List searchParams={searchParams} /></Suspense>
}

async function List({ searchParams }: { searchParams: PageProps<"/admin/volunteers">["searchParams"] }) {
  const p = pickParams(await searchParams, ["search", "status", "county", "start"])
  const start = Number(p.start ?? 0) || 0
  const [data, options] = await Promise.all([admin<Paged<Row>>("records", { params: { kind: "volunteers", ...p, start, limit: 25 } }), getOptions()])
  const roles = Object.fromEntries(options.roles.map((r) => [r.name, r.title]))
  return (
    <>
      <PageTitle title="Volunteer applications" subtitle="Open an application to reply from the Foundation’s address; replies are kept with the application." actions={<Link href="/admin/export/volunteers" className="btn-outline btn-sm">Export (CSV)</Link>} />
      <FilterBar action="/admin/volunteers">
        <label className="text-xs font-semibold text-muted">Search<input name="search" defaultValue={p.search} className="field mt-1 w-56 py-2 text-sm" /></label>
        <FilterSelect name="status" label="Status" value={p.status} options={["New", "Contacted", "Accepted", "Declined"]} />
        <FilterSelect name="county" label="County" value={p.county} options={options.counties} />
      </FilterBar>
      <div className="card overflow-x-auto">
        {data.rows.length ? (
          <table className="w-full min-w-[900px] text-sm">
            <thead><tr className="border-b border-line bg-canvas"><th className={th}>Applicant</th><th className={th}>County &amp; role</th><th className={th}>Skills &amp; message</th><th className={`${th} w-64`}>Status &amp; notes</th></tr></thead>
            <tbody>
              {data.rows.map((r) => (
                <tr key={r.name} className="border-b border-line last:border-0">
                  <td className={td}>
                    <Link href={`/admin/volunteers/${encodeURIComponent(r.name)}`} className="font-semibold text-navy hover:text-green hover:underline">{r.full_name}</Link>
                    <span className="block text-xs text-muted">{r.email}</span>
                    {r.phone && <a href={`tel:+${r.phone}`} className="block text-xs text-muted">+{r.phone}</a>}
                    <span className="block text-xs text-muted">{shortDate(r.creation)}</span>
                    <Link href={`/admin/volunteers/${encodeURIComponent(r.name)}`} className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-green hover:underline"><MessageSquareReply size={14} /> {r.status === "New" ? "Reply" : "Open"}</Link>
                  </td>
                  <td className={td}>{r.county || "Any county"}<span className="block text-xs text-muted">{r.role ? roles[r.role] ?? r.role : "Any role"}{r.availability ? ` · ${r.availability}` : ""}</span></td>
                  <td className={td}><span className="font-semibold">{r.skills || "—"}</span>{r.message && <p className="mt-1 max-w-sm text-xs leading-5 text-muted">{r.message}</p>}</td>
                  <td className={td}><RecordEditor kind="volunteers" name={r.name} status={r.status} statuses={["New", "Contacted", "Accepted", "Declined"]} notes={r.notes} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : <Empty>No applications match.</Empty>}
      </div>
      <Pager base="/admin/volunteers" params={p} total={data.total} start={start} limit={25} />
    </>
  )
}
