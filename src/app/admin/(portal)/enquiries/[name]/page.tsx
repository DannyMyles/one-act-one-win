import { Suspense } from "react"
import Link from "next/link"
import { ArrowLeft, Mail } from "lucide-react"
import { ReplyBox } from "@/components/admin/reply-box"
import { RecordEditor } from "@/components/admin/record-editor"
import { Badge, PageTitle } from "@/components/admin/ui"
import { admin } from "@/lib/frappe"
import { shortDate } from "@/lib/format"

export const metadata = { title: "Enquiry" }

interface Enquiry {
  name: string
  full_name: string
  email: string
  topic: string
  message: string
  status: string
  notes: string | null
  creation: string
  email_ready: boolean
  replies: { sent_on: string; sent_by: string; message: string }[]
}

export default function EnquiryPage({ params }: PageProps<"/admin/enquiries/[name]">) {
  return (
    <Suspense>
      <Detail params={params} />
    </Suspense>
  )
}

async function Detail({ params }: { params: PageProps<"/admin/enquiries/[name]">["params"] }) {
  const { name } = await params
  const e = await admin<Enquiry>("record_detail", { params: { kind: "enquiries", name: decodeURIComponent(name) } })
  const firstName = e.full_name.split(" ")[0] || e.full_name
  return (
    <>
      <PageTitle
        title={e.full_name}
        subtitle={`${e.topic} enquiry · received ${shortDate(e.creation)}`}
        actions={<Link href="/admin/enquiries" className="btn-outline btn-sm"><ArrowLeft size={15} /> All enquiries</Link>}
      />
      <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          <ol className="space-y-4" aria-label="Conversation">
            <li className="card p-6">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-sm">
                <span><b className="text-navy">{e.full_name}</b> <span className="text-muted">wrote</span></span>
                <span className="text-xs text-muted">{shortDate(e.creation)}</span>
              </div>
              <p className="whitespace-pre-line leading-7 text-ink">{e.message}</p>
            </li>
            {e.replies.map((r, i) => (
              <li key={i} className="card ml-6 border-l-4 border-l-green p-6 sm:ml-12">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-sm">
                  <span><b className="text-navy">{r.sent_by}</b> <span className="text-muted">replied by email</span></span>
                  <span className="text-xs text-muted">{shortDate(r.sent_on)}</span>
                </div>
                <p className="whitespace-pre-line leading-7 text-ink">{r.message}</p>
              </li>
            ))}
          </ol>
          <ReplyBox kind="enquiries" name={e.name} to={e.email} firstName={firstName} ready={e.email_ready} quoted="their message is quoted below yours" />
          <p className="text-xs text-muted">
            Their answers come to the Foundation’s inbox, not here. Paste anything worth keeping into the notes.
          </p>
        </div>
        <aside className="space-y-4">
          <div className="card p-6">
            <h2 className="mb-4 font-display text-lg font-bold">Details</h2>
            <dl className="space-y-3 text-sm">
              <div><dt className="text-muted">Email</dt><dd><a href={`mailto:${e.email}`} className="inline-flex items-center gap-1.5 font-semibold text-green hover:underline"><Mail size={14} /> {e.email}</a></dd></div>
              <div><dt className="text-muted">Topic</dt><dd className="font-semibold">{e.topic}</dd></div>
              <div><dt className="text-muted">Status</dt><dd className="mt-1"><Badge>{e.status}</Badge></dd></div>
              <div><dt className="text-muted">Replies sent</dt><dd className="font-semibold">{e.replies.length}</dd></div>
            </dl>
          </div>
          <div className="card p-6">
            <h2 className="mb-3 font-display text-lg font-bold">Status &amp; notes</h2>
            <RecordEditor kind="enquiries" name={e.name} status={e.status} statuses={["New", "Replied", "Closed"]} notes={e.notes} />
          </div>
        </aside>
      </div>
    </>
  )
}
