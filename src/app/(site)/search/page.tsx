import { Suspense } from "react"
import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight, Search } from "lucide-react"
import { publicFresh } from "@/lib/frappe"
import { longDate } from "@/lib/format"
import { pickParams } from "@/lib/search"

export const metadata: Metadata = { title: "Search", robots: { index: false } }

interface Result { type: string; title: string; url: string; snippet: string | null; date?: string | null }

export default function SearchPage({ searchParams }: PageProps<"/search">) {
  return (
    <section className="bg-canvas">
      <div className="container-x max-w-3xl py-16 sm:py-20">
        <h1 className="text-4xl font-bold sm:text-5xl">Search</h1>
        <Suspense fallback={<SearchForm q="" />}>
          <Results searchParams={searchParams} />
        </Suspense>
      </div>
    </section>
  )
}

function SearchForm({ q }: { q: string }) {
  return (
    <form action="/search" role="search" className="mt-8 flex gap-2">
      <label className="relative flex-1">
        <span className="sr-only">Search stories, programs and counties</span>
        <Search size={20} aria-hidden className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#8a94a3]" />
        <input name="q" defaultValue={q} placeholder="e.g. mental health, Kisii, clean water" className="field py-4 pl-12 text-lg" autoFocus={!q} />
      </label>
      <button className="btn-green">Search</button>
    </form>
  )
}

async function Results({ searchParams }: { searchParams: PageProps<"/search">["searchParams"] }) {
  const { q = "" } = pickParams(await searchParams, ["q"])
  const data = q.trim() ? await publicFresh<{ results: Result[] }>("search", { q }).catch(() => ({ results: [] as Result[] })) : null
  return (
    <>
      <SearchForm q={q} />
      {data && (
        <div className="mt-10">
          <p className="text-sm text-muted" role="status">
            {data.results.length ? `${data.results.length} ${data.results.length === 1 ? "result" : "results"} for “${q}”` : `Nothing found for “${q}”. Try fewer or different words.`}
          </p>
          <ul className="mt-5 space-y-4">
            {data.results.map((r) => (
              <li key={r.url}>
                <Link href={r.url} className="card card-hover group block p-6">
                  <span className="text-xs font-bold uppercase tracking-wide text-green">{r.type}{r.date ? ` · ${longDate(r.date)}` : ""}</span>
                  <span className="mt-1.5 flex items-center justify-between gap-4">
                    <span className="font-display text-xl font-bold text-navy group-hover:text-green">{r.title}</span>
                    <ArrowRight size={18} className="shrink-0 text-green transition-transform group-hover:translate-x-1" />
                  </span>
                  {r.snippet && <span className="mt-2 line-clamp-2 block leading-7 text-muted">{r.snippet}</span>}
                </Link>
              </li>
            ))}
          </ul>
          {!data.results.length && (
            <p className="mt-6 text-sm">Or browse <Link href="/news" className="font-semibold text-green underline">all stories</Link> and <Link href="/our-work" className="font-semibold text-green underline">our four programs</Link>.</p>
          )}
        </div>
      )}
    </>
  )
}
