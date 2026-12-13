import type { Metadata } from "next"
import Link from "next/link"
import { PageHero } from "@/components/site/page-hero"
import { KenyaMap } from "@/components/site/kenya-map"
import { LakeInset } from "@/components/site/kenya-inset"
import { ZoomPan } from "@/components/site/zoom-pan"
import { CountyExplorer } from "@/components/site/county-explorer"
import { getCounties } from "@/lib/public-data"

export const metadata: Metadata = { title: "Where we work", description: "Our head office in Nairobi and programs in Homa Bay, Kisii, Migori and Mombasa." }

export default async function WhereWeWorkPage() {
  const counties = await getCounties()
  return (
    <>
      <PageHero eyebrow="Where we work" title="Five counties, from the lake to the coast" tone="sky" aside={<div className="relative ml-auto w-full max-w-[460px]"><ZoomPan label="Map of Kenya showing the five counties where the Foundation works" overlay={<LakeInset className="absolute -left-12 top-2 w-44" />}><KenyaMap /></ZoomPan></div>}>
        Our head office is in Nairobi. Our programs run in Homa Bay, Kisii, Migori and Mombasa.
      </PageHero>
      <section className="container-x py-12 sm:py-16">
        <nav aria-label="Counties" className="mb-10 flex flex-wrap items-center gap-2">
          <span className="mr-2 text-sm font-semibold text-muted">Jump to:</span>
          {counties.map((c) => (
            <a key={c.slug} href={`#${c.slug}`} className={c.head_office ? "btn-navy btn-sm" : "btn-outline btn-sm"}>{c.name}</a>
          ))}
        </nav>
        <CountyExplorer counties={counties} />
        <p className="mt-8 text-xs text-muted">County contacts are shown only with their consent.</p>
      </section>
      <section className="container-x pb-24">
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="bg-mint p-8 sm:p-10">
            <p className="eyebrow">Not in your county yet?</p>
            <h2 className="mt-3 text-3xl font-bold">Let’s talk about your community</h2>
            <p className="mt-3 leading-7 text-muted">If you lead a community group, a health facility or an organisation and would like to work with us, we’d love to hear from you.</p>
            <Link href="/contact" className="btn-green mt-6">Get in touch</Link>
          </div>
          <div className="bg-cream p-8 sm:p-10">
            <p className="eyebrow text-gold-dark">Support a county</p>
            <h2 className="mt-3 text-3xl font-bold">Give or volunteer where it matters to you</h2>
            <p className="mt-3 leading-7 text-muted">Every gift can be directed to a county, and every volunteer is matched with their county lead.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/donate" className="btn-gold">Give to a county</Link>
              <Link href="/get-involved" className="btn-outline">Volunteer</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
