import Link from "next/link"
import { ArrowRight, HandHeart, Heart, Megaphone, ShieldCheck, Smartphone } from "lucide-react"
import { BrandArt, type ArtTone } from "@/components/site/brand-art"
import { LakeInset } from "@/components/site/kenya-inset"
import { KenyaSilhouette } from "@/components/site/kenya-silhouette"
import { MetricBubbles } from "@/components/site/metric-bubbles"
import { Carousel } from "@/components/site/carousel"
import { RotatingWords } from "@/components/site/rotating-words"
import { Reveal } from "@/components/site/reveal"
import { ProgramCard, SectionHeading, StoryCard } from "@/components/site/cards"
import { Dot } from "@/components/site/dots"
import { KenyaMap } from "@/components/site/kenya-map"
import { ZoomPan } from "@/components/site/zoom-pan"
import { Picture } from "@/components/site/picture"
import { getHome } from "@/lib/public-data"

export default async function HomePage() {
  const { site, programs, counties, stories } = await getHome()
  const amounts = site.giving.amounts.length ? site.giving.amounts : [500, 1000, 2500, 5000]
  const registered = site.registration_date ? new Date(site.registration_date).getFullYear() : 2026
  const facts = [
    { top: "Counties", value: String(counties.length || 5), bottom: "Served" },
    { top: "Health", value: String(programs.length || 4), bottom: "Programs" },
    { top: "Registered", value: String(registered), bottom: "NGO in Kenya" },
  ]
  // Verified figures come first. The fourth badge is always an invitation, never an invented number.
  const verified = site.impact.map((m) => ({ top: m.label.split(" ")[0], value: m.value, bottom: m.label.split(" ").slice(1).join(" ") || " " }))
  const metrics = [...verified, ...facts].slice(0, 3).concat({ top: "You", value: "+1", bottom: "Can help" })

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-[linear-gradient(115deg,#fff_0%,#fff_45%,#eaf5e6_100%)]">
        <Dot colour="rose" size={22} className="left-[2%] top-6" />
        <Dot colour="blue" size={30} className="left-[47%] bottom-28 [animation-delay:1.2s]" />
        <Dot colour="gold" size={16} className="left-[38%] bottom-16 [animation-delay:2s]" />
        <Dot colour="lime" size={38} className="right-[5%] top-20 [animation-delay:.6s]" />
        <Dot colour="gold" size={26} className="right-[8%] bottom-24 [animation-delay:1.6s]" />
        <div className="container-x relative grid items-center gap-10 py-14 lg:grid-cols-[1fr_1.2fr] lg:py-20">
      <div className="animate-rise">
        <p className="eyebrow">People · Opportunities · Brighter Tomorrows</p>
        <h1 className="mt-5 text-[2.5rem] font-extrabold leading-[1.08] sm:text-5xl lg:text-[3.5rem]">
          Healthier lives for <span className="text-green">vulnerable communities</span> across Kenya.
        </h1>
        <p className="mt-6 max-w-xl text-lg leading-8 text-muted">
          We fill gaps in healthcare and help communities take charge of their own wellbeing in Nairobi, Homa Bay, Kisii, Migori and Mombasa.
        </p>
        <p className="mt-6 flex flex-wrap items-baseline gap-x-2 font-display text-lg font-semibold text-navy">
          <span className="text-muted">Our programs:</span>
          <RotatingWords className="text-green" words={programs.map((p) => p.title)} />
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/donate" className="btn-gold"><Smartphone size={16} /> Donate via M-Pesa</Link>
          <Link href="/get-involved" className="btn-outline">Volunteer with us</Link>
        </div>
        <p className="mt-7 flex items-center gap-2 text-sm text-muted">
          <ShieldCheck size={18} className="text-green" /> Registered NGO in Kenya · Cert. No. {site.registration_number}
        </p>
      </div>
      <div className="relative mx-auto w-full max-w-[680px] animate-rise [animation-delay:.15s]">
        <ZoomPan label="Map of Kenya showing the five counties where the Foundation works" overlay={<LakeInset className="absolute -left-4 top-0 w-36 sm:-left-12 sm:w-44" />}>
          <KenyaMap className="drop-shadow-[0_30px_40px_rgba(15,47,87,.18)]" />
        </ZoomPan>
        <div className="card absolute right-0 top-6 hidden items-center gap-3 p-3.5 shadow-[0_18px_40px_-16px_rgba(15,47,87,.35)] sm:flex">
          <span className="flex h-10 w-10 items-center justify-center bg-mint text-green"><Heart size={20} /></span>
          <span>
            <span className="block font-display text-sm font-extrabold text-navy">{site.tagline}</span>
            <span className="block text-xs text-muted">One act. One win.</span>
          </span>
        </div>
      </div>
    </div>
      </section>

      {/* Mission */}
      <section className="relative overflow-hidden py-20 text-center sm:py-24">
        <Dot colour="rose" size={18} className="left-[12%] top-16" />
        <Dot colour="lime" size={26} className="right-[14%] top-24 [animation-delay:1s]" />
        <Reveal className="container-x">
          <h2 className="text-5xl tracking-wide sm:text-6xl"><span className="title-gradient">Our mission</span></h2>
          <p className="mx-auto mt-7 max-w-4xl text-xl font-bold leading-relaxed text-[#1a5f8f] sm:text-2xl">
            To improve the overall health and quality of life for vulnerable populations, particularly by filling gaps in healthcare systems and strengthening communities.
          </p>
          <p className="mt-4 text-sm text-muted">From the Foundation’s Constitution, clause 5.1</p>
        </Reveal>
      </section>

      {/* Programs */}
      <section className="bg-canvas py-24">
        <div className="container-x">
          <div className="grid items-end gap-8 lg:grid-cols-[1.4fr_1fr]">
            <Reveal><SectionHeading eyebrow="Our work" title="Four programs, one goal: healthier communities">
              Each program comes from one of the specific objects in the Foundation’s constitution.
            </SectionHeading></Reveal>
            <div className="lg:text-right"><Link href="/our-work" className="btn-outline">All programs <ArrowRight size={15} /></Link></div>
          </div>
          <div className="mt-12 grid gap-8 lg:grid-cols-2">
            {programs.map((p, i) => <Reveal key={p.slug} delay={i * 110} className="h-full"><ProgramCard program={p} /></Reveal>)}
          </div>
        </div>
      </section>

      {/* Key facts: verified impact figures first, then facts from the registration */}
      <section className="relative overflow-hidden py-16 sm:py-20">
        <div className="container-x grid items-center gap-6 lg:grid-cols-[260px_1fr]">
          <div>
            <h2 className="text-5xl leading-none sm:text-6xl"><span className="title-gradient">Key<br />facts</span></h2>
            <p className="mt-4 max-w-xs text-[0.9375rem] leading-7 text-muted">Small acts fit together. Here’s where the Foundation stands today.</p>
          </div>
          <Reveal effect="zoom"><MetricBubbles metrics={metrics} /></Reveal>
        </div>
      </section>

      {/* How you can help */}
      <section className="relative overflow-hidden bg-canvas py-20 sm:py-24">
        <KenyaSilhouette className="pointer-events-none absolute -right-24 top-10 hidden w-[520px] opacity-60 lg:block" />
        <Dot colour="lime" size={28} className="right-[10%] top-12" />
        <Dot colour="rose" size={18} className="left-[8%] bottom-16 [animation-delay:1s]" />
        <div className="container-x">
          <Reveal><SectionHeading eyebrow="Get involved" title="How you can make a difference" align="center" gradient>
            Give, volunteer or spread the word. Every small act counts.
          </SectionHeading></Reveal>
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            <Reveal delay={0} className="h-full"><ActionTile tone="gold" variant={0} icon={<Heart size={22} />} title="Start donating" href="/donate" cta="Donate now">
              Give in seconds with M-Pesa, or by card or PayPal from abroad. Choose a county or program if you like.
            </ActionTile></Reveal>
            <Reveal delay={120} className="h-full"><ActionTile tone="green" variant={1} icon={<HandHeart size={22} />} title="Become a volunteer" href="/get-involved" cta="Join us">
              Help run health talks, exercise sessions and support groups in your county, or share a professional skill.
            </ActionTile></Reveal>
            <Reveal delay={240} className="h-full"><ActionTile tone="blue" variant={2} icon={<Megaphone size={22} />} title="Share with friends" href="/news" cta="Read our stories">
              Share our stories with family and friends. Awareness is one of the simplest acts with the biggest wins.
            </ActionTile></Reveal>
          </div>
        </div>
      </section>

      {/* Where we work */}
      <section className="bg-canvas py-24">
        <div className="container-x">
          <div className="grid items-end gap-8 lg:grid-cols-[1.3fr_1fr]">
            <SectionHeading eyebrow="Where we work" title="Five counties, from the lake to the coast">
              Headquartered in Nairobi, with programs in Homa Bay, Kisii, Migori and Mombasa.
            </SectionHeading>
            <div className="flex flex-wrap items-center gap-3 lg:justify-end">
              <Link href="/where-we-work" className="btn-green">Explore all five counties <ArrowRight size={15} /></Link>
            </div>
          </div>
          <Reveal effect="zoom" className="mt-12 grid auto-rows-[200px] grid-cols-2 gap-4 md:auto-rows-[240px] md:grid-cols-4">
            {counties.slice(0, 5).map((c, i) => (
              <div key={c.slug} className={`group relative overflow-hidden ${i === 0 ? "col-span-2 row-span-2" : ""}`}>
                <Picture src={c.image} credit={c.credit} alt={`${c.name} County`} tone={i % 2 ? "green" : "navy"} variant={i} className="h-full w-full transition-transform duration-700 group-hover:scale-105" sizes={i === 0 ? "(max-width: 768px) 100vw, 640px" : "(max-width: 768px) 50vw, 320px"} />
                <span aria-hidden className="pointer-events-none absolute inset-0 bg-[linear-gradient(0deg,transparent_45%,rgba(15,47,87,.82))]" />
                <Link href={`/where-we-work#${c.slug}`} className="absolute inset-0 flex flex-col items-start p-5 text-white">
                  <span className={`font-display font-bold ${i === 0 ? "text-3xl" : "text-xl"}`}>{c.name}</span>
                  <span className="mt-1 text-xs font-bold uppercase tracking-[0.2em] text-lime">{c.head_office ? "Head office" : "County"}</span>
                </Link>
              </div>
            ))}
          </Reveal>
        </div>
      </section>

      {/* Donate band */}
      <section className="container-x py-20">
        <div className="relative grid gap-10 overflow-hidden bg-[linear-gradient(110deg,#0f2f57_0%,#163f73_60%,#2e8b34_130%)] p-8 text-white sm:p-12 lg:grid-cols-[1.2fr_1fr] lg:items-center">
          <Dot colour="gold" size={90} className="-right-6 -top-8 opacity-30" />
          <div>
            <p className="eyebrow text-lime">Give today</p>
            <h2 className="mt-3 text-3xl font-bold leading-tight text-white sm:text-4xl">Your gift brings health care closer to home.</h2>
            <p className="mt-3 text-white/75">Give in seconds with M-Pesa. Donors abroad can give by card or PayPal.</p>
          </div>
          <div>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {amounts.slice(0, 4).map((a, i) => (
                <Link key={a} href={`/donate?amount=${a}`} className={i === 1 ? "btn bg-white text-navy" : "btn bg-white/10 text-white hover:bg-white/20"}>
                  {a.toLocaleString("en-KE")}
                </Link>
              ))}
            </div>
            <Link href={`/donate?amount=${amounts[1] ?? amounts[0]}`} className="btn-gold mt-3 w-full">Donate KES {(amounts[1] ?? amounts[0]).toLocaleString("en-KE")} via M-Pesa</Link>
          </div>
        </div>
      </section>

      {/* Stories */}
      {stories.length > 0 && (
        <section className="pb-24">
          <div className="container-x">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <Reveal><SectionHeading eyebrow="News & stories" title="Latest from the field" /></Reveal>
              <Link href="/news" className="btn-outline">All stories <ArrowRight size={15} /></Link>
            </div>
            <Reveal className="mt-8">
              <Carousel label="Latest stories">
                {stories.map((st, i) => <StoryCard key={st.slug} story={st} index={i} />)}
              </Carousel>
            </Reveal>
          </div>
        </section>
      )}

      {/* Values */}
      <section className="bg-canvas">
        <div className="container-x grid gap-10 py-16 md:grid-cols-3">
          <Reveal delay={0} className="h-full"><Value title="People" colour="bg-green">Communities lead. We listen first, then work alongside local people to meet the health needs they name.</Value></Reveal>
          <Reveal delay={120} className="h-full"><Value title="Opportunities" colour="bg-blue">Skills, support networks and volunteering that give people the tools to care for themselves and others.</Value></Reveal>
          <Reveal delay={240} className="h-full"><Value title="Brighter Tomorrows" colour="bg-gold">Prevention today means healthier families, stronger communities and fewer gaps in care tomorrow.</Value></Reveal>
        </div>
      </section>

    </>
  )
}

const PANEL: Record<ArtTone, string> = { gold: "bg-gold text-navy", green: "bg-green text-white", blue: "bg-blue text-white", navy: "bg-navy text-white" }

function ActionTile({ tone, variant, icon, title, href, cta, children }: { tone: ArtTone; variant: number; icon: React.ReactNode; title: string; href: string; cta: string; children: React.ReactNode }) {
  const light = tone !== "gold"
  return (
    <Link href={href} className="group flex flex-col overflow-hidden shadow-[0_24px_50px_-30px_rgba(15,47,87,.55)] transition-transform duration-300 hover:-translate-y-1.5">
      <div className="relative aspect-[4/3] overflow-hidden">
        <div className="absolute inset-0 transition-transform duration-700 group-hover:scale-105"><BrandArt tone={tone} variant={variant} /></div>
        <span className="absolute left-5 top-5 flex h-11 w-11 items-center justify-center bg-white text-navy shadow">{icon}</span>
      </div>
      <div className={`flex flex-1 flex-col p-10 ${PANEL[tone]}`}>
        <h3 className={`text-2xl font-extrabold ${light ? "text-white" : "text-navy"}`}>{title}</h3>
        <p className={`mt-2 flex-1 text-[0.9375rem] leading-6 ${light ? "text-white/85" : "text-navy/80"}`}>{children}</p>
        <span className={`mt-6 inline-flex items-center gap-2 font-display text-sm font-bold ${light ? "text-white" : "text-navy"}`}>
          {cta} <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />
        </span>
      </div>
    </Link>
  )
}

function Value({ title, colour, children }: { title: string; colour: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="text-2xl font-extrabold">{title}</h3>
      <span className={`mt-3 block h-1 w-12 ${colour}`} />
      <p className="mt-4 text-[0.9375rem] leading-7 text-muted">{children}</p>
    </div>
  )
}
