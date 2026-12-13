import type { Metadata } from "next"
import Link from "next/link"
import { Building2, FileCheck2, HandHeart, HeartPulse, Megaphone, ShieldCheck, Users } from "lucide-react"
import { FeatureCard } from "@/components/site/cards"
import { PageHero } from "@/components/site/page-hero"
import { PHOTOS } from "@/lib/photos"
import { getSiteInfo } from "@/lib/public-data"

export const metadata: Metadata = { title: "Partner with us", description: "Work with One Act One Win Foundation to bring health care closer to vulnerable communities in Kenya." }

const WAYS = [
  { icon: HeartPulse, title: "Health facilities and professionals", text: "Help us reach people with health talks, screening days, counselling and referrals." },
  { icon: Users, title: "Community groups and local leaders", text: "Bring our programs to your community, and shape them around the needs you see." },
  { icon: Building2, title: "Businesses and employers", text: "Support a program or county, match your staff’s giving, or offer skilled volunteers." },
  { icon: HandHeart, title: "Funders and foundations", text: "Fund work that is focused, transparent and accountable from day one." },
]

const WAY_TONES = ["green", "blue", "gold", "navy"] as const

export default async function PartnerPage() {
  const site = await getSiteInfo()
  return (
    <>
      <PageHero eyebrow="Partner with us" title="Let’s close gaps in care, together" tone="mint" art="green" variant={2} photo={PHOTOS.road} actions={<Link href="/contact" className="btn-green">Start a conversation</Link>}>
        No single organisation can do this alone. We work with people and organisations who share our goal of healthier lives for vulnerable communities.
      </PageHero>

      <section className="container-x py-16">
        <p className="eyebrow">Ways to partner</p>
        <h2 className="mt-3 text-3xl font-bold sm:text-4xl">Who we work with</h2>
        <div className="mt-12 grid gap-8 md:grid-cols-2">
          {WAYS.map(({ icon: Icon, title, text }, i) => (
            <FeatureCard key={title} icon={Icon} title={title} tone={WAY_TONES[i]} layout="row">
              <p className="text-lg leading-8">{text}</p>
            </FeatureCard>
          ))}
        </div>
      </section>

      <section className="bg-canvas py-16">
        <div className="container-x">
          <p className="eyebrow">What you can expect from us</p>
          <h2 className="mt-3 text-3xl font-bold sm:text-4xl">Accountable from day one</h2>
          <div className="mt-12 grid gap-8 md:grid-cols-3">
            <div className="min-h-[260px] bg-white p-12">
              <ShieldCheck className="text-green" size={28} />
              <h3 className="mt-4 text-lg font-bold">A registered NGO</h3>
              <p className="mt-2 leading-7 text-muted">Registered with the NGO Co-ordination Board, Certificate No. {site.registration_number}.</p>
            </div>
            <div className="min-h-[260px] bg-white p-12">
              <FileCheck2 className="text-green" size={28} />
              <h3 className="mt-4 text-lg font-bold">Open about money</h3>
              <p className="mt-2 leading-7 text-muted">Gifts can be directed to a county or program, and our accounts are independently audited each year.</p>
            </div>
            <div className="min-h-[260px] bg-white p-12">
              <Megaphone className="text-green" size={28} />
              <h3 className="mt-4 text-lg font-bold">Honest reporting</h3>
              <p className="mt-2 leading-7 text-muted">We share real results, never invented figures, and stories only with the consent of the people in them.</p>
            </div>
          </div>
          <div className="mt-12 flex flex-wrap gap-3">
            <Link href="/contact" className="btn-green">Talk to us about partnering</Link>
            <Link href="/about#governance" className="btn-outline">Read about our governance</Link>
          </div>
        </div>
      </section>
    </>
  )
}
