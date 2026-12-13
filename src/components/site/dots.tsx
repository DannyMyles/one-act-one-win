import { cn } from "@/lib/format"

const COLOURS = { gold: "bg-gold", lime: "bg-lime", blue: "bg-blue", green: "bg-green", navy: "bg-navy", rose: "bg-[#e4574f]" }

/** The brand's floating dots, taken from the colours in the logo. Purely decorative. */
export function Dot({ colour, size, className }: { colour: keyof typeof COLOURS; size: number; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn("pointer-events-none absolute hidden rounded-full animate-float sm:block", COLOURS[colour], className)}
      style={{ width: size, height: size }}
    />
  )
}
