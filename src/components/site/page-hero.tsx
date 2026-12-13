import Link from "next/link"
import { ChevronRight } from "lucide-react"
import { BrandArt, type ArtTone } from "./brand-art"
import Image from "next/image"
import { PhotoCredit } from "./picture"
import type { Credit } from "@/lib/types"
import { cn, media } from "@/lib/format"

const BG = {
  mint: "bg-[linear-gradient(120deg,#ffffff_0%,#f3faf0_55%,#e3f2dc_100%)]",
  sky: "bg-[linear-gradient(120deg,#ffffff_0%,#f1f7fc_55%,#dfeef8_100%)]",
  cream: "bg-[linear-gradient(120deg,#ffffff_0%,#fffaf0_55%,#fff1cc_100%)]",
  navy: "bg-navy",
}

/**
 * Inner-page header: breadcrumb, title and intro on the left, artwork (or anything passed as
 * `aside`) on the right, finished with a soft curve into the page.
 */
export function PageHero({
  eyebrow,
  title,
  children,
  tone = "mint",
  art = "blue",
  variant = 0,
  aside,
  actions,
  photo,
}: {
  eyebrow: string
  title: string
  children?: React.ReactNode
  tone?: keyof typeof BG
  art?: ArtTone
  variant?: number
  aside?: React.ReactNode
  actions?: React.ReactNode
  /** A real photo for the right-hand side, in place of the illustration. */
  photo?: { src: string | null; alt: string; credit: Credit | null } | null
}) {
  if (photo?.src && !aside) return <PhotoHero eyebrow={eyebrow} title={title} actions={actions} photo={{ ...photo, src: photo.src }}>{children}</PhotoHero>
  const dark = tone === "navy"
  return (
    <section className={cn("relative overflow-hidden", BG[tone])}>
      <span aria-hidden className={cn("absolute -left-20 top-10 h-56 w-56 rounded-full", dark ? "bg-white/5" : "bg-lime/10")} />
      <div className="container-x relative grid items-center gap-10 pb-20 pt-10 lg:grid-cols-[1.15fr_1fr] lg:pb-28 lg:pt-14">
        <div className="animate-rise">
          <nav aria-label="Breadcrumb" className={cn("mb-6 flex items-center gap-1.5 text-xs font-semibold", dark ? "text-white/60" : "text-muted")}>
            <Link href="/" className="hover:underline">Home</Link>
            <ChevronRight size={13} />
            <span className={dark ? "text-lime" : "text-green"}>{eyebrow}</span>
          </nav>
          <h1 className={cn("max-w-2xl text-4xl font-bold leading-[1.08] sm:text-5xl lg:text-[3.375rem]", dark && "text-white")}>{title}</h1>
          {children && <div className={cn("mt-5 max-w-xl text-lg leading-8", dark ? "text-white/80" : "text-muted")}>{children}</div>}
          {actions && <div className="mt-8 flex flex-wrap gap-3">{actions}</div>}
        </div>
        <div className="relative hidden lg:block">
          {aside ?? (
            <div className="relative ml-auto aspect-[4/3] w-full max-w-[460px] animate-rise [animation-delay:.12s]">
              <span aria-hidden className={cn("absolute -bottom-4 -right-4 h-full w-full", dark ? "bg-lime/30" : "bg-gold/80")} />
              <div className="relative h-full w-full overflow-hidden shadow-[0_30px_60px_-30px_rgba(15,47,87,.6)]">
                <BrandArt tone={art} variant={variant} />
              </div>
            </div>
          )}
        </div>
      </div>
      <svg aria-hidden viewBox="0 0 1440 60" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-10 w-full sm:h-14">
        <path d="M0 60 L0 34 C240 4 480 0 720 22 C960 44 1200 48 1440 18 L1440 60 Z" fill="#ffffff" />
      </svg>
    </section>
  )
}

/**
 * Header with a full-width photo behind the text. A navy fade from the left keeps the title readable
 * whatever the photo, and the right of the photo stays clear so it can be seen.
 */
function PhotoHero({
  eyebrow,
  title,
  children,
  actions,
  photo,
}: {
  eyebrow: string
  title: string
  children?: React.ReactNode
  actions?: React.ReactNode
  photo: { src: string; alt: string; credit: Credit | null }
}) {
  return (
    <section className="relative isolate overflow-hidden bg-navy">
      <Image src={media(photo.src)!} alt={photo.alt} fill priority sizes="100vw" className="-z-20 animate-[hero-zoom_18s_ease-out_both] object-cover" />
      <span aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(15,47,87,.96)_0%,rgba(15,47,87,.88)_38%,rgba(15,47,87,.45)_68%,rgba(15,47,87,.15)_100%)]" />
      <span aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-1/3 bg-[linear-gradient(0deg,rgba(15,47,87,.55),transparent)]" />
      <div className="container-x flex min-h-[440px] flex-col justify-center pb-24 pt-14 lg:min-h-[520px] lg:pb-28">
        <div className="max-w-2xl animate-rise">
          <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-1.5 text-xs font-semibold text-white/70">
            <Link href="/" className="hover:underline">Home</Link>
            <ChevronRight size={13} />
            <span className="text-lime">{eyebrow}</span>
          </nav>
          <h1 className="text-4xl font-bold leading-[1.08] text-white sm:text-5xl lg:text-[3.5rem]">{title}</h1>
          <span aria-hidden className="mt-6 block h-1 w-20 bg-[linear-gradient(90deg,#7cc242,#f5b301)]" />
          {children && <div className="mt-6 max-w-xl text-lg leading-8 text-white/85 [&_a]:font-semibold [&_a]:text-lime">{children}</div>}
          {actions && <div className="mt-8 flex flex-wrap gap-3">{actions}</div>}
        </div>
      </div>
      {photo.credit && <PhotoCredit credit={photo.credit} className="bottom-14 sm:bottom-16" />}
      <svg aria-hidden viewBox="0 0 1440 60" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-10 w-full sm:h-14">
        <path d="M0 60 L0 34 C240 4 480 0 720 22 C960 44 1200 48 1440 18 L1440 60 Z" fill="#ffffff" />
      </svg>
    </section>
  )
}
