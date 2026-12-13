import { Suspense } from "react"
import Link from "next/link"
import { ArrowLeft, Eye } from "lucide-react"
import { Picture } from "@/components/site/picture"
import { getOptions } from "@/lib/admin-data"
import { admin } from "@/lib/frappe"
import { longDate } from "@/lib/format"

export const metadata = { title: "Preview" }

interface Draft {
  title: string; category: string; program: string | null; county: string | null; author: string | null; published: number; published_on: string | null
  cover_image: string | null; cover_caption: string | null; image_credit: string | null; image_credit_url: string | null; excerpt: string | null; content: string | null
}

/** A story exactly as the website will show it, drafts and scheduled stories included. Staff only. */
export default function StoryPreviewPage({ params }: PageProps<"/admin/preview/story/[name]">) {
  return (
    <Suspense>
      <Preview params={params} />
    </Suspense>
  )
}

async function Preview({ params }: { params: PageProps<"/admin/preview/story/[name]">["params"] }) {
  const name = decodeURIComponent((await params).name)
  const [story, options] = await Promise.all([admin<Draft>("content_get", { params: { kind: "stories", name } }), getOptions()])
  const program = options.programs.find((p) => p.name === story.program) ?? null
  const today = new Date().toISOString().slice(0, 10)
  const state = !story.published ? "Draft: not on the website yet" : story.published_on && story.published_on > today ? `Scheduled: goes live on ${longDate(story.published_on)}` : "Published: this is what visitors see"
  return (
    <div className="min-h-dvh bg-white">
      <div className="sticky top-0 z-50 flex flex-wrap items-center justify-between gap-3 bg-navy px-5 py-3 text-sm text-white">
        <span className="inline-flex items-center gap-2 font-semibold"><Eye size={16} className="text-lime" /> Preview · {state}</span>
        <Link href={`/admin/content/stories/${encodeURIComponent(name)}`} className="inline-flex items-center gap-1.5 font-semibold text-lime hover:underline"><ArrowLeft size={15} /> Back to editing</Link>
      </div>
      <article className="container-x py-12">
        <div className="mx-auto w-full max-w-3xl">
          <p className="text-sm text-muted">News › <b className="text-green">{story.category}</b></p>
          <span className="mt-5 inline-block bg-mint px-2.5 py-1 text-[0.6875rem] font-bold uppercase tracking-wide text-green">
            {[program?.title, story.county].filter(Boolean).join(" · ") || story.category}
          </span>
          <h1 className="mt-4 text-3xl font-extrabold leading-tight sm:text-[2.625rem]">{story.title || "Untitled story"}</h1>
          <p className="mt-4 text-sm text-muted">{[story.author && `By ${story.author}`, story.published_on && longDate(story.published_on)].filter(Boolean).join(" · ")}</p>
          <Picture
            src={story.cover_image}
            credit={story.image_credit ? { text: story.image_credit, url: story.image_credit_url } : null}
            alt={story.cover_caption ?? ""}
            className="mt-8 aspect-[16/9]"
            sizes="768px"
            priority
          />
          {story.cover_caption && <p className="mt-2 text-sm text-muted">{story.cover_caption}</p>}
          <div className="prose-oaow mt-6">
            {story.content ? <div dangerouslySetInnerHTML={{ __html: story.content }} /> : <p>{story.excerpt}</p>}
          </div>
        </div>
      </article>
    </div>
  )
}
