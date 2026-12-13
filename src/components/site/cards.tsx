import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { Picture } from "./picture"
import { ProgramIcon, TONE } from "./program-icon"
import type { LucideIcon } from "lucide-react"
import type { Colour, ProgramSummary, StorySummary } from "@/lib/types"
import { cn, longDate } from "@/lib/format"

export function ProgramCard({ program }: { program: ProgramSummary }) {
  return (
    <Link href={`/our-work/${program.slug}`} className="card card-hover group relative flex h-full min-h-[340px] flex-col overflow-hidden p-10 pt-14 sm:flex-row sm:gap-8 sm:p-14">
      <span aria-hidden className={cn("pointer-events-none absolute right-8 top-6 font-display text-[5.5rem] font-bold leading-none opacity-[0.16] sm:right-10 sm:top-8", TONE[program.colour].text)}>
        {String(program.number ?? "").padStart(2, "0")}
      </span>
      <ProgramIcon icon={program.icon} colour={program.colour} size={80} />
      <div className="relative mt-6 flex flex-1 flex-col sm:mt-0">
        <h3 className="pr-24 text-2xl font-bold leading-snug sm:pr-28 sm:text-[1.75rem]">{program.title}</h3>
        {program.clause && <p className="mt-1 text-sm italic text-muted">Constitution clause {program.clause}</p>}
        <p className="mt-4 flex-1 text-lg leading-8 text-muted">{program.summary}</p>
        <span className={cn("mt-8 inline-flex items-center gap-2 font-display text-base font-bold", TONE[program.colour].text)}>
          Learn more <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
        </span>
      </div>
    </Link>
  )
}

const TONES = ["blue", "green", "navy"] as const

export function StoryCard({ story, index = 0 }: { story: StorySummary; index?: number }) {
  const tone = story.program?.colour
  return (
    <Link href={`/news/${story.slug}`} className="card card-hover group flex h-full flex-col overflow-hidden">
      <Picture src={story.cover_image} credit={story.credit} creditLink={false} alt="" tone={TONES[index % 3]} variant={index} className="aspect-[4/3] transition-transform duration-500 group-hover:scale-[1.02]" sizes="(max-width: 768px) 100vw, 33vw" />
      <div className="flex flex-1 flex-col p-10">
        <span className={cn("self-start px-3 py-1.5 text-xs font-bold uppercase tracking-wide", tone ? cn(TONE[tone].bg, TONE[tone].text) : "bg-cream text-gold-dark")}>
          {[story.program?.title ?? story.category, story.county].filter(Boolean).join(" · ")}
        </span>
        <h3 className="mt-4 text-2xl font-bold leading-snug group-hover:text-green">{story.title}</h3>
        <p className="mt-3 line-clamp-3 flex-1 leading-7 text-muted">{story.excerpt}</p>
        {story.published_on && <p className="mt-5 text-sm text-[#8a94a3]">{longDate(story.published_on)}</p>}
      </div>
    </Link>
  )
}

export function SectionHeading({ eyebrow, title, children, align = "left", light = false, gradient = false }: { eyebrow: string; title: string; children?: React.ReactNode; align?: "left" | "center"; light?: boolean; gradient?: boolean }) {
  return (
    <div className={cn(align === "center" && "mx-auto max-w-3xl text-center")}>
      <p className={cn("eyebrow", light && "text-lime")}>{eyebrow}</p>
      <h2 className={cn("mt-3 text-3xl font-bold leading-tight sm:text-4xl", light && "text-white")}>
        {gradient ? <span className={light ? "title-gradient-light" : "title-gradient"}>{title}</span> : title}
      </h2>
      {children && <div className={cn("mt-4 text-[1.0625rem] leading-7", light ? "text-white/80" : "text-muted")}>{children}</div>}
    </div>
  )
}

const FILL: Record<Colour, string> = {
  green: "group-hover:bg-green group-hover:text-white",
  blue: "group-hover:bg-blue group-hover:text-white",
  gold: "group-hover:bg-gold group-hover:text-navy",
  navy: "group-hover:bg-navy group-hover:text-white",
}

/**
 * Icon, title and short text: the site's standard "fact" card. Tinted icon tile that fills on hover,
 * a faint oversized icon in the corner, and an accent line along the bottom.
 */
export function FeatureCard({
  icon: Icon,
  title,
  children,
  tone = "green",
  layout = "stack",
  className,
}: {
  icon: LucideIcon
  title: string
  children: React.ReactNode
  tone?: Colour
  layout?: "stack" | "row"
  className?: string
}) {
  const t = TONE[tone]
  return (
    <div className={cn("card card-hover group relative flex h-full overflow-hidden p-8 sm:p-10", layout === "row" ? "flex-col gap-6 sm:flex-row sm:gap-7" : "flex-col", className)}>
      <Icon aria-hidden size={128} strokeWidth={1.25} className={cn("pointer-events-none absolute -bottom-10 -right-10 opacity-[0.06] transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-110", t.text)} />
      <span className={cn("relative flex h-[4.5rem] w-[4.5rem] shrink-0 items-center justify-center transition-colors duration-300", t.bg, t.text, FILL[tone])}>
        <Icon size={34} strokeWidth={1.8} />
      </span>
      <div className={cn("relative", layout === "stack" && "mt-7")}>
        <h3 className="text-xl font-bold leading-snug sm:text-[1.375rem]">{title}</h3>
        <div className="mt-3 leading-7 text-muted">{children}</div>
      </div>
      <span aria-hidden className={cn("absolute inset-x-0 bottom-0 h-1 origin-left scale-x-0 transition-transform duration-300 group-hover:scale-x-100", t.solid)} />
    </div>
  )
}
