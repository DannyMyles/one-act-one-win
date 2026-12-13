import { COUNTY_SHAPES } from "./kenya-shapes"
import { cn } from "@/lib/format"

const LAKE = ["Homa Bay", "Kisii", "Migori"]

/** The bounding box of the lake-region counties, read from their outlines once. */
const BOX = (() => {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity
  for (const c of COUNTY_SHAPES.filter((s) => LAKE.includes(s.name))) {
    const nums = c.d.match(/-?\d+(\.\d+)?/g)!.map(Number)
    for (let i = 0; i < nums.length; i += 2) {
      minX = Math.min(minX, nums[i]); maxX = Math.max(maxX, nums[i])
      minY = Math.min(minY, nums[i + 1]); maxY = Math.max(maxY, nums[i + 1])
    }
  }
  const pad = 6
  return { x: minX - pad, y: minY - pad, w: maxX - minX + pad * 2, h: maxY - minY + pad * 2 }
})()

const NEAR = new Set(["Kisumu", "Siaya", "Narok", "Nyamira", "Bomet", "Kericho", "Busia", "Vihiga", "Kakamega"])

/**
 * The three lake-region counties are small at country scale, so this shows them magnified,
 * like the inset on a printed map.
 */
export function LakeInset({ className, active }: { className?: string; active?: string | null }) {
  return (
    <figure className={cn("border border-line bg-white p-2 shadow-[0_18px_40px_-20px_rgba(15,47,87,.45)]", className)}>
      <svg viewBox={`${BOX.x} ${BOX.y} ${BOX.w} ${BOX.h}`} className="h-auto w-full" role="img" aria-label="Homa Bay, Kisii and Migori counties, magnified">
        {COUNTY_SHAPES.filter((c) => NEAR.has(c.name)).map((c) => (
          <path key={c.name} d={c.d} fill="#e3ebe0" stroke="#fff" strokeWidth={0.5} />
        ))}
        {COUNTY_SHAPES.filter((c) => LAKE.includes(c.name)).map((c) => (
          <g key={c.name} opacity={active && active !== c.name ? 0.5 : 1}>
            <path d={c.d} fill={active === c.name ? "#236b28" : "#2e8b34"} stroke="#fff" strokeWidth={0.6} />
            <text x={c.cx} y={c.cy} textAnchor="middle" dominantBaseline="middle" fontSize={BOX.w / 19} fontWeight={800} fill="#0f2f57" paintOrder="stroke" stroke="#fff" strokeWidth={BOX.w / 90} className="font-display">
              {c.name}
            </text>
          </g>
        ))}
      </svg>
      <figcaption className="px-1 pt-1.5 text-[0.6875rem] font-bold uppercase tracking-wider text-muted">Lake region, magnified</figcaption>
    </figure>
  )
}
