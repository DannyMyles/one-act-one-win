"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { HandHeart, Heart } from "lucide-react"
import { BrandArt } from "./brand-art"

/** The closing call to action on every page, except where someone is already giving. */
export function JoinBand() {
  const pathname = usePathname()
  if (pathname.startsWith("/donate")) return null
  return (
    <section className="relative overflow-hidden bg-navy">
      <div className="absolute inset-0 opacity-25"><BrandArt tone="navy" variant={1} /></div>
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(15,47,87,.97)_0%,rgba(15,47,87,.85)_55%,rgba(15,47,87,.55)_100%)]" />
      <div className="container-x relative flex flex-col items-start justify-between gap-8 py-16 sm:py-20 lg:flex-row lg:items-center">
        <div>
          <p className="eyebrow text-lime">Join our cause</p>
          <h2 className="mt-3 max-w-2xl text-3xl font-bold leading-tight text-white sm:text-[2.625rem]">Everyone can help. Every act counts.</h2>
          <p className="mt-3 max-w-xl text-white/75">Give a gift, give your time, or share our stories. One act, one win.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href="/donate" className="btn-gold"><Heart size={16} /> Donate now</Link>
          <Link href="/get-involved" className="btn-ghost-white"><HandHeart size={16} /> Become a volunteer</Link>
        </div>
      </div>
    </section>
  )
}
