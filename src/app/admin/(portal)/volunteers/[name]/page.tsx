import { Suspense } from "react"
import Link from "next/link"
import { ArrowLeft, Mail, MessageCircle, Phone } from "lucide-react"
import { RecordEditor } from "@/components/admin/record-editor"
import { ReplyBox } from "@/components/admin/reply-box"
import { Badge, PageTitle } from "@/components/admin/ui"
import { admin } from "@/lib/frappe"
import { shortDate } from "@/lib/format"

export const metadata = { title: "Volunteer application" }

interface Application {
  name: string
  full_name: string
  email: string
  phone: string | null
  county: string | null
  role: string | null
  role_title?: string | null
  availability: string | null
  skills: string | null
  message: string | null
  status: string
  notes: string | null
  creation: string
  email_ready: boolean
  replies: { sent_on: string; sent_by: string; message: string }[]
}

const STATUSES = ["New", "Contacted", "Accepted", "Declined"]

export default function VolunteerPage({ params }: PageProps<"/admin/volunteers/[name]">) {
  return (
    <Suspense>
      <Detail params={params} />
    </Suspense>
  )
}

async function Detail({ params }: { params: PageProps<"/admin/volunteers/[name]">["params"] }) {
  const { name } = await params
  const v = await admin<Application>("record_detail", { params: { kind: "volunteers", name: decodeURIComponent(name) } })
  const firstName = v.full_name.split(" ")[0] || v.full_name
  const phone = v.phone ? `+${v.phone.replace(/^\+/, "")}` : null
  const fact = (label: string, value: React.ReactNode) => (
    <div><dt className="text-muted">{label}</dt><dd className="font-semibold text-navy">{value || "—"}</dd></div>
  )
  return (
    <>
      <PageTitle
        title={v.full_name}
        subtitle={`Applied to volunteer · ${shortDate(v.creation)}`}
        actions={<Link href="/admin/volunteers" className="btn-outline btn-sm"><ArrowLeft size={15} /> All applications</Link>}
      />
      <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          <ol className="space-y-4" aria-label="Conversation">
            <li className="card p-6">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-sm">
                <span><b className="text-navy">{v.full_name}</b> <span className="text-muted">applied</span></span>
                <span className="text-xs text-muted">{shortDate(v.creation)}</span>
              </div>
              <dl className="grid gap-4 text-sm sm:grid-cols-3">
                {fact("Role", v.role_title ?? (v.role ? v.role : "Any role"))}
                {fact("County", v.county ?? "Any county")}
                {fact("Availability", v.availability)}
              </dl>
              {v.skills && (
                <div className="mt-5">
                  <p className="text-xs font-semibold uppercase tracking-wide text-[#8a94a3]">Skills</p>
                  <p className="mt-1 leading-7">{v.skills}</p>
                </div>
              )}
              {v.message && (
                <div className="mt-5">
                  <p className="text-xs font-semibold uppercase tracking-wide text-[#8a94a3]">Their message</p>
                  <p className="mt-1 whitespace-pre-line leading-7">{v.message}</p>
                </div>
              )}
            </li>
            {v.replies.map((r, i) => (
              <li key={i} className="card ml-6 border-l-4 border-l-green p-6 sm:ml-12">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-sm">
                  <span><b className="text-navy">{r.sent_by}</b> <span className="text-muted">replied by email</span></span>
                  <span className="text-xs text-muted">{shortDate(r.sent_on)}</span>
                </div>
                <p className="whitespace-pre-line leading-7 text-ink">{r.message}</p>
              </li>
            ))}
          </ol>
          <ReplyBox kind="volunteers" name={v.name} to={v.email} firstName={firstName} ready={v.email_ready} quoted="their application is summarised below yours" />
          <p className="text-xs text-muted">
            A first reply moves a new application to Contacted. Their answers come to the Foundation’s inbox; paste anything worth keeping into the notes.
          </p>
        </div>
        <aside className="space-y-4">
          <div className="card p-6">
            <h2 className="mb-4 font-display text-lg font-bold">Contact</h2>
            <div className="space-y-2.5 text-sm">
              <a href={`mailto:${v.email}`} className="flex items-center gap-2 font-semibold text-green hover:underline"><Mail size={15} /> {v.email}</a>
              {phone && <a href={`tel:${phone}`} className="flex items-center gap-2 font-semibold text-green hover:underline"><Phone size={15} /> {phone}</a>}
              {phone && <a href={`https://wa.me/${phone.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 font-semibold text-green hover:underline"><MessageCircle size={15} /> WhatsApp</a>}
            </div>
            <dl className="mt-5 space-y-3 border-t border-line pt-4 text-sm">
              <div><dt className="text-muted">Status</dt><dd className="mt-1"><Badge>{v.status}</Badge></dd></div>
              <div><dt className="text-muted">Replies sent</dt><dd className="font-semibold">{v.replies.length}</dd></div>
            </dl>
          </div>
          <div className="card p-6">
            <h2 className="mb-3 font-display text-lg font-bold">Status &amp; notes</h2>
            <RecordEditor kind="volunteers" name={v.name} status={v.status} statuses={STATUSES} notes={v.notes} />
          </div>
        </aside>
      </div>
    </>
  )
}
