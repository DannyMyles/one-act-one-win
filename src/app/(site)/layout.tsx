import { Suspense } from "react"
import { Footer } from "@/components/site/footer"
import { JoinBand } from "@/components/site/join-band"
import { WhatsAppWidget } from "@/components/site/whatsapp"
import { CookieConsent } from "@/components/site/cookie-consent"
import { Header, HeaderFallback, MobileDonateBar } from "@/components/site/header"
import { getSiteInfo } from "@/lib/public-data"

export default async function SiteLayout({ children }: LayoutProps<"/">) {
  const site = await getSiteInfo()
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-gold focus:px-4 focus:py-2 focus:font-bold">
        Skip to content
      </a>
      <Suspense fallback={<HeaderFallback />}>
        <Header registration={site.registration_number} email={site.contact.email} phone={site.contact.phone} />
      </Suspense>
      <main id="main" className="flex-1">{children}</main>
      <Suspense fallback={null}>
        <JoinBand />
      </Suspense>
      <Footer site={site} />
      <Suspense fallback={null}>
        <MobileDonateBar />
      </Suspense>
      <CookieConsent analyticsId={site.analytics_id ?? null} />
      <Suspense fallback={null}>
        <WhatsAppWidget number={site.contact.whatsapp} name={site.name} />
      </Suspense>
    </>
  )
}
