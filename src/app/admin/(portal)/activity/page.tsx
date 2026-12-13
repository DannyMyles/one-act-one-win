import { Suspense } from "react"
import Link from "next/link"
import { FilePlus2, History, PencilLine, Trash2 } from "lucide-react"
import { Empty, FilterBar, FilterSelect, PageTitle } from "@/components/admin/ui"
import { admin } from "@/lib/frappe"
import { pickParams } from "@/lib/search"

export const metadata = { title: "Activity" }

interface Event { when: string; who: string; action: "added" | "edited" | "deleted"; type: string; doctype: string; name: string | null; title?: string; detail: string | null }

const ICON = { added: FilePlus2, edited: PencilLine, deleted: Trash2 }
const TONE = { added: "bg-mint text-green", edited: "bg-sky text-blue", deleted: "bg-rose text-[#c0392b]" }
// Where each kind of record opens in the portal.
const HREF: Record<string, (name: string) => string | null> = {
  "OAOW Story": (n) => `/admin/content/stories/${encodeURIComponent(n)}`,
  "OAOW Program": (n) => `/admin/content/programs/${encodeURIComponent(n)}`,
  "OAOW County": (n) => `/admin/content/counties/${encodeURIComponent(n)}`,
  "OAOW Team Member": (n) => `/admin/content/team/${encodeURIComponent(n)}`,
  "OAOW Document": (n) => `/admin/content/documents/${encodeURIComponent(n)}`,
  "OAOW Volunteer Role": (n) => `/admin/content/roles/${encodeURIComponent(n)}`,
  "OAOW Volunteer Application": (n) => `/admin/volunteers/${encodeURIComponent(n)}`,
  "OAOW Enquiry": (n) => `/admin/enquiries/${encodeURIComponent(n)}`,
  "OAOW Newsletter": (n) => `/admin/newsletters/${encodeURIComponent(n)}`,
  "OAOW Settings": () => "/admin/settings",
}

function when(value: string) {
  const d = new Date(value.replace(" ", "T"))
  return d.toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })
}

export default function ActivityPage({ searchParams }: PageProps<"/admin/activity">) {
  return <Suspense><List searchParams={searchParams} /></Suspense>
}

async function List({ searchParams }: { searchParams: PageProps<"/admin/activity">["searchParams"] }) {
  const { kind } = pickParams(await searchParams, ["kind"])
  const d = await admin<{ events: Event[]; types: string[] }>("activity", { params: { kind } })
  return (
    <>
      <PageTitle title="Activity" subtitle="Who added, changed or deleted what in the portal, newest first. Form submissions from the website show as “Website visitor”." />
      <FilterBar action="/admin/activity"><FilterSelect name="kind" label="Type" value={kind} options={d.types} /></FilterBar>
      <div className="card">
        {d.events.length ? (
          <ol className="divide-y divide-line">
            {d.events.map((e, i) => {
              const Icon = ICON[e.action]
              const href = e.name && e.action !== "deleted" ? HREF[e.doctype]?.(e.name) : null
              const label = e.title || e.name || e.type
              return (
                <li key={i} className="flex items-start gap-4 px-6 py-4">
                  <span className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center ${TONE[e.action]}`}><Icon size={17} /></span>
                  <div className="min-w-0 flex-1 text-sm">
                    <p>
                      <b className="text-navy">{e.who}</b> {e.action} {e.type.toLowerCase()}{" "}
                      {href ? <Link href={href} className="font-semibold text-green hover:underline">{label}</Link> : <b className="text-navy">{label}</b>}
                    </p>
                    {e.detail && <p className="mt-0.5 text-xs text-muted">Changed: {e.detail}</p>}
                  </div>
                  <time className="shrink-0 whitespace-nowrap text-xs text-muted" dateTime={e.when}>{when(e.when)}</time>
                </li>
              )
            })}
          </ol>
        ) : <Empty icon={<History size={24} />}>Nothing yet.</Empty>}
      </div>
    </>
  )
}
