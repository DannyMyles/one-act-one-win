import { Suspense } from "react"
import Link from "next/link"
import { CheckCircle2, Download, Search, ShieldCheck } from "lucide-react"
import { ErasePerson } from "@/components/admin/erase-person"
import { Badge, Empty, PageTitle, Panel, td, th } from "@/components/admin/ui"
import { admin } from "@/lib/frappe"
import { money, shortDate } from "@/lib/format"
import { pickParams } from "@/lib/search"

export const metadata = { title: "Data requests" }

type Row = Record<string, string | number | null>
interface Group { kind: string; label: string; action: "anonymise" | "delete"; what_happens: string; rows: Row[] }
interface Found { by: "email" | "phone"; groups: Group[]; total: number; masked: string; linked: string[] }
interface Logged { name: string; creation: string; request_type: "Access" | "Erasure"; subject: string; handled_by: string; records: number; summary: string }

export default function PrivacyPage({ searchParams }: PageProps<"/admin/privacy">) {
  return (
    <>
      <PageTitle
        title="Personal data requests"
        subtitle="Under Kenya’s Data Protection Act, people can ask to see the personal data the Foundation holds about them, or to have it erased. Look them up by email or phone number."
      />
      <Suspense>
        <Lookup searchParams={searchParams} />
      </Suspense>
      <Suspense>
        <History />
      </Suspense>
    </>
  )
}

/** One line per record, in plain words, so the administrator can check it's the right person. */
function describe(kind: string, r: Row) {
  const when = shortDate(String(r.paid_on || r.creation))
  switch (kind) {
    case "donations": return { title: `${money(Number(r.amount), String(r.currency))} by ${r.method}`, detail: `${when} · ${r.donor_name || "no name"} · ${r.status}` }
    case "monthly": return { title: `${money(Number(r.amount), String(r.currency))} a month by ${r.method}`, detail: `Since ${when} · ${r.status}` }
    case "volunteers": return { title: `Volunteer application: ${r.full_name}`, detail: `${when} · ${r.county || "any county"} · ${r.status}` }
    case "enquiries": return { title: `${r.topic} enquiry from ${r.full_name}`, detail: `${when} · ${r.status}` }
    default: return { title: `Newsletter: ${r.status}`, detail: `Signed up ${when}` }
  }
}

