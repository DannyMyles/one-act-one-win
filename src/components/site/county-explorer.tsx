import Link from "next/link"
import { ArrowRight, Heart, Mail, MapPin, Phone } from "lucide-react"
import { Picture } from "./picture"
import { TONE } from "./program-icon"
import type { County } from "@/lib/types"
import { cn } from "@/lib/format"

/**
 * One full-width row per county: a large photo on one side and what runs there on the other,
 * alternating sides. The map is in the page header, so it isn't repeated here.
 */
export function CountyExplorer({ counties }: { counties: County[] }) {
  return (
    <div className="space-y-10 lg:space-y-14">
      {counties.map((county, i) => {
        const flip = i % 2 === 1
        return (
          <article key={county.slug} id={county.slug} className="grid scroll-mt-28 overflow-hidden bg-white shadow-[0_30px_60px_-40px_rgba(15,47,87,.55)] lg:grid-cols-[1.45fr_1fr]">
            <Picture
              src={county.image}
              credit={county.credit}
              alt={`${county.name} County`}
              tone={county.head_office ? "navy" : "green"}
              variant={i}
              className={cn("aspect-[16/10] lg:aspect-auto lg:min-h-[460px]", flip && "lg:order-2")}
              sizes="(max-width: 1024px) 100vw, 760px"
              priority={i === 0}
            />
            <div className={cn("flex flex-col justify-center border border-line p-10 sm:p-14", flip ? "lg:border-r-0" : "lg:border-l-0")}>
              <div className="flex items-center gap-2 text-sm font-bold uppercase tracking-[0.2em] text-green">
                <MapPin size={16} /> {county.head_office ? "Head office" : "County"}
              </div>
              <h2 className="mt-3 text-4xl font-bold">{county.name}</h2>
              {county.summary && <p className="mt-4 leading-7 text-muted">{county.summary}</p>}

              <p className="mt-6 text-xs font-bold uppercase tracking-wider text-muted">Programs here</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {county.programs.length ? (
                  county.programs.map((p) => (
                    <Link key={p.slug} href={`/our-work/${p.slug}`} className={cn("px-3 py-1.5 text-xs font-bold uppercase tracking-wide hover:opacity-80", TONE[p.colour].bg, TONE[p.colour].text)}>
                      {p.title}
                    </Link>
                  ))
                ) : (
                  <span className="text-sm text-muted">Being confirmed</span>
                )}
              </div>

              {county.lead && (
                <div className="mt-6 space-y-1.5 border-t border-line pt-4 text-sm">
                  <p className="font-bold text-navy">{county.lead.name}</p>
                  {county.lead.phone && <p className="flex items-center gap-2 text-muted"><Phone size={14} /> {county.lead.phone}</p>}
                  {county.lead.email && <p className="flex items-center gap-2 text-muted"><Mail size={14} /> {county.lead.email}</p>}
                </div>
              )}

              <div className="mt-8 flex flex-wrap gap-3">
                <Link href={`/get-involved?county=${encodeURIComponent(county.name)}`} className="btn-green btn-sm">
                  Volunteer in {county.name} <ArrowRight size={14} />
                </Link>
                <Link href={`/donate?county=${encodeURIComponent(county.name)}`} className="btn-outline btn-sm">
                  <Heart size={14} /> Give to {county.name}
                </Link>
              </div>
            </div>
          </article>
        )
      })}
    </div>
  )
}
