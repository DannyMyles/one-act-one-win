import { Suspense } from "react"
import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { CheckCircle2, Phone } from "lucide-react"
import { StoryCard } from "@/components/site/cards"
import { Picture } from "@/components/site/picture"
import { ProgramIcon, TONE } from "@/components/site/program-icon"
import { PageSkeleton } from "@/components/site/skeleton"
import { getProgram } from "@/lib/public-data"
import { cn } from "@/lib/format"

export async function generateMetadata({ params }: PageProps<"/our-work/[slug]">): Promise<Metadata> {
  const program = await getProgram((await params).slug)
  return program ? { title: program.title, description: program.summary } : { title: "Program" }
}

export default function ProgramPage({ params }: PageProps<"/our-work/[slug]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Program params={params} />
    </Suspense>
  )
}

const HERO = { green: "bg-mint", blue: "bg-sky", gold: "bg-cream", navy: "bg-[#e7ecf4]" }

async function Program({ params }: { params: PageProps<"/our-work/[slug]">["params"] }) {
  const program = await getProgram((await params).slug)
  if (!program) notFound()
  const tone = TONE[program.colour]
  const mentalHealth = program.icon === "mind"
  return (
    <>
      <section className={cn("grid lg:grid-cols-2", HERO[program.colour])}>
        <div className="container-x py-16 lg:max-w-none lg:py-20 lg:pl-[max(2rem,calc((100vw-80rem)/2+2rem))] lg:pr-12">
          <p className="text-sm text-muted">
            <Link href="/our-work" className="hover:underline">Our work</Link> › <b className={tone.text}>Program {String(program.number).padStart(2, "0")}</b>
          </p>
          <div className="mt-6"><ProgramIcon icon={program.icon} colour={program.colour} size={56} /></div>
          <h1 className="mt-5 text-4xl font-bold leading-tight sm:text-5xl">{program.title}</h1>
          <p className="mt-5 max-w-xl text-lg leading-8 text-muted">{program.summary}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href={`/donate?program=${program.slug}`} className="btn-gold">Support this program</Link>
            <Link href="/get-involved" className="btn-outline">Volunteer</Link>
          </div>
        </div>
        <Picture src={program.image} credit={program.credit} alt="" tone={program.colour === "blue" ? "navy" : "green"} className="min-h-72" priority />
      </section>

      <section className="container-x grid gap-12 py-16 lg:grid-cols-[1.5fr_1fr]">
        <div>
          {program.overview && <div className="prose-oaow" dangerouslySetInnerHTML={{ __html: program.overview }} />}
          <p className="eyebrow mt-4">What we do</p>
          <h2 className="mt-2 text-3xl font-bold">Activities</h2>
          {program.activities.length ? (
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {program.activities.map((a) => (
                <div key={a.title} className="card card-hover flex gap-5 p-8">
                  <CheckCircle2 className={cn("mt-0.5 shrink-0", tone.text)} />
                  <div>
                    <p className="font-display font-bold text-navy">{a.title}</p>
                    {a.description && <p className="mt-1 text-sm leading-6 text-muted">{a.description}</p>}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-4 text-muted">Details of this program’s activities are coming soon.</p>
          )}
          {mentalHealth && (
            <div className="mt-8 flex gap-4 bg-cream p-5">
              <Phone className="mt-0.5 shrink-0 text-gold-dark" />
              <p className="text-[0.9375rem] leading-6">
                <b>Need help now?</b> If you or someone you know is in danger, call <b>999</b> or <b>112</b>. Our{" "}
                <Link href="/contact" className="font-semibold underline">team</Link> can also point you to local support and counselling.
              </p>
            </div>
          )}
        </div>
        <aside className="card h-max p-10 lg:sticky lg:top-28">
          <h3 className="font-bold">Where it runs</h3>
          <div className="mt-3 flex flex-wrap gap-2">
            {program.counties.length ? (
              program.counties.map((c) => <span key={c} className={cn("px-2.5 py-1 text-xs font-bold uppercase tracking-wide", tone.bg, tone.text)}>{c}</span>)
            ) : (
              <span className="text-sm text-muted">Being confirmed</span>
            )}
          </div>
          <h3 className="mt-7 font-bold">Results</h3>
          <p className="mt-2 text-sm leading-6 text-muted">Published once measured and verified.</p>
          <h3 className="mt-7 font-bold">Ways to help</h3>
          {program.ways_to_help && <p className="mt-2 text-sm leading-6 text-muted">{program.ways_to_help}</p>}
          <div className="mt-4 grid gap-2">
            <Link href={`/donate?program=${program.slug}`} className="btn-gold btn-sm">Give to this program</Link>
            <Link href="/get-involved" className="btn-outline btn-sm">Volunteer</Link>
          </div>
        </aside>
      </section>

      {program.stories.length > 0 && (
        <section className="bg-canvas py-16">
          <div className="container-x">
            <h2 className="text-3xl font-bold">Stories from this program</h2>
            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {program.stories.map((s, i) => <StoryCard key={s.slug} story={s} index={i} />)}
            </div>
          </div>
        </section>
      )}
    </>
  )
}
