import { Suspense } from "react"
import type { Metadata } from "next"
import Link from "next/link"
import { StoryCard } from "@/components/site/cards"
import { PageHero } from "@/components/site/page-hero"
import { PHOTOS } from "@/lib/photos"
import { Picture } from "@/components/site/picture"
import { PageSkeleton } from "@/components/site/skeleton"
import { getCounties, getStories } from "@/lib/public-data"
import { cn, longDate } from "@/lib/format"

export const metadata: Metadata = { title: "News & stories", description: "Stories, updates and health education from the five counties." }

const CATEGORIES = ["Story", "Update", "Health education", "Impact report", "Announcement"]

export default function NewsPage({ searchParams }: PageProps<"/news">) {
  return (
    <>
      <PageHero eyebrow="News & stories" title="Stories from the five counties" tone="sky" art="navy" variant={2} photo={PHOTOS.aberdare}>Real stories, shared with the consent of the people in them, plus updates and health education.</PageHero>
      <Suspense fallback={<PageSkeleton />}>
        <Stories searchParams={searchParams} />
      </Suspense>
    </>
  )
}

async function Stories({ searchParams }: { searchParams: PageProps<"/news">["searchParams"] }) {
  const p = await searchParams
  const pick = (k: string) => (typeof p[k] === "string" ? (p[k] as string) : undefined)
  const category = pick("category")
  const county = pick("county")
  const page = Math.max(Number(pick("page") ?? 1) || 1, 1)
  const [data, counties] = await Promise.all([getStories({ category, county, start: (page - 1) * 9 }), getCounties()])
  const [featured, ...rest] = data.rows
  const link = (q: Record<string, string | undefined>) => {
    const s = new URLSearchParams(Object.entries({ category, county, ...q }).filter(([, v]) => v) as [string, string][])
    return `/news${s.size ? `?${s}` : ""}`
  }
  const pages = Math.ceil(data.total / 9)

  return (
    <section className="container-x py-12">
      <div className="flex flex-wrap gap-2">
        <Link href={link({ category: undefined, page: undefined })} className={cn("btn-sm", !category ? "btn-navy" : "btn-outline")}>All</Link>
        {CATEGORIES.map((c) => (
          <Link key={c} href={link({ category: c, page: undefined })} className={cn("btn-sm", category === c ? "btn-navy" : "btn-outline")}>{c}</Link>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap gap-2 text-sm">
        <span className="py-1.5 text-muted">County:</span>
        {counties.map((c) => (
          <Link key={c.slug} href={link({ county: county === c.name ? undefined : c.name, page: undefined })} className={cn("px-3 py-1.5 font-semibold", county === c.name ? "bg-green text-white" : "bg-canvas text-ink hover:bg-mint")}>
            {c.name}
          </Link>
        ))}
      </div>

      {!featured ? (
        <div className="mt-10 bg-canvas p-10 text-center">
          <p className="font-display text-xl font-bold text-navy">No stories here yet.</p>
          <p className="mt-2 text-muted">Check back soon, or <Link href="/news" className="font-semibold text-green underline">see all stories</Link>.</p>
        </div>
      ) : (
        <>
          {page === 1 ? (
            <Link href={`/news/${featured.slug}`} className="card card-hover group mt-10 grid overflow-hidden lg:grid-cols-[1.2fr_1fr]">
              <Picture src={featured.cover_image} credit={featured.credit} creditLink={false} alt="" tone="navy" className="min-h-72" sizes="(max-width: 1024px) 100vw, 60vw" />
              <div className="flex flex-col justify-center p-10 sm:p-14">
                <span className="self-start bg-mint px-2.5 py-1 text-[0.6875rem] font-bold uppercase tracking-wide text-green">
                  {[featured.featured ? "Featured" : featured.category, featured.program?.title, featured.county].filter(Boolean).join(" · ")}
                </span>
                <h2 className="mt-4 text-2xl font-extrabold leading-tight group-hover:text-green sm:text-3xl">{featured.title}</h2>
                <p className="mt-3 leading-7 text-muted">{featured.excerpt}</p>
                {featured.published_on && <p className="mt-4 text-sm text-[#8a94a3]">{longDate(featured.published_on)}</p>}
                <span className="mt-5 font-display text-sm font-bold text-green">Read the story →</span>
              </div>
            </Link>
          ) : null}
          <div className="mt-10 grid gap-8 md:grid-cols-2 xl:grid-cols-3">
            {(page === 1 ? rest : data.rows).map((s, i) => <StoryCard key={s.slug} story={s} index={i} />)}
          </div>
          {pages > 1 && (
            <nav className="mt-10 flex justify-center gap-2" aria-label="Pages">
              {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
                <Link key={n} href={link({ page: String(n) })} className={cn("btn-sm", n === page ? "btn-navy" : "btn-outline")} aria-current={n === page ? "page" : undefined}>
                  {n}
                </Link>
              ))}
            </nav>
          )}
        </>
      )}
    </section>
  )
}
