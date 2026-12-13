import { Suspense } from "react"
import Image from "next/image"
import Link from "next/link"
import { ExternalLink, ImageIcon, Search } from "lucide-react"
import { notFound } from "next/navigation"
import { Badge, Empty, PageTitle, td, th } from "@/components/admin/ui"
import { CONTENT } from "@/lib/content-config"
import { admin } from "@/lib/frappe"
import { media, shortDate } from "@/lib/format"

const SWATCH: Record<string, string> = { Green: "bg-green", Blue: "bg-blue", Gold: "bg-gold", Navy: "bg-navy" }

export default function ContentListPage({ params, searchParams }: PageProps<"/admin/content/[kind]">) {
  return (
    <Suspense>
      <List params={params} searchParams={searchParams} />
    </Suspense>
  )
}

async function List({ params, searchParams }: Pick<PageProps<"/admin/content/[kind]">, "params" | "searchParams">) {
  const { kind } = await params
  const config = CONTENT[kind]
  if (!config) notFound()
  const search = (await searchParams).search
  const data = await admin<{ rows: Record<string, string | number | null>[]; total: number }>("content_list", { params: { kind, search: typeof search === "string" ? search : undefined, limit: 200 } })
  const today = new Date().toISOString().slice(0, 10)
  const status = (r: Record<string, unknown>) =>
    kind === "roles" ? (r.is_open ? "Open" : "Closed")
    : !r.published ? "Draft"
    : kind === "stories" && typeof r.published_on === "string" && r.published_on > today ? "Scheduled"
    : "Published"
  return (
    <>
      <PageTitle title={config.title} subtitle={config.description} actions={<Link href={`/admin/content/${kind}/new`} className="btn-green btn-sm">+ New {config.singular}</Link>} />
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <form className="flex w-full max-w-md gap-2" action={`/admin/content/${kind}`} role="search">
          <label className="relative flex-1">
            <Search size={16} aria-hidden className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#8a94a3]" />
            <input name="search" defaultValue={typeof search === "string" ? search : ""} placeholder={`Search ${config.title.toLowerCase()}`} className="field py-2 pl-9 text-sm" aria-label="Search" />
          </label>
          <button className="btn-navy btn-sm">Search</button>
        </form>
        <p className="text-sm text-muted"><b className="text-navy">{data.total}</b> {data.total === 1 ? config.singular : config.title.toLowerCase()}{typeof search === "string" && search ? ` matching “${search}”` : ""}</p>
      </div>
      <div className="card overflow-x-auto">
        {data.rows.length ? (
          <table className="w-full min-w-[640px] text-sm">
            <thead><tr className="border-b border-line bg-canvas"><th className={`${th} pl-5`}>{config.fields[0].label}</th>{config.columns.map((c) => <th key={c.name} className={th}>{c.label}</th>)}<th className={th}>Status</th><th className={th}><span className="sr-only">Actions</span></th></tr></thead>
            <tbody>
              {data.rows.map((r) => (
                <tr key={String(r.name)} className="group border-b border-line last:border-0">
                  <td className={`${td} pl-5 align-middle`}>
                    <Link href={`/admin/content/${kind}/${encodeURIComponent(String(r.name))}`} className="flex items-center gap-3 font-semibold text-navy group-hover:text-green">
                      {config.thumb && <Thumb src={r[config.thumb] as string | null} />}
                      <span>{String(r[config.titleField] ?? r.name)}</span>
                    </Link>
                  </td>
                  {config.columns.map((c) => (
                    <td key={c.name} className={`${td} align-middle text-muted ${c.name.endsWith("_on") ? "whitespace-nowrap" : ""}`}>
                      {c.name === "colour" && r.colour ? (
                        <span className="inline-flex items-center gap-2"><span className={`h-4 w-4 ${SWATCH[String(r.colour)] ?? "bg-line"}`} />{r.colour}</span>
                      ) : c.name.endsWith("_on") ? shortDate(r[c.name] as string) : (r[c.name] ?? "—")}
                    </td>
                  ))}
                  <td className={`${td} align-middle`}><Badge>{status(r)}</Badge></td>
                  <td className={`${td} pr-5 text-right align-middle`}>
                    {(() => {
                      const path = status(r) === "Published" || status(r) === "Open" ? config.publicPath?.(r) : null
                      return path ? <a href={path} target="_blank" rel="noopener noreferrer" className="inline-flex p-1.5 text-[#8a94a3] hover:bg-canvas hover:text-green" title="View on website" aria-label={`View ${String(r[config.titleField] ?? "")} on the website`}><ExternalLink size={16} /></a> : null
                    })()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <Empty>Nothing here yet. <Link href={`/admin/content/${kind}/new`} className="font-semibold text-green">Add the first {config.singular}</Link>.</Empty>
        )}
      </div>
    </>
  )
}

function Thumb({ src }: { src: string | null }) {
  const url = media(src)
  return (
    <span className="relative flex h-11 w-14 shrink-0 items-center justify-center overflow-hidden bg-canvas text-[#b3bcc8]">
      {url ? <Image src={url} alt="" fill sizes="56px" className="object-cover" /> : <ImageIcon size={18} />}
    </span>
  )
}
