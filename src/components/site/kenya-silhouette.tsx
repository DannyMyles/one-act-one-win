import { COUNTY_SHAPES, KENYA_VIEWBOX } from "./kenya-shapes"

/** Kenya as a soft grey shape, for decoration behind sections. */
export function KenyaSilhouette({ className }: { className?: string }) {
  return (
    <svg viewBox={KENYA_VIEWBOX} aria-hidden className={className}>
      {COUNTY_SHAPES.map((c) => <path key={c.name} d={c.d} fill="#e2e5ea" stroke="#e2e5ea" strokeWidth={1.5} />)}
    </svg>
  )
}
