import { Suspense } from "react"
import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { Picture } from "@/components/site/picture"
import { PageSkeleton } from "@/components/site/skeleton"
import { ShareLinks } from "@/components/site/share"
import { getStory } from "@/lib/public-data"
import { longDate } from "@/lib/format"

export async function generateMetadata({ params }: PageProps<"/news/[slug]">): Promise<Metadata> {
  const story = await getStory((await params).slug)
  return story ? { title: story.title, description: story.excerpt } : { title: "Story" }
}

export default function StoryPage({ params }: PageProps<"/news/[slug]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Story params={params} />
    </Suspense>
  )
}

async function Story({ params }: { params: PageProps<"/news/[slug]">["params"] }) {
  const { slug } = await params
  const story = await getStory(slug)
  if (!story) notFound()
  const give = story.program ? `/donate?program=${story.program.slug}` : story.county ? `/donate?county=${encodeURIComponent(story.county)}` : "/donate"
  return (
    <article className="container-x grid gap-12 py-12 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="mx-auto w-full max-w-3xl">
        <p className="text-sm text-muted"><Link href="/news" className="hover:underline">News</Link> › <b className="text-green">{story.category}</b></p>
        <span className="mt-5 inline-block bg-mint px-2.5 py-1 text-[0.6875rem] font-bold uppercase tracking-wide text-green">
          {[story.program?.title, story.county].filter(Boolean).join(" · ") || story.category}
        </span>
        <h1 className="mt-4 text-3xl font-extrabold leading-tight sm:text-[2.625rem]">{story.title}</h1>
        <p className="mt-4 text-sm text-muted">{[story.author && `By ${story.author}`, story.published_on && longDate(story.published_on)].filter(Boolean).join(" · ")}</p>
        <Picture src={story.cover_image} credit={story.credit} alt={story.cover_caption ?? ""} className="mt-8 aspect-[16/9]" sizes="(max-width: 1024px) 100vw, 768px" priority />
        {story.cover_caption && <p className="mt-2 text-sm text-muted">{story.cover_caption}</p>}
        <div className="prose-oaow mt-6">
          {story.content ? <div dangerouslySetInnerHTML={{ __html: story.content }} /> : <p>{story.excerpt}</p>}
        </div>
      </div>
      <aside className="space-y-5 lg:sticky lg:top-28 lg:self-start">
        <div className="bg-navy p-6 text-white">
          <p className="eyebrow text-lime">Inspired?</p>
          <p className="mt-2 font-display text-xl font-bold">{story.program ? `Support ${story.program.title}` : "Support work like this"}</p>
          <Link href={give} className="btn-gold mt-5 w-full">Give now</Link>
          <Link href="/get-involved" className="btn-ghost-white btn-sm mt-2 w-full">Volunteer</Link>
        </div>
        <ShareLinks title={story.title} path={`/news/${story.slug}`} />
        {story.related.length > 0 && (
          <div className="card p-8">
            <p className="font-display font-bold text-navy">More stories</p>
            <ul className="mt-3 space-y-3 text-sm">
              {story.related.map((r) => <li key={r.slug}><Link href={`/news/${r.slug}`} className="font-semibold text-ink hover:text-green">{r.title} →</Link></li>)}
            </ul>
          </div>
        )}
      </aside>
    </article>
  )
}
