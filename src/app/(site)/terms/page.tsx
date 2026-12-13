import type { Metadata } from "next"
import { PageHero } from "@/components/site/page-hero"
import { getSiteInfo } from "@/lib/public-data"

export const metadata: Metadata = { title: "Terms" }

export default async function TermsPage() {
  const site = await getSiteInfo()
  return (
    <>
      <PageHero eyebrow="Terms" title="Terms of use" art="blue" variant={0} />
      <section className="container-x max-w-3xl py-14">
        <div className="prose-oaow">
          <p><i>Draft for approval by the Board.</i></p>
          <p>This website is run by {site.name}, a registered NGO in Kenya (Certificate No. {site.registration_number}).</p>
          <h2>Donations</h2>
          <p>Donations are voluntary gifts to the Foundation. Gifts directed to a county or program are used for that purpose. If that is ever not possible, we use the gift where it is most needed and tell you if you ask.</p>
          <p>{site.giving.tax_deductible ? "Donations are tax-deductible in Kenya; your receipt shows the details." : "Donations are not currently tax-deductible in Kenya."}</p>
          <p>Monthly gifts can be cancelled at any time from the link in your receipt.</p>
          <h2>Content</h2>
          <p>Stories and photos are shared with the written consent of the people in them. Please don’t reuse them without asking us.</p>
          <h2>Contact</h2>
          <p>Questions about these terms? {site.contact.email ? <a href={`mailto:${site.contact.email}`}>{site.contact.email}</a> : "Use our contact page."}</p>
        </div>
      </section>
    </>
  )
}
