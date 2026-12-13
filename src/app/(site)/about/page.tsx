import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { Download, FileText, ShieldCheck, Users } from "lucide-react"
import { FeatureCard, SectionHeading } from "@/components/site/cards"
import { PageHero } from "@/components/site/page-hero"
import { getCounties, getDocuments, getSiteInfo, getTeam } from "@/lib/public-data"
import { longDate, media } from "@/lib/format"
import type { Person } from "@/lib/types"

export const metadata: Metadata = { title: "About us", description: "Who we are, our mission, our board and how we are governed." }

export default async function AboutPage() {
  const [site, team, documents, counties] = await Promise.all([getSiteInfo(), getTeam(), getDocuments(), getCounties()])
  const kisii = counties.find((c) => c.name === "Kisii")
  return (
    <>
      <PageHero eyebrow="About us" title="Every act counts. One act. One win." tone="navy" art="gold" variant={1} photo={kisii ? { src: kisii.image, alt: "Farmland near Kisii, western Kenya", credit: kisii.credit } : null}>
        A registered Kenyan NGO working to bring health care closer to vulnerable communities, one act at a time.
      </PageHero>

      <section className="container-x grid gap-12 py-20 lg:grid-cols-[1.2fr_1fr]">
        <div>
          <SectionHeading eyebrow="Our story" title="Why One Act One Win" />
          <div className="prose-oaow mt-2">
            <p>
              One Act One Win Foundation was registered in Kenya in {site.registration_date ? longDate(site.registration_date) : "March 2026"}, with its
              head office in Nairobi and programs in Homa Bay, Kisii, Migori and Mombasa.
            </p>
            <p>
              Our name says how we work: every small act of care is a win, for one person, one family and one community. Small acts add up to big change.
            </p>
          </div>
        </div>
        <blockquote className="self-start border-l-[6px] border-lime bg-mint p-8">
          <p className="eyebrow">Our main objective</p>
          <p className="mt-4 font-display text-xl font-semibold italic leading-8 text-navy">
            “To improve the overall health and quality of life for vulnerable populations, particularly by filling gaps in healthcare systems and strengthening communities.”
          </p>
          <footer className="mt-4 text-sm text-muted">Constitution, clause 5.1</footer>
        </blockquote>
      </section>

      <section className="bg-canvas py-20">
        <div className="container-x">
          <SectionHeading eyebrow="Board of directors" title="The people guiding the Foundation" />
          {team.board.length ? (
            <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {team.board.map((p) => <PersonCard key={p.full_name} person={p} />)}
            </div>
          ) : (
            <p className="mt-6 text-muted">Board profiles will appear here shortly.</p>
          )}
          {team.staff.length > 0 && (
            <>
              <h3 className="mt-16 text-2xl font-extrabold">Our team</h3>
              <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
                {team.staff.map((p) => <PersonCard key={p.full_name} person={p} />)}
              </div>
            </>
          )}
        </div>
      </section>

      <section id="governance" className="container-x scroll-mt-24 py-24">
        <SectionHeading eyebrow="Governance & transparency" title="Accountable from day one">
          Funders and partners can check our registration, how we are run and how we use every shilling.
        </SectionHeading>
        <div className="mt-12 grid gap-8 md:grid-cols-3">
          <FeatureCard icon={ShieldCheck} tone="green" title="Registered NGO">
            NGO Co-ordination Board, Certificate No. {site.registration_number}
            {site.registration_date ? `, dated ${longDate(site.registration_date)}` : ""}.
          </FeatureCard>
          <FeatureCard icon={Users} tone="blue" title="Not for profit">
            Our constitution (clause 10) bars any income or property going to members. Board members serve unpaid, apart from expenses.
          </FeatureCard>
          <FeatureCard icon={FileText} tone="gold" title="Audited accounts">
            Our financial year runs January to December. An independent auditor is appointed at each Annual General Meeting.
          </FeatureCard>
        </div>
        <div className="mt-14 bg-canvas p-10 sm:p-12">
          <h3 className="text-2xl font-bold">Reports and policies</h3>
          {documents.length ? (
            <ul className="mt-5 divide-y divide-line border-y border-line">
              {documents.map((d) => (
                <li key={d.file} className="flex items-center justify-between gap-4 py-4">
                  <span>
                    <span className="block font-semibold text-navy">{d.title}</span>
                    <span className="text-sm text-muted">{[d.category, d.year].filter(Boolean).join(" · ")}</span>
                  </span>
                  <a href={media(d.file) ?? "#"} className="btn-outline btn-sm" download>
                    <Download size={14} /> Download
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-muted">Annual reports and audited accounts will be published here as they become available.</p>
          )}
        </div>
        <p className="mt-10 text-sm text-muted">
          Questions about our governance? <Link href="/contact" className="font-semibold text-green underline">Contact us</Link>.
        </p>
      </section>
    </>
  )
}

function PersonCard({ person }: { person: Person }) {
  const initials = person.full_name.split(" ").filter(Boolean).slice(0, 2).map((w) => w[0]).join("")
  const photo = media(person.photo)
  return (
    <div className="card p-12 text-center">
      <div className="mx-auto flex h-32 w-32 items-center justify-center overflow-hidden rounded-full border-4 border-white bg-[linear-gradient(135deg,#eaf5e6,#e8f2f9)] font-display text-2xl font-extrabold text-navy shadow-[0_0_0_2px_#7cc242]">
        {photo ? <Image src={photo} alt={person.full_name} width={96} height={96} className="h-full w-full object-cover" unoptimized /> : initials}
      </div>
      <p className="mt-6 font-display text-xl font-bold text-navy">{person.full_name}</p>
      <p className="mt-2 inline-block bg-mint px-2.5 py-1 text-[0.6875rem] font-bold uppercase tracking-wide text-green">{person.position}</p>
      {person.bio && <p className="mt-4 leading-7 text-muted">{person.bio}</p>}
    </div>
  )
}

