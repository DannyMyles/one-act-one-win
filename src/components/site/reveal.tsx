"use client"

import { useEffect, useRef, useState } from "react"
import { cn } from "@/lib/format"

type Effect = "up" | "left" | "right" | "zoom" | "fade"

const HIDDEN: Record<Effect, string> = {
  up: "translate-y-8 opacity-0",
  left: "-translate-x-10 opacity-0",
  right: "translate-x-10 opacity-0",
  zoom: "scale-95 opacity-0",
  fade: "opacity-0",
}

/**
 * Fades and moves its content into view the first time it scrolls into sight. People who ask
 * their device for reduced motion see everything in place straight away (see globals.css).
 */
export function Reveal({
  children,
  effect = "up",
  delay = 0,
  className,
  as: Tag = "div",
}: {
  children: React.ReactNode
  effect?: Effect
  delay?: number
  className?: string
  as?: "div" | "section" | "li" | "article"
}) {
  const ref = useRef<HTMLElement>(null)
  const [shown, setShown] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setShown(true)
          io.disconnect()
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return (
    <Tag
      ref={ref as never}
      style={{ transitionDelay: shown ? `${delay}ms` : "0ms" }}
      className={cn("reveal transition-all duration-700 ease-[cubic-bezier(.2,.7,.2,1)]", shown ? "translate-x-0 translate-y-0 scale-100 opacity-100" : HIDDEN[effect], className)}
    >
      {children}
    </Tag>
  )
}
