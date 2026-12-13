import { Brain, HandHeart, Heart, Users } from "lucide-react"
import type { Colour, Icon } from "@/lib/types"
import { cn } from "@/lib/format"

export const TONE: Record<Colour, { bg: string; text: string; solid: string; ring: string }> = {
  green: { bg: "bg-mint", text: "text-green", solid: "bg-green", ring: "border-green" },
  blue: { bg: "bg-sky", text: "text-blue", solid: "bg-blue", ring: "border-blue" },
  gold: { bg: "bg-cream", text: "text-gold-dark", solid: "bg-gold", ring: "border-gold" },
  navy: { bg: "bg-[#e7ecf4]", text: "text-navy", solid: "bg-navy", ring: "border-navy" },
}

const ICONS = { heart: Heart, mind: Brain, people: Users, hand: HandHeart }

export function ProgramIcon({ icon, colour, size = 48 }: { icon: Icon; colour: Colour; size?: number }) {
  const Glyph = ICONS[icon] ?? Heart
  return (
    <span className={cn("inline-flex shrink-0 items-center justify-center", TONE[colour].bg, TONE[colour].text)} style={{ width: size, height: size }}>
      <Glyph size={size * 0.5} strokeWidth={2} />
    </span>
  )
}