async function Lookup({ searchParams }: { searchParams: PageProps<"/admin/privacy">["searchParams"] }) {
  const { q, erased } = pickParams(await searchParams, ["q", "erased"])
  let found: Found | null = null
  let error: string | null = null
  if (q) {
    try {
      found = await admin<Found>("data_request_find", { params: { query: q } })
    } catch (e) {
      error = e instanceof Error ? e.message : "Couldn’t search."
    }
  }
  return (
    <div className="space-y-6">
      <form action="/admin/privacy" role="search" className="card flex flex-wrap items-end gap-3 p-6">
        <label className="min-w-0 flex-1 text-sm font-semibold text-navy">
          Email address or phone number
          <span className="relative mt-1.5 block">
            <Search size={16} aria-hidden className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#8a94a3]" />
            <input name="q" defaultValue={q} required placeholder="e.g. jane@example.com or 0712 345 678" className="field pl-9" autoComplete="off" />
          </span>
        </label>
        <button className="btn-navy">Find their data</button>
        <p className="w-full text-xs text-muted">Phone numbers match in any form: 0712…, 254712… or +254 712…. Only administrators can see this page.</p>
      </form>

      {erased && (
        <div role="status" className="flex gap-3 border border-green/40 bg-mint/60 p-5">
          <CheckCircle2 className="mt-0.5 shrink-0 text-green" />
          <div className="text-sm">
            <p className="font-semibold text-green">Erased. Nothing is held under {erased} any more.</p>
            <p className="mt-1 text-ink">The log below shows exactly what was done.</p>
            <p className="mt-2 text-muted">
              If they also gave or applied with another email or phone number (M-Pesa gifts often have only a phone number), search for that too.
              Payment records held by Paystack or PayPal themselves aren’t touched by this; the person can ask them directly.
            </p>
          </div>
        </div>
      )}

      {error && <p role="alert" className="bg-rose px-4 py-3 text-sm font-semibold text-[#a93226]">{error}</p>}

      {found && (
        found.total === 0 ? (
          <div className="card"><Empty icon={<ShieldCheck size={24} />}>Nothing is held under {q}. If they used a different email or phone number, search for that instead.</Empty></div>
        ) : (
          <div className="card p-6">
            <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
              <div>
                <h2 className="font-display text-xl font-bold">{found.total} {found.total === 1 ? "record" : "records"} held under {q}</h2>
                <p className="mt-1 text-sm text-muted">
                  Matched by {found.by}. {found.by === "email" ? "M-Pesa gifts given without an email only show up when you search by phone number." : "Enquiries and newsletter sign-ups have no phone number; search by email to find them."}
                </p>
                {found.linked.length > 0 && (
                  <div className="mt-3 bg-cream px-4 py-3 text-sm">
                    <p className="font-semibold text-gold-dark">These records also mention:</p>
                    <ul className="mt-1.5 flex flex-wrap gap-2">
                      {found.linked.map((other) => (
                        <li key={other}><Link href={`/admin/privacy?q=${encodeURIComponent(other)}`} className="inline-flex items-center gap-1.5 border border-gold/50 bg-white px-2.5 py-1 font-mono text-xs text-navy hover:border-gold-dark"><Search size={12} /> {other}</Link></li>
                      ))}
                    </ul>
                    <p className="mt-1.5 text-xs text-muted">Check each one is the same person before including it; families often share one M-Pesa phone. Each is searched and erased separately.</p>
                  </div>
                )}
              </div>
              <form action="/admin/data-export" method="post">
                <input type="hidden" name="query" value={q} />
                <button className="btn-outline btn-sm"><Download size={15} /> Download their data (JSON)</button>
              </form>
            </div>
            <div className="space-y-5">
              {found.groups.map((g) => (
                <section key={g.kind}>
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-display font-bold">{g.label} <span className="font-sans text-sm font-normal text-muted">({g.rows.length})</span></h3>
                    <span className={`px-2 py-1 text-xs font-semibold ${g.action === "delete" ? "bg-rose text-[#a93226]" : "bg-sky text-blue"}`}>If erased: {g.what_happens.toLowerCase()}</span>
                  </div>
                  <ul className="divide-y divide-line border border-line">
                    {g.rows.map((r, i) => {
                      const d = describe(g.kind, r)
                      return (
                        <li key={i} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm">
                          <span><b className="text-navy">{d.title}</b><span className="block text-xs text-muted">{d.detail}</span></span>
                          {r.status ? <Badge>{String(r.status)}</Badge> : null}
                        </li>
                      )
                    })}
                  </ul>
                </section>
              ))}
            </div>
            <div className="mt-6 border-t border-line pt-5">
              <ErasePerson query={q!} total={found.total} />
            </div>
          </div>
        )
      )}
    </div>
  )
}

async function History() {
  const rows = await admin<Logged[]>("data_request_history").catch(() => [] as Logged[])
  return (
    <Panel title="Requests handled" className="mt-6">
      {rows.length ? (
        <div className="-mx-6 overflow-x-auto [&_td:first-child]:pl-6 [&_td:last-child]:pr-6 [&_th:first-child]:pl-6 [&_th:last-child]:pr-6">
          <table className="w-full min-w-[720px] text-sm">
            <thead><tr className="border-b border-line"><th className={th}>Date</th><th className={th}>Request</th><th className={th}>Person</th><th className={th}>What was done</th><th className={th}>Handled by</th></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.name} className="border-b border-line last:border-0">
                  <td className={`${td} whitespace-nowrap`}>{shortDate(r.creation)}</td>
                  <td className={td}><span className={`px-2 py-1 text-[0.6875rem] font-bold uppercase tracking-wide ${r.request_type === "Erasure" ? "bg-rose text-[#a93226]" : "bg-sky text-blue"}`}>{r.request_type}</span></td>
                  <td className={`${td} font-mono text-xs`}>{r.subject}</td>
                  <td className={`${td} text-muted`}>{r.summary}</td>
                  <td className={`${td} whitespace-nowrap`}>{r.handled_by}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="text-sm text-muted">No requests yet. Each download or erasure is recorded here, with the person’s contact masked, so the Foundation can show how it handled requests.</p>
      )}
    </Panel>
  )
}
