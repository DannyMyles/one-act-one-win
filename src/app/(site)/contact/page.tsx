import type { Metadata } from "next"
import { Clock, Mail, MapPin, Phone } from "lucide-react"
import { PageHero } from "@/components/site/page-hero"
import { ContactForm } from "@/components/site/contact-form"
import { OfficeMap } from "@/components/site/office-map"
import { getCounties, getSiteInfo } from "@/lib/public-data"

export const metadata: Metadata = { title: "Contact", description: "Get in touch with One Act One Win Foundation." }

export default async function ContactPage() {
  const [site, counties] = await Promise.all([getSiteInfo(), getCounties()])
  const nairobi = counties.find((c) => c.head_office)
  const c = site.contact
  return (
    <>
      <PageHero eyebrow="Contact" title="We’d love to hear from you" tone="sky" art="blue" variant={2} photo={nairobi ? { src: nairobi.image, alt: "Nairobi, home of our head office", credit: nairobi.credit } : null}>
        Partnerships, media, volunteering or a simple question. Send us a message and we’ll reply as soon as we can.
      </PageHero>
      <section className="container-x grid gap-12 py-16 lg:grid-cols-[1fr_1.2fr]">
        <div className="space-y-6">
          {c.address && <Item icon={<MapPin />} title="Head office">{c.address}</Item>}
          {c.phone && <Item icon={<Phone />} title="Phone"><a href={`tel:${c.phone}`} className="hover:underline">{c.phone}</a></Item>}
          {c.email && <Item icon={<Mail />} title="Email"><a href={`mailto:${c.email}`} className="hover:underline">{c.email}</a></Item>}
          {c.hours && <Item icon={<Clock />} title="Office hours">{c.hours}</Item>}
          <div className="bg-canvas p-6 text-sm leading-6 text-muted">
            Registered NGO, NGO Co-ordination Board Certificate No. <b className="text-navy">{site.registration_number}</b>.
          </div>
        </div>
        <ContactForm />
      </section>
      <section className="container-x pb-24">
        <OfficeMap site={site} />
      </section>
    </>
  )
}

function Item({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <div className="flex gap-4">
      <span className="flex h-12 w-12 shrink-0 items-center justify-center bg-mint text-green">{icon}</span>
      <div>
        <p className="font-display font-bold text-navy">{title}</p>
        <p className="mt-1 whitespace-pre-line text-muted">{children}</p>
      </div>
    </div>
  )
}
