import type { Metadata } from "next"
import Link from "next/link"
import { PageHero } from "@/components/site/page-hero"
import { PHOTOS } from "@/lib/photos"
import { getSiteInfo } from "@/lib/public-data"

export const metadata: Metadata = { title: "Safeguarding" }

export default async function SafeguardingPage() {
  const site = await getSiteInfo()
  return (
    <>
      <PageHero eyebrow="Safeguarding" title="Keeping people safe" art="navy" variant={0} photo={PHOTOS.loita}>
        Everyone who takes part in our work has the right to be safe, and to be treated with dignity and respect.
      </PageHero>
      <section className="container-x max-w-3xl py-14">
        <div className="prose-oaow">
          <p><i>Draft statement for approval by the Board. The Foundation’s full safeguarding policy will be published under Reports and policies.</i></p>
          <h2>Our commitment</h2>
          <p>{site.name} works with vulnerable people, including on mental health. We are committed to protecting everyone we work with, especially children and vulnerable adults, from harm, abuse, exploitation and neglect.</p>
          <h2>What this means in practice</h2>
          <ul>
            <li><b>Zero tolerance</b> of abuse, exploitation or harassment by anyone working for or with the Foundation, including staff, board members and volunteers.</li>
            <li><b>Consent first:</b> we only share a photo or story with the written consent of the person in it, and never identify anyone in mental-health content without it.</li>
            <li><b>Respect for privacy:</b> we collect only the information we need, and protect it under the Kenya Data Protection Act, 2019.</li>
            <li><b>Safe people:</b> everyone who works with us is expected to follow our code of conduct and safeguarding policy.</li>
            <li><b>Taking concerns seriously:</b> every concern is listened to, recorded and acted on, confidentially.</li>
          </ul>
          <h2>Raising a concern</h2>
          <p>If you are worried about the safety or wellbeing of anyone involved in our work, please tell us{site.contact.email ? <> at <a href={`mailto:${site.contact.email}`}>{site.contact.email}</a></> : ""}, or through our <Link href="/contact">contact page</Link>. You can raise a concern about anyone, including our own staff and volunteers.</p>
          <p><b>If someone is in immediate danger, call 999 or 112.</b> For concerns about a child, you can also call Childline Kenya on <b>116</b>, free, 24 hours a day.</p>
        </div>
      </section>
    </>
  )
}
