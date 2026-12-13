import { Suspense } from "react"
import Link from "next/link"
import { BookOpen, CheckCircle2, Circle, HandCoins, Inbox, Repeat, Settings, Users } from "lucide-react"
import { Badge, Empty, Panel, Stat, td, th } from "@/components/admin/ui"
import { admin } from "@/lib/frappe"
import { money, shortDate } from "@/lib/format"
import { getMe } from "@/lib/admin-data"

export const metadata = { title: "Dashboard" }

interface Dashboard {
  donations?: {
    total_kes: number
    count: number
    by_method: Record<string, number>
    by_designation: { label: string; amount: number; share: number }[]
    recent: { reference: string; donor_name: string | null; anonymous: number; method: string; frequency: string; amount: number; currency: string; status: string; designation: string; county: string | null; program: string | null; creation: string }[]
    trend: { month: string; amount: number }[]
  }
  monthly?: { active: number; card: number; mpesa: number }
  volunteers?: { new: number; this_month: number; recent: { name: string; full_name: string; county: string | null; skills: string | null; creation: string }[] }
  enquiries?: { open: number }
  content?: { stories: number; drafts: number; subscribers: number }
  launch?: { label: string; done: boolean; href: string | null }[]
}

const BAR = ["bg-navy", "bg-green", "bg-blue", "bg-gold", "bg-lime"]

export default function DashboardPage() {
  return (
    <Suspense fallback={<div className="grid animate-pulse gap-4 sm:grid-cols-2 xl:grid-cols-4">{[0, 1, 2, 3].map((i) => <div key={i} className="card h-28" />)}</div>}>
      <DashboardBody />
    </Suspense>
  )
}

