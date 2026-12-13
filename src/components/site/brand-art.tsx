import { cn } from "@/lib/format"

/**
 * The brand's own illustration, drawn from the logo: people with raised arms under a rising sun,
 * on green hills, held by a hand. Used wherever a real photo hasn't been supplied yet, so the site
 * never shows stock photography or an empty box.
 */

export type ArtTone = "blue" | "green" | "navy" | "gold"

const PALETTE: Record<ArtTone, { sky: [string, string]; sun: string; hill1: string; hill2: string; people: [string, string, string]; hand: string }> = {
  blue: { sky: ["#163f73", "#1a7fb8"], sun: "#f5b301", hill1: "#7cc242", hill2: "#2e8b34", people: ["#ffffff", "#f5b301", "#7cc242"], hand: "#2e8b34" },
  green: { sky: ["#2e8b34", "#7cc242"], sun: "#fff3c4", hill1: "#0f2f57", hill2: "#163f73", people: ["#ffffff", "#f5b301", "#e8f2f9"], hand: "#0f2f57" },
  navy: { sky: ["#0f2f57", "#163f73"], sun: "#7cc242", hill1: "#1a7fb8", hill2: "#2e8b34", people: ["#ffffff", "#7cc242", "#f5b301"], hand: "#1a7fb8" },
  gold: { sky: ["#f5b301", "#f9d25c"], sun: "#ffffff", hill1: "#2e8b34", hill2: "#0f2f57", people: ["#0f2f57", "#ffffff", "#2e8b34"], hand: "#0f2f57" },
}

/** One figure: a round head and two arms raised in a V, as in the logo. */
function Figure({ x, y, s, colour }: { x: number; y: number; s: number; colour: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle cx="0" cy="-58" r="15" fill={colour} />
      <path d="M-34 -78 C-26 -52 -14 -40 0 -36 C14 -40 26 -52 34 -78 L44 -72 C34 -38 20 -22 12 -18 L12 18 L-12 18 L-12 -18 C-20 -22 -34 -38 -44 -72 Z" fill={colour} />
    </g>
  )
}

export function BrandArt({ tone = "blue", className, variant = 0, label }: { tone?: ArtTone; className?: string; variant?: number; label?: string }) {
  const p = PALETTE[tone]
  const id = `art-${tone}-${variant}`
  const v = variant % 3
  return (
    <svg
      viewBox="0 0 400 300"
      preserveAspectRatio="xMidYMid slice"
      className={cn("h-full w-full", className)}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={p.sky[0]} />
          <stop offset="1" stopColor={p.sky[1]} />
        </linearGradient>
        <radialGradient id={`${id}-glow`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor={p.sun} stopOpacity="0.55" />
          <stop offset="1" stopColor={p.sun} stopOpacity="0" />
        </radialGradient>
        <pattern id={`${id}-dots`} width="16" height="16" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1.4" fill="#ffffff" opacity="0.13" />
        </pattern>
      </defs>
      <rect width="400" height="300" fill={`url(#${id}-sky)`} />
      <rect width="400" height="300" fill={`url(#${id}-dots)`} />
      {/* Sun and its rays */}
      <g transform={`translate(${v === 1 ? 300 : v === 2 ? 90 : 200} ${v === 0 ? 112 : 92})`}>
        <circle r="110" fill={`url(#${id}-glow)`} />
        {Array.from({ length: 9 }, (_, i) => {
          const a = (-170 + i * 20) * (Math.PI / 180)
          return <line key={i} x1={Math.cos(a) * 52} y1={Math.sin(a) * 52} x2={Math.cos(a) * 74} y2={Math.sin(a) * 74} stroke={p.sun} strokeWidth="7" strokeLinecap="round" />
        })}
        <circle r="38" fill={p.sun} />
      </g>
      {/* Hills */}
      <path d={v === 2 ? "M0 230 C80 190 160 205 230 225 C300 245 350 215 400 200 V300 H0 Z" : "M0 215 C70 180 150 190 210 215 C280 245 340 205 400 190 V300 H0 Z"} fill={p.hill1} />
      <path d="M0 255 C90 230 170 245 250 262 C320 276 360 258 400 248 V300 H0 Z" fill={p.hill2} />
      {/* People, as in the logo */}
      {v === 0 && (
        <>
          <Figure x={150} y={232} s={0.82} colour={p.people[2]} />
          <Figure x={250} y={232} s={0.82} colour={p.people[1]} />
          <Figure x={200} y={222} s={1.05} colour={p.people[0]} />
        </>
      )}
      {v === 1 && (
        <>
          <Figure x={110} y={238} s={0.72} colour={p.people[1]} />
          <Figure x={175} y={228} s={0.92} colour={p.people[0]} />
          <Figure x={240} y={238} s={0.72} colour={p.people[2]} />
        </>
      )}
      {v === 2 && (
        <>
          <Figure x={250} y={232} s={0.95} colour={p.people[0]} />
          <Figure x={315} y={240} s={0.75} colour={p.people[1]} />
        </>
      )}
      {/* The open hand holding them */}
      <path d="M70 268 C120 252 170 262 210 268 C260 275 300 262 340 250 C352 246 360 256 350 263 C320 286 270 296 210 296 C150 296 105 288 70 282 Z" fill={p.hand} opacity="0.9" />
      {/* A small heart */}
      <path transform={`translate(${v === 2 ? 252 : 200} ${v === 2 ? 176 : 165}) scale(0.55)`} d="M0 8 C-14 -6 -26 4 -18 16 L0 32 L18 16 C26 4 14 -6 0 8 Z" fill={tone === "gold" ? "#ffffff" : "#e4574f"} />
    </svg>
  )
}
