import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { PageHero } from "@/components/site/page-hero"
import { PHOTOS } from "@/lib/photos"
import { Picture } from "@/components/site/picture"
import { ProgramIcon, TONE } from "@/components/site/program-icon"
import { getPrograms } from "@/lib/public-data"
import { cn } from "@/lib/format"

export const metadata: Metadata = { title: "Our work", description: "Our four health programs, each set out in the Foundation's constitution." }

const ART = ["green", "blue", "navy", "gold"] as const

export default async function OurWorkPage() {
  const programs = await getPrograms()
  return (
    <>
      <PageHero eyebrow="Our work" title="Four health programs, one goal" art="green" variant={0} photo={PHOTOS.dispensary}>
        Each program comes from one of the specific objects in the Foundation’s constitution.
      </PageHero>
      <section className="container-x space-y-6 py-16">
        {programs.map((p, i) => (
          <Link key={p.slug} href={`/our-work/${p.slug}`} className="card card-hover group grid overflow-hidden md:grid-cols-[1fr_1.3fr]">
            <Picture src={p.image} credit={p.credit} creditLink={false} alt="" tone={ART[i % 4]} variant={i} className={cn("min-h-56", i % 2 === 1 && "md:order-2")} />
            <div className="flex flex-col justify-center p-10 sm:p-14">
              <div className="flex items-center gap-4">
                <ProgramIcon icon={p.icon} colour={p.colour} />
                <span className={cn("font-display text-4xl font-extrabold", TONE[p.colour].text)}>{String(p.number ?? i + 1).padStart(2, "0")}</span>
              </div>
              <h2 className="mt-5 text-2xl font-extrabold sm:text-3xl">{p.title}</h2>
              {p.clause && <p className="mt-1 text-sm italic text-muted">Constitution clause {p.clause}</p>}
              <p className="mt-4 text-[1rem] leading-7 text-muted">{p.summary}</p>
              <span className={cn("mt-6 inline-flex items-center gap-2 font-display font-bold", TONE[p.colour].text)}>
                Explore the program <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
              </span>
            </div>
          </Link>
        ))}
      </section>
    </>
  )
}
