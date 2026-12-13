import Image from "next/image"
import { BrandArt, type ArtTone } from "./brand-art"
import type { Credit } from "@/lib/types"
import { cn, media } from "@/lib/format"

/**
 * A real photo when one is uploaded. Until then, the brand illustration stands in, so the site never
 * shows stock photography or a broken image.
 */
export function Picture({
  src,
  alt,
  tone = "blue",
  variant = 0,
  className,
  sizes = "(max-width: 768px) 100vw, 50vw",
  priority = false,
  credit,
  creditLink = true,
}: {
  src?: string | null
  alt: string
  tone?: ArtTone
  variant?: number
  className?: string
  sizes?: string
  priority?: boolean
  credit?: Credit | null
  /** Set false when the photo sits inside a link (a card): a link can't contain another link. */
  creditLink?: boolean
}) {
  const url = media(src)
  return (
    <div className={cn("relative overflow-hidden", className)}>
      {url ? (
        <Image src={url} alt={alt} fill sizes={sizes} priority={priority} className="object-cover" />
      ) : (
        <BrandArt tone={tone} variant={variant} className="absolute inset-0" />
      )}
      {url && credit && <PhotoCredit credit={creditLink ? credit : { ...credit, url: null }} />}
    </div>
  )
}

/** The photographer and licence, as CC BY and CC BY-SA licences require. */
export function PhotoCredit({ credit, className }: { credit: Credit; className?: string }) {
  const text = credit.text.replace(/^Photo:\s*/i, "").replace(/\s*\/\s*Wikimedia Commons,?/i, " ·")
  // Public-domain photos carry no copyright, so no © for those.
  const body = /public domain|CC0/i.test(text) ? <>{text}</> : <>© {text}</>
  return (
    <span className={cn("absolute bottom-0 right-0 z-10 max-w-full truncate bg-black/50 px-2 py-0.5 text-[0.6rem] text-white/90", className)}>
      {credit.url ? <a href={credit.url} target="_blank" rel="noopener noreferrer" className="hover:underline">{body}</a> : body}
    </span>
  )
}
