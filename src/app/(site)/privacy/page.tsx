import type { Metadata } from "next"
import { PageHero } from "@/components/site/page-hero"
import { getSiteInfo } from "@/lib/public-data"

export const metadata: Metadata = { title: "Privacy policy" }

export default async function PrivacyPage() {
  const site = await getSiteInfo()
  return (
    <>
      <PageHero eyebrow="Privacy" title="How we look after your information" art="navy" variant={1} />
      <section className="container-x max-w-3xl py-14">
        <div className="prose-oaow">
          <p><i>Draft for approval by the Board.</i></p>
          <p>{site.name} (“we”) is the data controller for personal information collected through this website, under the Kenya Data Protection Act, 2019.</p>
          <h2>What we collect, and why</h2>
          <ul>
            <li><b>Donations:</b> your name, email, phone number and gift details, to process your gift and send a receipt. Card details are handled by our payment providers (Paystack and PayPal) and never reach us.</li>
            <li><b>Volunteering:</b> your contact details, county, skills and availability, to match you with a role.</li>
            <li><b>Messages:</b> your name, email and message, to reply to you.</li>
            <li><b>Newsletter:</b> your email address, to send our updates.</li>
          </ul>
          <p>We only collect what we need, and we ask for your consent on every form. We never collect health information through this website.</p>
          <h2>Who sees it</h2>
          <p>Only the staff who need it: for example, finance staff see donations and county leads see volunteer sign-ups. We never sell or share your information for marketing.</p>
          <h2>How long we keep it</h2>
          <p>Donation records are kept as long as the law requires for our accounts. Volunteer and contact details are kept only as long as they are needed.</p>
          <p>If you ask us to delete your information, we delete your volunteer applications, messages and newsletter sign-up, and cancel any monthly gift. Records of past gifts stay in our accounts, as the law requires, but with your name, email and phone number removed. Deleted information can remain in our secure backups until those backups are replaced in the normal course; it is not used or restored in the meantime. Paystack and PayPal keep their own records of payments, which you can ask them about directly.</p>
          <h2>Your rights</h2>
          <p>You can ask to see, correct or delete your information, or withdraw your consent, at any time{site.contact.email ? <> by emailing <a href={`mailto:${site.contact.email}`}>{site.contact.email}</a></> : ""}. You may also complain to the Office of the Data Protection Commissioner.</p>
          <h2>Cookies</h2>
          <p>We use cookies only to keep the site working and, if you agree, to understand how it is used.</p>
        </div>
      </section>
    </>
  )
}
