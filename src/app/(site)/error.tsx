"use client"

import Link from "next/link"

export default function SiteError({ reset }: { error: Error; reset: () => void }) {
  return (
    <section className="container-x py-24 text-center">
      <p className="eyebrow">Something went wrong</p>
      <h1 className="mt-3 text-3xl font-extrabold">This page couldn’t load just now</h1>
      <p className="mt-3 text-muted">Please try again in a moment.</p>
      <div className="mt-8 flex justify-center gap-3">
        <button type="button" onClick={reset} className="btn-green">Try again</button>
        <Link href="/" className="btn-outline">Go home</Link>
      </div>
    </section>
  )
}
