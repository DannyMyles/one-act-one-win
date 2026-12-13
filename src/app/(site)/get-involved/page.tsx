import { Suspense } from "react"
import type { Metadata } from "next"
import Link from "next/link"
import { Brain, Briefcase, Clock, Dumbbell, GraduationCap, HandHeart, HeartPulse, MapPin, Megaphone, PhoneCall, UserPlus, Users } from "lucide-react"
import { FeatureCard } from "@/components/site/cards"
import { OfficeMap } from "@/components/site/office-map"
import { PageHero } from "@/components/site/page-hero"
import { PHOTOS } from "@/lib/photos"
import { PageSkeleton } from "@/components/site/skeleton"
import { VolunteerForm } from "@/components/site/volunteer-form"
import { getCounties, getRoles, getSiteInfo } from "@/lib/public-data"
import { cn } from "@/lib/format"

export const metadata: Metadata = { title: "Get involved", description: "Volunteer, intern or share your skills with One Act One Win Foundation." }

export default function GetInvolvedPage({ searchParams }: PageProps<"/get-involved">) {
  return (
    <>
      <PageHero eyebrow="Get involved" title="Give your time. Change a life." tone="cream" art="green" variant={1} photo={PHOTOS.teaHills} actions={<a href="#apply" className="btn-green">Sign up to volunteer</a>}>
        Volunteer, intern or share your skills in counselling, fitness, communications and more.
      </PageHero>
      <Suspense fallback={<PageSkeleton />}>
        <Roles searchParams={searchParams} />
      </Suspense>
    </>
  )
}

async function Roles({ searchParams }: { searchParams: PageProps<"/get-involved">["searchParams"] }) {
  const params = await searchParams
  const county = typeof params.county === "string" ? params.county : undefined
  const [roles, counties, site] = await Promise.all([getRoles(), getCounties(), getSiteInfo()])
  const shown = county ? roles.filter((r) => !r.county || r.county === county) : roles
  return (
    <>
    <section className="container-x grid gap-14 py-16 lg:grid-cols-[1fr_540px]">
      <div className="space-y-16">
        <div>
          <p className="eyebrow">Why volunteer with us</p>
          <h2 className="mt-3 text-3xl font-bold">Small acts, real wins</h2>
          <div className="mt-8 grid gap-5">
            {[
              { icon: HandHeart, title: "Make a difference", text: "Help bring health care and support closer to people who need it." },
              { icon: Users, title: "Join a community", text: "Work alongside neighbours and professionals who care." },
              { icon: GraduationCap, title: "Grow your skills", text: "Gain experience in health, community work and communications." },
            ].map(({ icon: Icon, title, text }, i) => (
              <FeatureCard key={title} icon={Icon} title={title} tone={(["green", "blue", "gold"] as const)[i]} layout="row">{text}</FeatureCard>
            ))}
          </div>
        </div>

        <div>
          <p className="eyebrow">How it works</p>
          <h2 className="mt-3 text-3xl font-bold">Three simple steps</h2>
          <ol className="mt-8 grid gap-6 sm:grid-cols-3">
            {[
              { icon: UserPlus, title: "Sign up", text: "Fill in the short form. It takes about two minutes." },
              { icon: PhoneCall, title: "We get in touch", text: "Your county lead calls or emails you for a short chat." },
              { icon: HandHeart, title: "Start helping", text: "Together, we find the right first activity for you." },
            ].map(({ icon: Icon, title, text }, i) => (
              <li key={title} className="relative">
                <span className="font-display text-5xl font-bold text-lime/50">0{i + 1}</span>
                <span className="mt-2 flex items-center gap-2 font-display text-lg font-bold text-navy"><Icon size={20} className="text-green" /> {title}</span>
                <p className="mt-2 text-sm leading-6 text-muted">{text}</p>
              </li>
            ))}
          </ol>
        </div>

        <div>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow">Open roles</p>
              <h2 className="mt-3 text-3xl font-bold">Where you can help</h2>
            </div>
          </div>
          <div className="mt-6 flex flex-wrap gap-2">
            <Link href="/get-involved" className={cn("btn-sm", county ? "btn-outline" : "btn-navy")}>All counties</Link>
            {counties.map((c) => (
              <Link key={c.slug} href={`/get-involved?county=${encodeURIComponent(c.name)}`} className={cn("btn-sm", county === c.name ? "btn-navy" : "btn-outline")}>
                {c.name}
              </Link>
            ))}
          </div>
        {shown.length ? (
          <ul className="mt-6 space-y-3">
            {shown.map((r) => (
              <li key={r.name} className="card card-hover flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-display text-lg font-bold text-navy">{r.title}</p>
                  <p className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
                    {r.county && <span className="flex items-center gap-1"><MapPin size={14} />{r.county}</span>}
                    {r.commitment && <span className="flex items-center gap-1"><Clock size={14} />{r.commitment}</span>}
                    {r.is_internship ? <span className="flex items-center gap-1"><Briefcase size={14} />Internship</span> : null}
                  </p>
                  {r.description && <p className="mt-2 text-sm leading-6 text-muted">{r.description}</p>}
                </div>
                <a href="#apply" className="btn-green btn-sm shrink-0">Apply</a>
              </li>
            ))}
          </ul>
        ) : (
          <div className="card mt-6 p-8 sm:p-10">
            <p className="font-display text-lg font-bold text-navy">No specific roles are listed{county ? ` in ${county}` : ""} yet.</p>
            <p className="mt-2 text-muted">Sign up anyway: we’ll contact you when something fits your skills and county. Volunteers help in areas like these:</p>
            <ul className="mt-6 grid gap-3 sm:grid-cols-2">
              {[
                { icon: Brain, text: "Counselling and peer support" },
                { icon: Dumbbell, text: "Exercise and fitness sessions" },
                { icon: HeartPulse, text: "Community health talks" },
                { icon: Megaphone, text: "Communications and events" },
              ].map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-center gap-3 bg-canvas p-4 text-sm font-semibold text-navy"><Icon size={20} className="shrink-0 text-green" /> {text}</li>
              ))}
            </ul>
          </div>
        )}
        </div>
      </div>
      <div className="lg:sticky lg:top-28 lg:self-start">
        <VolunteerForm counties={counties.map((c) => c.name)} roles={roles} county={county} />
      </div>
    </section>
    <section className="container-x pb-24">
      <OfficeMap site={site} />
    </section>
    </>
  )
}
