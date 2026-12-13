import type { Metadata } from "next"
import Link from "next/link"
import { CookieChoiceButton } from "@/components/site/cookie-consent"
import { PageHero } from "@/components/site/page-hero"
import { getSiteInfo } from "@/lib/public-data"

export const metadata: Metadata = { title: "Cookie policy" }

export default async function CookiesPage() {
  const site = await getSiteInfo()
  return (
    <>
      <PageHero eyebrow="Cookies" title="Cookie policy" art="gold" variant={2}>
        What cookies are, which ones this website uses, and how you stay in control.
      </PageHero>
      <section className="container-x max-w-3xl py-14">
        <div className="prose-oaow">
          <p><i>Draft for approval by the Board.</i></p>
          <h2>What cookies are</h2>
          <p>Cookies are small text files a website stores in your browser, so it can remember things between pages or visits.</p>
          <h2>Cookies we set</h2>
          <ul>
            {site.analytics_id ? (
              <>
                <li><b>Your cookie choice:</b> when you answer the cookie question, we store your answer for six months (<code>oaow_consent</code>) so we don’t ask on every page.</li>
                <li><b>Analytics, only if you accept:</b> Google Analytics sets <code>_ga</code> cookies to count visits and see which pages help people most. It doesn’t identify you to us. If you decline, these are not set, and declining later deletes them.</li>
              </>
            ) : (
              <li><b>Visitors:</b> browsing this website, giving or filling in a form does not set any cookies from us.</li>
            )}
            <li><b>Staff sign-in:</b> people who sign in to our private staff portal get one essential cookie that keeps them signed in. It is encrypted, and is removed when they sign out.</li>
          </ul>
          {site.analytics_id && (
            <div className="not-prose my-6"><CookieChoiceButton /></div>
          )}
          <h2>Cookies set by other services</h2>
          <ul>
            <li><b>Google Maps:</b> the map of our head office on the Contact and Get Involved pages is provided by Google, which may set its own cookies. See <a href="https://policies.google.com/technologies/cookies" target="_blank" rel="noopener noreferrer">Google’s cookie policy</a>.</li>
            <li><b>Payments:</b> when you give by M-Pesa or card you use Paystack’s secure service, and PayPal when you give in US dollars. They may set cookies on their own pages.</li>
            <li><b>WhatsApp and social sharing:</b> these buttons simply open WhatsApp, Facebook or X. They set no cookies on this website.</li>
          </ul>
          <h2>Analytics</h2>
          <p>We don’t currently use analytics cookies. If we add them to understand how the site is used, we will ask for your consent first, and update this page.</p>
          <h2>Your choices</h2>
          <p>You can block or delete cookies in your browser settings. Blocking Google’s cookies may stop the map from showing, but the rest of the site will work as normal.</p>
          <p>Questions? {site.contact.email ? <a href={`mailto:${site.contact.email}`}>{site.contact.email}</a> : <Link href="/contact">Contact us</Link>}. See also our <Link href="/privacy">privacy policy</Link>.</p>
        </div>
      </section>
    </>
  )
}
