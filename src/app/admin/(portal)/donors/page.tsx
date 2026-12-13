import { Suspense } from "react"
import Link from "next/link"
import { HandCoins, Repeat, Search, UserRound, Users } from "lucide-react"
import { Empty, PageTitle, Pager, Stat, td, th } from "@/components/admin/ui"
import { admin } from "@/lib/frappe"
import { money, shortDate } from "@/lib/format"
import { pickParams } from "@/lib/search"

export const metadata = { title: "Donors" }

interface Donor { key: string; name: string | null; email: string | null; phone: string | null; gifts: number; total_kes: number; first: string; last: string; monthly: number }
interface Data { rows: Donor[]; total: number; summary: { donors: number; repeat: number; monthly: number; total_kes: number } }

export default function DonorsPage({ searchParams }: PageProps<"/admin/donors">) {
  return <Suspense><List searchParams={searchParams} /></Suspense>
}

async function List({ searchParams }: { searchParams: PageProps<"/admin/donors">["searchParams"] }) {
  const p = pickParams(await searchParams, ["search", "start"])
  const start = Number(p.start ?? 0) || 0
  const data = await admin<Data>("donors", { params: { search: p.search, start, limit: 25 } })
  const s = data.summary
  return (
    <>
      <PageTitle title="Donors" subtitle="Everyone who has given successfully, grouped by email (or by phone for M-Pesa donors who left no email)." />
      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat icon={<Users size={22} />} label="Donors" value={String(s.donors)} note="gave at least once" />
        <Stat icon={<UserRound size={22} />} accent="bg-sky text-blue" tone="text-blue" label="Gave more than once" value={String(s.repeat)} note={s.donors ? `${Math.round((s.repeat / s.donors) * 100)}% of donors` : "—"} />
        <Stat icon={<Repeat size={22} />} accent="bg-cream text-gold-dark" tone="text-gold-dark" label="Monthly donors" value={String(s.monthly)} note="with an active monthly gift" />
        <Stat icon={<HandCoins size={22} />} label="Given in total" value={money(s.total_kes)} note="successful gifts, in KES" />
      </div>
      <form action="/admin/donors" role="search" className="mb-4 flex w-full max-w-md gap-2">
        <label className="relative flex-1">
          <Search size={16} aria-hidden className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#8a94a3]" />
          <input name="search" defaultValue={p.search} placeholder="Name, email or phone" aria-label="Search donors" className="field py-2 pl-9 text-sm" />
        </label>
        <button className="btn-navy btn-sm">Search</button>
      </form>
      <div className="card overflow-x-auto">
        {data.rows.length ? (
          <table className="w-full min-w-[820px] text-sm">
            <thead>
              <tr className="border-b border-line bg-canvas">
                <th className={`${th} pl-5`}>Donor</th><th className={th}>Gifts</th><th className={`${th} text-right`}>Given</th><th className={th}>First gift</th><th className={th}>Last gift</th><th className={th}>Monthly</th>
              </tr>
            </thead>
            <tbody>
              {data.rows.map((d) => (
                <tr key={d.key} className="border-b border-line last:border-0">
                  <td className={`${td} pl-5`}>
                    <Link href={`/admin/donors/${encodeURIComponent(d.key)}`} className="font-semibold text-navy hover:text-green hover:underline">{d.name || "Unnamed donor"}</Link>
                    <span className="block text-xs text-muted">{d.email ?? d.phone}</span>
                  </td>
                  <td className={td}>{d.gifts}</td>
                  <td className={`${td} text-right font-semibold`}>{money(d.total_kes)}</td>
                  <td className={`${td} whitespace-nowrap text-muted`}>{shortDate(d.first)}</td>
                  <td className={`${td} whitespace-nowrap text-muted`}>{shortDate(d.last)}</td>
                  <td className={td}>{d.monthly ? <span className="inline-flex items-center gap-1.5 bg-mint px-2 py-1 text-[0.6875rem] font-bold uppercase tracking-wide text-green"><Repeat size={12} /> Active</span> : <span className="text-muted">—</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : <Empty icon={<Users size={24} />}>{p.search ? "No donors match that search." : "No donors yet. They’ll appear here after their first successful gift."}</Empty>}
      </div>
      <Pager base="/admin/donors" params={p} total={data.total} start={start} limit={25} />
    </>
  )
}
