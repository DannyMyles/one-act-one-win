import { Suspense } from "react"
import Link from "next/link"
import { Eye } from "lucide-react"
import { notFound } from "next/navigation"
import { ContentForm } from "@/components/admin/content-form"
import { PageTitle } from "@/components/admin/ui"
import { getOptions } from "@/lib/admin-data"
import { CONTENT, DEFAULTS } from "@/lib/content-config"
import { admin } from "@/lib/frappe"

export default function ContentEditPage({ params }: PageProps<"/admin/content/[kind]/[name]">) {
  return (
    <Suspense>
      <Editor params={params} />
    </Suspense>
  )
}

async function Editor({ params }: { params: PageProps<"/admin/content/[kind]/[name]">["params"] }) {
  const { kind, name: raw } = await params
  const config = CONTENT[kind]
  if (!config) notFound()
  const name = decodeURIComponent(raw)
  const isNew = name === "new"
  const [initial, options] = await Promise.all([
    isNew ? Promise.resolve(DEFAULTS[kind] ?? {}) : admin<Record<string, unknown>>("content_get", { params: { kind, name } }),
    getOptions(),
  ])
  return (
    <>
      <PageTitle
        title={isNew ? `New ${config.singular}` : String(initial[config.titleField] ?? name)}
        subtitle={config.description}
        actions={
          <>
            {kind === "stories" && !isNew && (
              <Link href={`/admin/preview/story/${encodeURIComponent(name)}`} target="_blank" className="btn-outline btn-sm"><Eye size={15} /> Preview</Link>
            )}
            <Link href={`/admin/content/${kind}`} className="btn-outline btn-sm">Back to {config.title.toLowerCase()}</Link>
          </>
        }
      />
      <ContentForm key={name} kind={kind} name={isNew ? undefined : name} initial={initial} options={options} />
    </>
  )
}
