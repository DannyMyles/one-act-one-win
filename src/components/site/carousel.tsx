"use client"

import { useEffect, useRef, useState } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"

/**
 * A row of cards that slides sideways: arrows on desktop, swipe on phones, snapping to each card.
 */
export function Carousel({ children, label, itemClassName = "w-[86%] sm:w-[46%] lg:w-[31.5%]" }: { children: React.ReactNode[]; label: string; itemClassName?: string }) {
  const track = useRef<HTMLDivElement>(null)
  const [edges, setEdges] = useState({ start: true, end: false })

  const update = () => {
    const el = track.current
    if (!el) return
    setEdges({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 8 })
  }
  useEffect(() => {
    update()
    window.addEventListener("resize", update)
    return () => window.removeEventListener("resize", update)
  }, [])

  const move = (dir: 1 | -1) => {
    const el = track.current
    if (!el) return
    const card = el.querySelector<HTMLElement>("[data-slide]")
    el.scrollBy({ left: dir * ((card?.offsetWidth ?? el.clientWidth) + 32), behavior: "smooth" })
  }

  return (
    <div className="relative" aria-roledescription="carousel" aria-label={label}>
      <div className="mb-6 flex justify-end gap-2">
        <button type="button" onClick={() => move(-1)} disabled={edges.start} aria-label="Previous" className="flex h-12 w-12 items-center justify-center border-2 border-navy text-navy transition-colors hover:bg-navy hover:text-white disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-navy"><ChevronLeft size={22} /></button>
        <button type="button" onClick={() => move(1)} disabled={edges.end} aria-label="Next" className="flex h-12 w-12 items-center justify-center bg-navy text-white transition-colors hover:bg-green disabled:opacity-30"><ChevronRight size={22} /></button>
      </div>
      <div ref={track} onScroll={update} className="-mx-5 flex snap-x snap-mandatory gap-8 overflow-x-auto scroll-smooth px-5 pb-6 [scrollbar-width:none] sm:-mx-8 sm:px-8 lg:-mx-12 lg:px-12 [&::-webkit-scrollbar]:hidden">
        {children.map((child, i) => (
          <div key={i} data-slide className={`shrink-0 snap-start ${itemClassName}`}>{child}</div>
        ))}
      </div>
    </div>
  )
}
