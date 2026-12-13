import { COUNTY_SHAPES, KENYA_VIEWBOX } from "./kenya-shapes"
import { cn } from "@/lib/format"

export interface Metric {
  top: string
  value: string
  bottom: string
}

const BUBBLES = [
  { x: 330, y: 170, fill: "#6aa6b8", tilt: -10 },
  { x: 860, y: 250, fill: "#f2e53b", tilt: 8 },
  { x: 230, y: 470, fill: "#7cc242", tilt: 6 },
  { x: 700, y: 540, fill: "#f08a24", tilt: -6 },
]
const R = 96

/** An arc for curved text: across the top of the badge, or along the bottom read left to right. */
function arc(r: number, top: boolean) {
  return top ? `M ${-r} 0 A ${r} ${r} 0 0 1 ${r} 0` : `M ${-r} 0 A ${r} ${r} 0 0 0 ${r} 0`
}

function Puzzle({ x, y, fill, rotate, scale = 1 }: { x: number; y: number; fill: string; rotate: number; scale?: number }) {
  return (
    <path
      transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`}
      fill={fill}
      d="M-40 -40 H-12 C-14 -54 -4 -62 6 -58 C16 -54 16 -44 12 -40 H40 V-12 C54 -14 62 -4 58 6 C54 16 44 16 40 12 V40 H12 C14 26 4 18 -6 22 C-16 26 -16 36 -12 40 H-40 V12 C-26 14 -18 4 -22 -6 C-26 -16 -36 -16 -40 -12 Z"
    />
  )
}

/**
 * The "key metrics" artwork: circular badges with curved labels, linked by swooshing ribbons and
 * puzzle pieces (everyone's act fits together), over a grey silhouette of Kenya.
 */
export function MetricBubbles({ metrics, className }: { metrics: Metric[]; className?: string }) {
  const h = Number(KENYA_VIEWBOX.split(" ")[3])
  return (
    <svg viewBox="0 0 1100 720" className={cn("h-auto w-full", className)} role="img" aria-label={metrics.map((m) => `${m.top} ${m.value} ${m.bottom}`).join(", ")}>
      <defs>
        <linearGradient id="ribbon-a" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f5b301" />
          <stop offset="0.5" stopColor="#f08a24" />
          <stop offset="1" stopColor="#c0392b" />
        </linearGradient>
        <linearGradient id="ribbon-b" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#2e8b34" />
          <stop offset="0.5" stopColor="#7cc242" />
          <stop offset="1" stopColor="#f5b301" />
        </linearGradient>
        <linearGradient id="ribbon-c" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#1a7fb8" />
          <stop offset="1" stopColor="#7c4dbe" />
        </linearGradient>
      </defs>

      {/* Kenya in grey, behind everything */}
      <g transform={`translate(560 40) scale(${620 / h})`} opacity="0.55">
        {COUNTY_SHAPES.map((c) => <path key={c.name} d={c.d} fill="#e2e5ea" stroke="#e2e5ea" strokeWidth={1.5} />)}
      </g>

      {/* Ribbons linking the badges */}
      <path d="M380 240 C520 300 470 80 640 60 C760 50 800 160 840 170" fill="none" stroke="url(#ribbon-a)" strokeWidth="30" strokeLinecap="round" opacity="0.92" />
      <path d="M300 410 C340 330 420 330 470 380 C540 450 600 470 640 480" fill="none" stroke="url(#ribbon-b)" strokeWidth="34" strokeLinecap="round" opacity="0.9" />
      <path d="M760 470 C830 430 860 380 870 330" fill="none" stroke="url(#ribbon-c)" strokeWidth="24" strokeLinecap="round" opacity="0.9" />
      <path d="M940 330 C1000 420 980 520 900 600" fill="none" stroke="url(#ribbon-a)" strokeWidth="20" strokeLinecap="round" opacity="0.75" />

      <Puzzle x={1000} y={120} fill="#7c4dbe" rotate={14} />
      <Puzzle x={110} y={640} fill="#1f6f9f" rotate={-12} scale={1.1} />
      <Puzzle x={560} y={360} fill="#f5b301" rotate={24} scale={0.55} />

      {metrics.slice(0, 4).map((m, i) => {
        const b = BUBBLES[i]
        const dark = b.fill === "#f2e53b" || b.fill === "#7cc242"
        const ink = dark ? "#0f2f57" : "#ffffff"
        const id = `metric-${i}`
        return (
          <g key={id} transform={`translate(${b.x} ${b.y}) rotate(${b.tilt})`}>
            <circle r={R + 16} fill="none" stroke="#c8ccd3" strokeWidth="1.5" />
            <circle r={R + 6} fill="#ffffff" stroke="#9aa4b1" strokeWidth="1" />
            <circle r={R} fill={b.fill} />
            <ellipse cx={-28} cy={-40} rx={46} ry={22} fill="#ffffff" opacity="0.18" transform="rotate(-25)" />
            <path id={`${id}-top`} d={arc(R - 30, true)} fill="none" />
            <path id={`${id}-bottom`} d={arc(R - 18, false)} fill="none" />
            <text className="font-display" fontWeight={700} fontSize={22} letterSpacing="1.5" fill={ink}>
              <textPath href={`#${id}-top`} startOffset="50%" textAnchor="middle">{m.top.toUpperCase()}</textPath>
            </text>
            <text className="font-display" y={14} textAnchor="middle" fontWeight={600} fontSize={m.value.length > 5 ? 34 : 46} fill={ink}>{m.value}</text>
            <text className="font-display" fontWeight={700} fontSize={20} letterSpacing="1.5" fill={ink}>
              <textPath href={`#${id}-bottom`} startOffset="50%" textAnchor="middle">{m.bottom.toUpperCase()}</textPath>
            </text>
          </g>
        )
      })}
    </svg>
  )
}
