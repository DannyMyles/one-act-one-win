import { Suspense } from "react"
import { Bars } from "@/components/admin/bars"
import { PrintButton } from "@/components/admin/print-button"
import { PageTitle } from "@/components/admin/ui"
import { admin } from "@/lib/frappe"
import { longDate, money } from "@/lib/format"
import { pickParams } from "@/lib/search"

export const metadata = { title: "Board report" }

type Row = { label: string; amount: number; count: number; share: number }
type Tally = { label: string; count: number }
interface Report {
  month: string; organisation: string; generated_on: string; previous_total_kes: number
  giving: { total_kes: number; count: number; average_kes: number; donors: number; new_donors: number; returning_donors: number; by_designation: Row[]; by_method: Row[] }
  monthly_gifts: { active: number; started: number; cancelled: number }
  volunteers: { received: number; by_status: Tally[]; by_county: Tally[] }
  enquiries: { received: number; replied: number; by_topic: Tally[] }
  stories: { title: string; slug: string; published_on: string; category: string }[]
  subscribers: { joined: number; total: number }
  data_requests: number
}

export default function ReportPage({ searchParams }: PageProps<"/admin/report">) {
  return <Suspense><Body searchParams={searchParams} /></Suspense>
}

function lastMonths(n: number) {
  const out: string[] = []
  const d = new Date()
  for (let i = 0; i < n; i++) {
    const m = new Date(d.getFullYear(), d.getMonth() - i, 1)
    out.push(`${m.getFullYear()}-${String(m.getMonth() + 1).padStart(2, "0")}`)
  }
  return out
}

async function Body({ searchParams }: { searchParams: PageProps<"/admin/report">["searchParams"] }) {
  const { month } = pickParams(await searchParams, ["month"])
  const r = await admin<Report>("board_report", { params: { month } })
  const label = (m: string) => new Date(`${m}-01`).toLocaleDateString("en-GB", { month: "long", year: "numeric" })
  const change = r.previous_total_kes ? Math.round(((r.giving.total_kes - r.previous_total_kes) / r.previous_total_kes) * 100) : null
  const figure = (title: string, value: string, note?: string) => (
    <div className="border border-line p-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-[#8a94a3]">{title}</p>
      <p className="mt-1 font-display text-2xl font-bold text-navy">{value}</p>
      {note && <p className="mt-0.5 text-xs text-muted">{note}</p>}
    </div>
  )
  return (
    <>
      <div className="print:hidden">
        <PageTitle
          title="Board report"
          subtitle="One month at a glance, ready to print or save as a PDF for Board meetings."
          actions={
            <>
              <form action="/admin/report" className="flex gap-2">
                <select name="month" defaultValue={r.month} aria-label="Month" className="field py-2 text-sm">
                  {lastMonths(18).map((m) => <option key={m} value={m}>{label(m)}</option>)}
                </select>
                <button className="btn-navy btn-sm">Show</button>
              </form>
              <PrintButton />
            </>
          }
        />
      </div>
      <article className="card mx-auto max-w-4xl p-8 sm:p-12 print:max-w-none print:border-0 print:p-0 print:shadow-none">
        <header className="border-b-4 border-green pb-5">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-green">{r.organisation}</p>
          <h1 className="mt-2 font-display text-3xl font-extrabold text-navy">Monthly report: {label(r.month)}</h1>
          <p className="mt-1 text-sm text-muted">Prepared from the website’s records on {longDate(r.generated_on)}.</p>
        </header>

        <section className="mt-8 break-inside-avoid">
          <h2 className="font-display text-xl font-bold text-navy">Giving</h2>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {figure("Raised", money(r.giving.total_kes), change === null ? "no gifts the month before" : `${change >= 0 ? "+" : ""}${change}% on the month before`)}
            {figure("Gifts", String(r.giving.count), r.giving.count ? `average ${money(Math.round(r.giving.average_kes))}` : undefined)}
            {figure("Donors", String(r.giving.donors), `${r.giving.new_donors} new · ${r.giving.returning_donors} returning`)}
            {figure("Monthly gifts", String(r.monthly_gifts.active), `${r.monthly_gifts.started} started · ${r.monthly_gifts.cancelled} cancelled`)}
          </div>
          <div className="mt-6 grid gap-8 sm:grid-cols-2">
            <div><h3 className="mb-3 text-sm font-bold text-navy">Where gifts went</h3><Bars rows={r.giving.by_designation} empty="No gifts this month." /></div>
            <div><h3 className="mb-3 text-sm font-bold text-navy">How people gave</h3><Bars rows={r.giving.by_method} empty="No gifts this month." /></div>
          </div>
        </section>

        <section className="mt-10 grid gap-8 break-inside-avoid sm:grid-cols-2">
          <div>
            <h2 className="font-display text-xl font-bold text-navy">Volunteers</h2>
            <p className="mt-2 text-sm text-muted"><b className="text-navy">{r.volunteers.received}</b> {r.volunteers.received === 1 ? "application" : "applications"} received.</p>
            <div className="mt-4"><Bars unit="count" rows={r.volunteers.by_county} empty="None this month." /></div>
          </div>
          <div>
            <h2 className="font-display text-xl font-bold text-navy">Enquiries</h2>
            <p className="mt-2 text-sm text-muted"><b className="text-navy">{r.enquiries.received}</b> received, <b className="text-navy">{r.enquiries.replied}</b> answered.</p>
            <div className="mt-4"><Bars unit="count" rows={r.enquiries.by_topic} empty="None this month." /></div>
          </div>
        </section>

        <section className="mt-10 break-inside-avoid">
          <h2 className="font-display text-xl font-bold text-navy">Stories and newsletter</h2>
          {r.stories.length ? (
            <ul className="mt-3 list-disc space-y-1 pl-5 text-sm">
              {r.stories.map((s) => <li key={s.slug}><b className="text-navy">{s.title}</b> <span className="text-muted">· {s.category} · {longDate(s.published_on)}</span></li>)}
            </ul>
          ) : <p className="mt-2 text-sm text-muted">No stories were published this month.</p>}
          <p className="mt-3 text-sm text-muted"><b className="text-navy">{r.subscribers.joined}</b> new newsletter {r.subscribers.joined === 1 ? "subscriber" : "subscribers"}; <b className="text-navy">{r.subscribers.total}</b> in total.</p>
        </section>

        <section className="mt-10 break-inside-avoid border-t border-line pt-5 text-sm text-muted">
          <p><b className="text-navy">Data protection:</b> {r.data_requests} personal data {r.data_requests === 1 ? "request" : "requests"} handled this month.</p>
        </section>
      </article>
    </>
  )
}
