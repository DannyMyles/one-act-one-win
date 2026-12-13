import { COUNTY_SHAPES, KENYA_VIEWBOX } from "./kenya-shapes"
import { cn } from "@/lib/format"

// Soft tints of the logo's colours, used as a mosaic for the counties we don't work in.
const MOSAIC = ["#dcefd2", "#cfe6f5", "#fdeec2", "#e2e8f1", "#c6e3b4", "#b9daf0", "#f9e3a3", "#d6e9cd"]

// Room around the country so labels that sit outside it (Homa Bay, Migori, Mombasa) are never clipped.
const [, , VB_W, VB_H] = KENYA_VIEWBOX.split(" ").map(Number)
const PADDED_VIEWBOX = `-90 -12 ${VB_W + 110} ${VB_H + 30}`

const LABEL_OFFSET: Record<string, [number, number, "start" | "end"]> = {
  Nairobi: [12, 5, "start"],
  Mombasa: [-12, 5, "end"],
  Kisii: [11, -4, "start"],
  "Homa Bay": [-12, -8, "end"],
  Migori: [-10, 16, "end"],
}

export function KenyaMap({
  className,
  labels = true,
  mosaic = true,
  active,
  title = "Map of Kenya showing the five counties where the Foundation works",
}: {
  className?: string
  labels?: boolean
  mosaic?: boolean
  active?: string | null
  title?: string
}) {
  return (
    <svg viewBox={PADDED_VIEWBOX} role="img" aria-label={title} className={cn("h-auto w-full overflow-visible", className)}>
      <title>{title}</title>
      {COUNTY_SHAPES.filter((c) => !c.focus).map((c, i) => (
        <path key={c.name} d={c.d} fill={mosaic ? MOSAIC[(i * 5) % MOSAIC.length] : "#e3ebe0"} stroke="#fff" strokeWidth={1.2} />
      ))}
      {COUNTY_SHAPES.filter((c) => c.focus).map((c) => (
        <path
          key={c.name}
          d={c.d}
          fill={c.name === "Nairobi" ? "#0f2f57" : "#2e8b34"}
          stroke="#fff"
          strokeWidth={1.6}
          opacity={active && active !== c.name ? 0.45 : 1}
        />
      ))}
      {labels &&
        COUNTY_SHAPES.filter((c) => c.focus).map((c) => {
          const [dx, dy, anchor] = LABEL_OFFSET[c.name] ?? [10, 4, "start"]
          const on = !active || active === c.name
          return (
            <g key={`${c.name}-pin`} opacity={on ? 1 : 0.5}>
              <circle cx={c.cx} cy={c.cy} r={active === c.name ? 9 : 6} fill="#f5b301" stroke="#fff" strokeWidth={2.5} />
              <text
                x={c.cx + dx}
                y={c.cy + dy}
                textAnchor={anchor}
                className="font-display"
                fontWeight={800}
                fontSize={16}
                fill="#0f2f57"
                paintOrder="stroke"
                stroke="#fff"
                strokeWidth={4}
              >
                {c.name}
              </text>
            </g>
          )
        })}
    </svg>
  )
}
