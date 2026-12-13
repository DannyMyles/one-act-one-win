import { Suspense } from "react"
import Link from "next/link"
import { HandCoins, Repeat, UserPlus, Users } from "lucide-react"
import { Bars } from "@/components/admin/bars"
import { PageTitle, Panel, Stat } from "@/components/admin/ui"
import { admin } from "@/lib/frappe"
import { money } from "@/lib/format"
import { pickParams } from "@/lib/search"

export const metadata = { title: "Giving insights" }

type Row = { label: string; amount: number; count: number; share: number }
interface Insights {
  period: "year" | "12m" | "all"; total_kes: number; count: number; average_kes: number; donors: number; new_donors: number; returning_donors: number; gave_more_than_once: number
  by_designation: Row[]; by_county: Row[]; by_program: Row[]; by_method: Row[]; monthly_share: number
  months: { month: string; amount: number; count: number }[]
  monthly_gifts: { active: number; started: number; cancelled: number }
}

const PERIODS = [{ key: "year", label: "This year" }, { key: "12m", label: "Last 12 months" }, { key: "all", label: "All time" }] as const

export default function InsightsPage({ searchParams }: PageProps<"/admin/insights">) {
  return <Suspense><Body searchParams={searchParams} /></Suspense>
}

async function Body({ searchParams }: { searchParams: PageProps<"/admin/insights">["searchParams"] }) {
  const { period = "year" } = pickParams(await searchParams, ["period"])
  const d = await admin<Insights>("insights", { params: { period } })
  const max = Math.max(...d.months.map((m) => m.amount), 1)
  const pct = (n: number) => (d.donors ? `${Math.round((n / d.donors) * 100)}% of donors` : "—")
  return (
    <>
      <PageTitle
        title="Giving insights"
        subtitle="Where gifts come from and where they go. Successful gifts only, in Kenya shillings."
        actions={
          <div className="flex border border-line bg-white" role="tablist" aria-label="Period">
            {PERIODS.map((p) => (
              <Link key={p.key} href={`/admin/insights?period=${p.key}`} role="tab" aria-selected={d.period === p.key} className={`px-3 py-2 text-sm font-semibold ${d.period === p.key ? "bg-navy text-white" : "text-muted hover:text-navy"}`}>{p.label}</Link>
            ))}
          </div>
        }
      />
      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat icon={<HandCoins size={22} />} label="Given" value={money(d.total_kes)} note={`${d.count} ${d.count === 1 ? "gift" : "gifts"} · average ${money(Math.round(d.average_kes))}`} />
        <Stat icon={<Users size={22} />} accent="bg-sky text-blue" tone="text-blue" label="Donors" value={String(d.donors)} note={`${d.gave_more_than_once} gave more than once`} />
        <Stat icon={<UserPlus size={22} />} accent="bg-cream text-gold-dark" tone="text-gold-dark" label="New donors" value={String(d.new_donors)} note={`${pct(d.returning_donors)} came back`} />
        <Stat icon={<Repeat size={22} />} accent="bg-mint text-green" label="Monthly gifts" value={String(d.monthly_gifts.active)} note={`${d.monthly_gifts.started} started · ${d.monthly_gifts.cancelled} cancelled`} />
      </div>
      <Panel title="Last 12 months" className="mb-6">
        <div className="flex h-48 items-stretch gap-2 border-b border-line">
          {d.months.map((m) => (
            <div key={m.month} className="group flex flex-1 flex-col justify-end" title={`${money(m.amount)} · ${m.count} gifts`}>
              {m.amount > 0 && <span className="mb-1 text-center text-[0.625rem] font-semibold text-muted">{money(m.amount).replace("KES ", "")}</span>}
              <div className="bg-[linear-gradient(180deg,#7cc242,#2e8b34)]" style={{ height: m.amount ? `${Math.max((m.amount / max) * 100, 3)}%` : "2px" }} />
            </div>
          ))}
        </div>
        <div className="mt-2 flex gap-2">
          {d.months.map((m) => <span key={m.month} className="flex-1 text-center text-[0.6875rem] text-muted">{new Date(`${m.month}-01`).toLocaleDateString("en-GB", { month: "short" })}</span>)}
        </div>
      </Panel>
      <div className="grid gap-6 xl:grid-cols-2">
        <Panel title="Where gifts went"><Bars rows={d.by_designation} empty="No gifts in this period yet." /></Panel>
        <Panel title="How people gave">
          <Bars rows={d.by_method} empty="No gifts in this period yet." />
          {d.total_kes > 0 && <p className="mt-4 text-sm text-muted">{Math.round(d.monthly_share)}% of the money came from monthly gifts.</p>}
        </Panel>
        <Panel title="By county (gifts directed to a county)"><Bars rows={d.by_county} empty="No gifts were directed to a county in this period." /></Panel>
        <Panel title="By program (gifts directed to a program)"><Bars rows={d.by_program} empty="No gifts were directed to a program in this period." /></Panel>
      </div>
    </>
  )
}
