import Link from "next/link"
import { Inbox } from "lucide-react"
import { cn } from "@/lib/format"

export function PageTitle({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: React.ReactNode }) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4 border-b border-line pb-6">
      <div>
        <h1 className="text-2xl font-extrabold sm:text-[1.875rem]">{title}</h1>
        {subtitle && <p className="mt-1.5 max-w-2xl text-sm leading-6 text-muted">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  )
}

const BADGE: Record<string, string> = {
  Successful: "bg-mint text-green",
  Active: "bg-mint text-green",
  Accepted: "bg-mint text-green",
  Subscribed: "bg-mint text-green",
  Replied: "bg-mint text-green",
  Published: "bg-mint text-green",
  Pending: "bg-cream text-gold-dark",
  New: "bg-cream text-gold-dark",
  Draft: "bg-[#eef1f4] text-muted",
  Contacted: "bg-sky text-blue",
  Scheduled: "bg-sky text-blue",
  Paused: "bg-sky text-blue",
  Failed: "bg-rose text-[#c0392b]",
  Declined: "bg-rose text-[#c0392b]",
  Cancelled: "bg-[#eef1f4] text-muted",
  Abandoned: "bg-[#eef1f4] text-muted",
  Closed: "bg-[#eef1f4] text-muted",
  Unsubscribed: "bg-[#eef1f4] text-muted",
}

export function Badge({ children }: { children: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 whitespace-nowrap px-2 py-1 text-[0.6875rem] font-bold uppercase tracking-wide", BADGE[children] ?? "bg-[#eef1f4] text-muted")}>
      <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-current" />
      {children}
    </span>
  )
}

export function Stat({ label, value, note, tone = "text-green", icon, accent = "bg-mint text-green" }: { label: string; value: string; note?: string; tone?: string; icon?: React.ReactNode; accent?: string }) {
  return (
    <div className="card card-hover flex items-start gap-4 p-6">
      {icon && <span className={cn("flex h-14 w-14 shrink-0 items-center justify-center", accent)}>{icon}</span>}
      <div className="min-w-0">
        <p className="text-[0.8125rem] font-semibold text-muted">{label}</p>
        <p className={cn("mt-1.5 whitespace-nowrap font-display font-bold leading-tight text-navy", value.length > 9 ? "text-[1.375rem]" : value.length > 6 ? "text-[1.625rem]" : "text-[1.875rem]")} title={value}>{value}</p>
        {note && <p className={cn("mt-1 text-xs font-semibold", tone)}>{note}</p>}
      </div>
    </div>
  )
}

export function Panel({ title, action, children, className }: { title: string; action?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn("card p-6", className)}>
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="font-display text-base font-bold">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  )
}

export function Empty({ children, icon }: { children: React.ReactNode; icon?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center py-10 text-center">
      <span className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-canvas text-[#9aa4b1]">{icon ?? <Inbox size={24} />}</span>
      <p className="max-w-sm text-sm text-muted">{children}</p>
    </div>
  )
}

/** Filters are a plain GET form, so a filtered list has its own address and can be bookmarked or shared. */
export function FilterBar({ children, action }: { children: React.ReactNode; action: string }) {
  return (
    <form action={action} className="card mb-4 flex flex-wrap items-end gap-3 p-4">
      {children}
      <button className="btn-navy btn-sm">Apply</button>
      <Link href={action} className="btn-outline btn-sm">Clear</Link>
    </form>
  )
}

export function FilterSelect({ name, label, value, options }: { name: string; label: string; value?: string; options: (string | { value: string; label: string })[] }) {
  return (
    <label className="text-xs font-semibold text-muted">
      {label}
      <select name={name} defaultValue={value ?? ""} className="field mt-1 py-2 text-sm">
        <option value="">All</option>
        {options.map((o) => typeof o === "string" ? <option key={o}>{o}</option> : <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </label>
  )
}

export function Pager({ base, params, total, start, limit }: { base: string; params: Record<string, string | undefined>; total: number; start: number; limit: number }) {
  if (total <= limit) return <p className="mt-3 text-xs text-muted">{total} {total === 1 ? "record" : "records"}</p>
  const link = (s: number) => {
    const q = new URLSearchParams(Object.entries({ ...params, start: String(s) }).filter(([, v]) => v) as [string, string][])
    return `${base}?${q}`
  }
  return (
    <div className="mt-3 flex items-center justify-between text-sm">
      <span className="text-muted">{start + 1}–{Math.min(start + limit, total)} of {total}</span>
      <span className="flex gap-2">
        {start > 0 && <Link href={link(Math.max(start - limit, 0))} className="btn-outline btn-sm">Previous</Link>}
        {start + limit < total && <Link href={link(start + limit)} className="btn-outline btn-sm">Next</Link>}
      </span>
    </div>
  )
}

export const th = "px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-[#8a94a3]"
export const td = "px-4 py-3.5 align-top"
