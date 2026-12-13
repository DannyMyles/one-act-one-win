import type { Metadata } from "next"
import Link from "next/link"
import { ChevronDown } from "lucide-react"
import { PageHero } from "@/components/site/page-hero"
import { PHOTOS } from "@/lib/photos"
import { getSiteInfo } from "@/lib/public-data"

export const metadata: Metadata = { title: "Questions & answers", description: "Answers about giving, volunteering and how One Act One Win Foundation works." }

export default async function FaqPage() {
  const site = await getSiteInfo()
  const groups: { title: string; items: [string, React.ReactNode][] }[] = [
    {
      title: "Giving",
      items: [
        ["How do I give with M-Pesa?", <>Go to <Link href="/donate">Donate</Link>, choose an amount, and enter your M-Pesa number. A prompt appears on your phone: enter your M-Pesa PIN and your gift is done.</>],
        ["Can I give from outside Kenya?", "Yes. You can give by card, or by PayPal in US dollars."],
        ["Will I get a receipt?", "Yes. Add your email address when you give and we’ll send a receipt as soon as your payment is confirmed."],
        ["Is my donation tax-deductible?", site.giving.tax_deductible ? "Yes. Your receipt shows the details you need." : "Not at the moment. We will update this page if that changes."],
        ["Can I choose where my gift goes?", "Yes. You can direct your gift to one of our five counties or four programs, or let us use it where it’s needed most."],
        ["How do monthly gifts work?", "Monthly card gifts are charged automatically. M-Pesa can’t charge automatically, so monthly M-Pesa donors get a reminder each month with a one-tap link to give. You can cancel any time from the link in your receipt."],
        ["Is giving online safe?", "Yes. M-Pesa and card payments are handled by Paystack, and dollar gifts by PayPal. We never see or store your card details."],
      ],
    },
    {
      title: "Volunteering",
      items: [
        ["Who can volunteer?", "Anyone who wants to help in one of our five counties, or remotely. We especially welcome counsellors, health workers, fitness trainers and people with communications skills."],
        ["Do I need experience?", "Not for every role. Tell us about your skills and we’ll find something that fits."],
        ["What happens after I sign up?", "We read every application. Your county lead will call or email you for a short chat, and together you’ll find the right first activity."],
        ["Can I volunteer remotely?", "Yes. Choose “Remote” when you tell us when you can help."],
      ],
    },
    {
      title: "About the Foundation",
      items: [
        ["Is One Act One Win a registered NGO?", `Yes. We are registered with Kenya’s NGO Co-ordination Board, Certificate No. ${site.registration_number}.`],
        ["Where do you work?", <>Our head office is in Nairobi, and our programs run in Homa Bay, Kisii, Migori and Mombasa. See <Link href="/where-we-work">Where we work</Link>.</>],
        ["How is the Foundation run?", <>We are governed by a Board of Directors who serve unpaid. Our accounts are independently audited each year. See <Link href="/about#governance">Governance</Link>.</>],
        ["How do you use my personal information?", <>Only for the reason you gave it, with your consent. See our <Link href="/privacy">privacy policy</Link>.</>],
      ],
    },
  ]
  return (
    <>
      <PageHero eyebrow="Questions & answers" title="Questions we’re often asked" tone="sky" art="blue" variant={1} photo={PHOTOS.teaFarm}>
        About giving, volunteering and how the Foundation works. Can’t find your answer? <Link href="/contact" className="font-semibold text-green underline">Ask us</Link>.
      </PageHero>
      <section className="container-x grid gap-12 py-16 lg:grid-cols-[260px_1fr]">
        <nav aria-label="Topics" className="lg:sticky lg:top-28 lg:self-start">
          <ul className="flex flex-wrap gap-2 lg:flex-col">
            {groups.map((g) => (
              <li key={g.title}><a href={`#${g.title.toLowerCase().replace(/\s+/g, "-")}`} className="btn-outline btn-sm w-full justify-start">{g.title}</a></li>
            ))}
          </ul>
        </nav>
        <div className="space-y-14">
          {groups.map((g) => (
            <div key={g.title} id={g.title.toLowerCase().replace(/\s+/g, "-")} className="scroll-mt-28">
              <h2 className="text-3xl font-bold">{g.title}</h2>
              <div className="mt-6 divide-y divide-line border-y border-line">
                {g.items.map(([q, a]) => (
                  <details key={q} className="group py-1">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-display text-lg font-semibold text-navy [&::-webkit-details-marker]:hidden">
                      {q}
                      <ChevronDown size={20} className="shrink-0 text-green transition-transform group-open:rotate-180" />
                    </summary>
                    <div className="pb-5 leading-7 text-muted [&_a]:font-semibold [&_a]:text-green [&_a]:underline">{a}</div>
                  </details>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  )
}
