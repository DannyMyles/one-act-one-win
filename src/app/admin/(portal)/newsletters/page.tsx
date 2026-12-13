import { Suspense } from "react"
import Link from "next/link"
import { Mail } from "lucide-react"
import { Badge, Empty, PageTitle, td, th } from "@/components/admin/ui"
import { admin } from "@/lib/frappe"
import { shortDate } from "@/lib/format"

export const metadata = { title: "Newsletters" }

interface Row { name: string; subject: string; status: string; sent_on: string | null; recipients: number | null; modified: string }

export default function NewslettersPage() {
  return <Suspense><List /></Suspense>
}

async function List() {
  const d = await admin<{ rows: Row[]; audience: number; email_ready: boolean }>("newsletters")
  return (
    <>
      <PageTitle
        title="Newsletters"
        subtitle={`Write an update and send it to everyone who has confirmed their subscription (${d.audience} ${d.audience === 1 ? "person" : "people"} at the moment). Each email has its own unsubscribe link.`}
        actions={<Link href="/admin/newsletters/new" className="btn-green btn-sm">+ New newsletter</Link>}
      />
      {!d.email_ready && (
        <p className="mb-4 bg-cream px-4 py-3 text-sm text-gold-dark">Newsletters can be written now, but not sent until the Foundation’s sending address is set up (Site &amp; payments › Emails).</p>
      )}
      <div className="card overflow-x-auto">
        {d.rows.length ? (
          <table className="w-full min-w-[640px] text-sm">
            <thead><tr className="border-b border-line bg-canvas"><th className={`${th} pl-5`}>Subject</th><th className={th}>Status</th><th className={th}>Sent</th><th className={th}>Recipients</th></tr></thead>
            <tbody>
              {d.rows.map((r) => (
                <tr key={r.name} className="border-b border-line last:border-0">
                  <td className={`${td} pl-5`}><Link href={`/admin/newsletters/${encodeURIComponent(r.name)}`} className="font-semibold text-navy hover:text-green hover:underline">{r.subject}</Link><span className="block text-xs text-muted">Last changed {shortDate(r.modified)}</span></td>
                  <td className={td}><Badge>{r.status}</Badge></td>
                  <td className={`${td} whitespace-nowrap text-muted`}>{r.sent_on ? shortDate(r.sent_on) : "—"}</td>
                  <td className={`${td} text-muted`}>{r.recipients ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : <Empty icon={<Mail size={24} />}>No newsletters yet. <Link href="/admin/newsletters/new" className="font-semibold text-green">Write the first one</Link>.</Empty>}
      </div>
    </>
  )
}
