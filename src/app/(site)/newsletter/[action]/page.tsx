import { Suspense } from "react"
import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { NewsletterChoice } from "@/components/site/newsletter-choice"

export const metadata: Metadata = { title: "Newsletter", robots: { index: false } }

/**
 * Opened from the links in our emails. Nothing happens until the person presses the button:
 * email security scanners open links automatically, and must not confirm or unsubscribe anyone.
 */
export default function NewsletterPage({ params, searchParams }: PageProps<"/newsletter/[action]">) {
  return (
    <section className="bg-canvas">
      <div className="container-x max-w-xl py-24">
        <Suspense fallback={<div className="card h-60 animate-pulse" />}>
          <Body params={params} searchParams={searchParams} />
        </Suspense>
      </div>
    </section>
  )
}

async function Body({ params, searchParams }: Pick<PageProps<"/newsletter/[action]">, "params" | "searchParams">) {
  const { action } = await params
  if (action !== "confirm" && action !== "unsubscribe") notFound()
  const p = await searchParams
  const email = typeof p.e === "string" ? p.e : ""
  const token = typeof p.t === "string" ? p.t : ""
  return <NewsletterChoice action={action} email={email} token={token} />
}
