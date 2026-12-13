import { Suspense } from "react"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { NewsletterEditor } from "@/components/admin/newsletter-editor"
import { PageTitle } from "@/components/admin/ui"
import { admin } from "@/lib/frappe"

export const metadata = { title: "Newsletter" }

export interface NewsletterDoc { name: string; subject: string; body: string; status: string; sent_on: string | null; sent_by: string | null; recipients: number | null; audience: number; email_ready: boolean; html: string }

export default function NewsletterPage({ params }: PageProps<"/admin/newsletters/[name]">) {
  return <Suspense><Body params={params} /></Suspense>
}

async function Body({ params }: { params: PageProps<"/admin/newsletters/[name]">["params"] }) {
  const name = decodeURIComponent((await params).name)
  const isNew = name === "new"
  const doc = isNew ? null : await admin<NewsletterDoc>("newsletter_get", { params: { name } })
  const audience = doc?.audience ?? (await admin<{ audience: number }>("newsletters")).audience
  return (
    <>
      <PageTitle title={doc?.subject ?? "New newsletter"} subtitle={doc?.status === "Sent" ? "Sent. Kept here as a record; it can't be changed." : "Write it, preview it, send yourself a test, then send it."} actions={<Link href="/admin/newsletters" className="btn-outline btn-sm"><ArrowLeft size={15} /> All newsletters</Link>} />
      <NewsletterEditor key={doc?.name ?? "new"} doc={doc} audience={audience} />
    </>
  )
}