async function DashboardBody() {
  const [me, d] = await Promise.all([getMe(), admin<Dashboard>("dashboard")])
  const hour = Number(new Intl.DateTimeFormat("en-KE", { hour: "numeric", hour12: false, timeZone: "Africa/Nairobi" }).format(new Date()))
  const greet = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening"
  const max = Math.max(1, ...(d.donations?.trend.map((t) => t.amount) ?? [1]))
  const today = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Nairobi" }).format(new Date())
  return (
    <>
      <section className="relative mb-5 overflow-hidden bg-[linear-gradient(110deg,#0f2f57_0%,#163f73_55%,#2e8b34_140%)] p-6 text-white sm:p-8">
        <span aria-hidden className="absolute -right-10 -top-16 h-56 w-56 rounded-full bg-lime/15" />
        <span aria-hidden className="absolute right-40 -bottom-20 h-40 w-40 rounded-full bg-gold/15" />
        <p className="relative text-sm text-white/70">{today}</p>
        <h1 className="relative mt-1 text-2xl font-bold text-white sm:text-3xl">{greet}, {me.first_name || me.full_name.split(" ")[0]}</h1>
        <p className="relative mt-1 text-white/75">Here’s what’s happening at One Act One Win this month.</p>
        <div className="relative mt-6 flex flex-wrap gap-2">
          {me.can.content && <Link href="/admin/content/stories/new" className="btn-gold btn-sm"><BookOpen size={15} /> Write a story</Link>}
          {me.can.volunteers && <Link href="/admin/volunteers?status=New" className="btn-ghost-white btn-sm"><Users size={15} /> Review volunteers</Link>}
          {me.can.donations && <Link href="/admin/export/donations" className="btn-ghost-white btn-sm"><HandCoins size={15} /> Export donations</Link>}
          {me.can.settings && <Link href="/admin/settings" className="btn-ghost-white btn-sm"><Settings size={15} /> Settings</Link>}
        </div>
      </section>

      {d.launch && d.launch.some((step) => !step.done) && <Launch steps={d.launch} />}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {d.donations && <Stat icon={<HandCoins size={22} />} accent="bg-mint text-green" label="Donations this month" value={money(d.donations.total_kes)} note={`${d.donations.count} gifts`} />}
        {d.monthly && <Stat icon={<Repeat size={22} />} accent="bg-sky text-blue" label="Monthly donors" value={String(d.monthly.active)} note={`${d.monthly.card} card · ${d.monthly.mpesa} M-Pesa`} tone="text-blue" />}
        {d.volunteers && <Stat icon={<Users size={22} />} accent="bg-cream text-gold-dark" label="New volunteers" value={String(d.volunteers.new)} note={`${d.volunteers.this_month} signed up this month`} tone="text-gold-dark" />}
        {d.enquiries && <Stat icon={<Inbox size={22} />} accent="bg-rose text-[#c0392b]" label="Open enquiries" value={String(d.enquiries.open)} note="awaiting a reply" tone="text-muted" />}
        {d.content && !d.donations && <Stat icon={<BookOpen size={22} />} label="Published stories" value={String(d.content.stories)} note={`${d.content.drafts} drafts`} />}
        {d.content && !d.donations && <Stat icon={<Inbox size={22} />} accent="bg-sky text-blue" label="Newsletter subscribers" value={String(d.content.subscribers)} />}
      </div>

      {d.donations && (
        <div className="mt-4 grid gap-4 xl:grid-cols-[1.6fr_1fr]">
          <Panel title="Recent donations" action={<Link href="/admin/donations" className="text-sm font-semibold text-green">View all</Link>}>
            {d.donations.recent.length ? (
              <div className="-mx-6 overflow-x-auto [&_td:first-child]:pl-6 [&_td:last-child]:pr-6 [&_th:first-child]:pl-6 [&_th:last-child]:pr-6">
                <table className="w-full min-w-[560px] text-sm">
                  <thead><tr className="border-b border-line"><th className={th}>Donor</th><th className={th}>Method</th><th className={th}>Directed to</th><th className={th}>Status</th><th className={`${th} text-right`}>Amount</th></tr></thead>
                  <tbody>
                    {d.donations.recent.map((r) => (
                      <tr key={r.reference} className="border-b border-line last:border-0">
                        <td className={td}><Link href={`/admin/donations/${r.reference}`} className="font-semibold text-navy hover:underline">{r.anonymous ? "Anonymous" : r.donor_name || "—"}</Link><span className="block text-xs text-muted">{shortDate(r.creation)}</span></td>
                        <td className={td}>{r.method}{r.frequency === "Monthly" ? " · monthly" : ""}</td>
                        <td className={td}>{r.designation === "Most needed" ? "Most needed" : r.county || r.program}</td>
                        <td className={td}><Badge>{r.status}</Badge></td>
                        <td className={`${td} text-right font-bold`}>{money(r.amount, r.currency)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <Empty icon={<HandCoins size={24} />}>No donations yet. They’ll appear here as soon as online giving is switched on.</Empty>
            )}
          </Panel>
          <div className="grid gap-4">
            <Panel title="Directed to, this month">
              {d.donations.by_designation.length ? (
                <div className="space-y-3 text-sm">
                  {d.donations.by_designation.map((b, i) => (
                    <div key={b.label}>
                      <div className="flex justify-between"><span>{b.label}</span><b>{Math.round(b.share)}%</b></div>
                      <div className="mt-1 h-2 bg-canvas"><div className={`h-full ${BAR[i % 5]}`} style={{ width: `${b.share}%` }} /></div>
                    </div>
                  ))}
                </div>
              ) : (
                <Empty>Nothing given this month yet.</Empty>
              )}
            </Panel>
            <Panel title="Last six months">
              <div className="relative" role="img" aria-label={`Donations by month: ${d.donations.trend.map((t) => `${t.month} ${money(t.amount)}`).join(", ")}`}>
                <div className="flex h-40 items-stretch gap-2 border-b border-line">
                  {d.donations.trend.map((t, i) => (
                    <div key={t.month} className="group flex flex-1 flex-col justify-end" title={money(t.amount)}>
                      {t.amount > 0 && <span className="mb-1 text-center text-[0.625rem] font-semibold text-muted opacity-0 transition-opacity group-hover:opacity-100">{money(t.amount)}</span>}
                      <div className={i === d.donations!.trend.length - 1 ? "bg-[linear-gradient(180deg,#f5b301,#d99c00)]" : "bg-[linear-gradient(180deg,#7cc242,#2e8b34)]"} style={{ height: t.amount ? `${Math.max((t.amount / max) * 100, 4)}%` : "2px" }} />
                    </div>
                  ))}
                </div>
                <div className="mt-2 flex gap-2">
                  {d.donations.trend.map((t) => <span key={t.month} className="flex-1 text-center text-[0.6875rem] text-muted">{new Date(`${t.month}-01`).toLocaleDateString("en-GB", { month: "short" })}</span>)}
                </div>
                {!d.donations.trend.some((t) => t.amount) && <p className="absolute inset-x-0 top-12 text-center text-sm text-muted">No gifts yet. Bars appear as donations come in.</p>}
              </div>
            </Panel>
          </div>
        </div>
      )}

      {d.volunteers && (
        <Panel title="New volunteer applications" className="mt-4" action={<Link href="/admin/volunteers?status=New" className="text-sm font-semibold text-green">View all</Link>}>
          {d.volunteers.recent.length ? (
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
              {d.volunteers.recent.map((v) => (
                <Link key={v.name} href={`/admin/volunteers?search=${encodeURIComponent(v.full_name)}`} className="flex items-center justify-between gap-3 border border-line p-4 hover:border-green">
                  <span>
                    <b className="block text-sm">{v.full_name}</b>
                    <span className="text-xs text-muted">{[v.county, v.skills].filter(Boolean).join(" · ") || "Any county"}</span>
                  </span>
                  <span className="btn-green btn-sm">Review</span>
                </Link>
              ))}
            </div>
          ) : (
            <Empty icon={<Users size={24} />}>No new applications. New sign-ups from the website appear here.</Empty>
          )}
        </Panel>
      )}
    </>
  )
}

function Launch({ steps }: { steps: { label: string; done: boolean; href: string | null }[] }) {
  const done = steps.filter((s) => s.done).length
  return (
    <section className="card mb-5 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-bold">Ready to launch?</h2>
          <p className="text-sm text-muted">{done} of {steps.length} done. This list disappears once everything is ticked.</p>
        </div>
        <div className="h-2 w-48 bg-canvas"><div className="h-full bg-green" style={{ width: `${(done / steps.length) * 100}%` }} /></div>
      </div>
      <ul className="mt-4 grid gap-2 md:grid-cols-2">
        {steps.map((step) => (
          <li key={step.label} className="flex items-center gap-3 text-sm">
            {step.done ? <CheckCircle2 size={20} className="shrink-0 text-green" /> : <Circle size={20} className="shrink-0 text-[#c8ccd3]" />}
            {step.href && !step.done ? (
              <Link href={step.href} className="font-semibold text-navy hover:text-green hover:underline">{step.label}</Link>
            ) : (
              <span className={step.done ? "text-muted line-through" : "font-semibold text-navy"}>{step.label}{!step.done && !step.href ? " (in Frappe Desk: Email Account)" : ""}</span>
            )}
          </li>
        ))}
      </ul>
    </section>
  )
}
