"use client"

import { useEffect, useState, useSyncExternalStore } from "react"
import { cn } from "@/lib/format"

function subscribe(onChange: () => void) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
  mq.addEventListener("change", onChange)
  return () => mq.removeEventListener("change", onChange)
}
const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches

/** Cycles calmly through a few words. Screen readers get the full list instead of the motion. */
export function RotatingWords({ words, interval = 2800, className }: { words: string[]; interval?: number; className?: string }) {
  const [i, setI] = useState(0)
  const still = useSyncExternalStore(subscribe, reduced, () => false)
  useEffect(() => {
    if (still) return
    const t = setInterval(() => setI((n) => (n + 1) % words.length), interval)
    return () => clearInterval(t)
  }, [still, words.length, interval])
  return (
    <span className={cn("relative inline-grid", className)}>
      <span className="sr-only">{words.join(", ")}</span>
      {words.map((w, n) => (
        <span
          key={w}
          aria-hidden
          className={cn(
            "col-start-1 row-start-1 whitespace-nowrap transition-all duration-500 ease-in-out",
            n === i ? "translate-y-0 opacity-100" : n === (i - 1 + words.length) % words.length ? "-translate-y-3 opacity-0" : "translate-y-3 opacity-0",
          )}
        >
          {w}
        </span>
      ))}
    </span>
  )
}
