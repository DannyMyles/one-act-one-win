"use client"

import { useRef, useState } from "react"
import { Minus, Plus, RotateCcw, Search } from "lucide-react"
import { cn } from "@/lib/format"

const MIN = 1
const MAX = 5
const STEP = 0.75

/** Where the lake-region counties sit on the map, as fractions of its width and height. */
const LAKE = { x: 0.22, y: 0.55, scale: 3 }

interface View {
  scale: number
  /** Translation as a fraction of the map's own size. */
  x: number
  y: number
}

function clamp(view: View): View {
  const scale = Math.min(MAX, Math.max(MIN, view.scale))
  // Keep the map mostly in the frame, with a little room past the edge for labels near it.
  const edge = scale > 1 ? 0.12 : 0
  const min = 1 - scale - edge
  return { scale, x: Math.min(edge, Math.max(min, view.x)), y: Math.min(edge, Math.max(min, view.y)) }
}

/** Zoom about a point given as fractions of the frame (0.5, 0.5 is the centre). */
function zoomAt(view: View, scale: number, fx = 0.5, fy = 0.5): View {
  const next = Math.min(MAX, Math.max(MIN, scale))
  const mx = (fx - view.x) / view.scale
  const my = (fy - view.y) / view.scale
  return clamp({ scale: next, x: fx - mx * next, y: fy - my * next })
}

/**
 * Zoom and pan for the Kenya map: buttons, a jump to the lake region, drag to move and
 * double-click to zoom in. The mouse wheel is left alone so the page still scrolls.
 */
export function ZoomPan({ children, className, label = "Map of Kenya", overlay }: { children: React.ReactNode; className?: string; label?: string; overlay?: React.ReactNode }) {
  const [view, setView] = useState<View>({ scale: 1, x: 0, y: 0 })
  const frame = useRef<HTMLDivElement>(null)
  const drag = useRef<{ px: number; py: number; x: number; y: number } | null>(null)
  const [dragging, setDragging] = useState(false)

  const onPointerDown = (e: React.PointerEvent) => {
    if (view.scale === 1) return
    drag.current = { px: e.clientX, py: e.clientY, x: view.x, y: view.y }
    setDragging(true)
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current
    const box = frame.current?.getBoundingClientRect()
    if (!d || !box) return
    setView((v) => clamp({ ...v, x: d.x + (e.clientX - d.px) / box.width, y: d.y + (e.clientY - d.py) / box.height }))
  }
  const onPointerUp = () => { drag.current = null; setDragging(false) }
  const onDoubleClick = (e: React.MouseEvent) => {
    const box = frame.current?.getBoundingClientRect()
    if (!box) return
    setView((v) => zoomAt(v, v.scale + STEP * 1.5, (e.clientX - box.left) / box.width, (e.clientY - box.top) / box.height))
  }

  const zoomed = view.scale > 1
  return (
    <div className={cn("relative", className)}>
      <div
        ref={frame}
        role="img"
        aria-label={`${label}${zoomed ? `, zoomed ${view.scale.toFixed(1)} times` : ""}`}
        className={cn("relative overflow-hidden touch-none select-none", zoomed ? "cursor-grab active:cursor-grabbing" : "cursor-zoom-in")}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onDoubleClick={onDoubleClick}
      >
        <div
          className="origin-top-left transition-transform duration-300 ease-out"
          style={{ transform: `translate(${view.x * 100}%, ${view.y * 100}%) scale(${view.scale})`, transitionDuration: dragging ? "0ms" : undefined }}
        >
          {children}
        </div>
      </div>

      <div className="absolute bottom-2 left-2 z-10 flex flex-col bg-white shadow-[0_8px_24px_-10px_rgba(15,47,87,.45)]" role="group" aria-label="Map zoom">
        <button type="button" onClick={() => setView((v) => zoomAt(v, v.scale + STEP))} disabled={view.scale >= MAX} aria-label="Zoom in" className="flex h-10 w-10 items-center justify-center border-b border-line text-navy hover:bg-mint disabled:opacity-40"><Plus size={18} /></button>
        <button type="button" onClick={() => setView((v) => zoomAt(v, v.scale - STEP))} disabled={!zoomed} aria-label="Zoom out" className="flex h-10 w-10 items-center justify-center border-b border-line text-navy hover:bg-mint disabled:opacity-40"><Minus size={18} /></button>
        <button type="button" onClick={() => setView({ scale: 1, x: 0, y: 0 })} disabled={!zoomed} aria-label="Reset zoom" className="flex h-10 w-10 items-center justify-center text-navy hover:bg-mint disabled:opacity-40"><RotateCcw size={16} /></button>
      </div>
      <button
        type="button"
        onClick={() => setView(clamp({ scale: LAKE.scale, x: 0.5 - LAKE.x * LAKE.scale, y: 0.5 - LAKE.y * LAKE.scale }))}
        className="absolute bottom-2 right-2 z-10 flex items-center gap-1.5 bg-navy px-3 py-2 font-display text-xs font-bold text-white shadow hover:bg-navy-2"
      >
        <Search size={14} /> Zoom to the lake region
      </button>
      {!zoomed && overlay}
      {zoomed && <p className="pointer-events-none absolute left-1/2 top-2 z-10 -translate-x-1/2 bg-white/90 px-2 py-1 text-[0.7rem] font-semibold text-muted">Drag to move</p>}
    </div>
  )
}
