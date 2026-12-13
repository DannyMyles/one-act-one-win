import { money } from "@/lib/format"

/** A labelled bar per row, as a share of the total. Plain HTML, so it prints cleanly. */
export function Bars({ rows, empty = "Nothing yet.", unit = "money" }: { rows: { label: string; amount?: number; count: number; share?: number }[]; empty?: string; unit?: "money" | "count" }) {
  if (!rows.length) return <p className="text-sm text-muted">{empty}</p>
  const max = Math.max(...rows.map((r) => (unit === "money" ? r.amount ?? 0 : r.count)), 1)
  return (
    <ul className="space-y-3">
      {rows.map((r) => {
        const value = unit === "money" ? r.amount ?? 0 : r.count
        return (
          <li key={r.label}>
            <div className="flex items-baseline justify-between gap-3 text-sm">
              <span className="font-semibold text-navy">{r.label}</span>
              <span className="whitespace-nowrap text-muted">
                {unit === "money" ? <><b className="text-navy">{money(value)}</b>{r.share !== undefined ? ` · ${Math.round(r.share)}%` : ""} · {r.count} {r.count === 1 ? "gift" : "gifts"}</> : <b className="text-navy">{value}</b>}
              </span>
            </div>
            <div className="mt-1.5 h-2.5 bg-canvas print:border print:border-line">
              <div className="h-full bg-[linear-gradient(90deg,#2e8b34,#7cc242)] print:bg-green" style={{ width: `${Math.max((value / max) * 100, 2)}%` }} />
            </div>
          </li>
        )
      })}
    </ul>
  )
}
