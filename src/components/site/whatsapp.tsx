"use client"

import { useState } from "react"
import { usePathname } from "next/navigation"
import { X } from "lucide-react"
import { cn } from "@/lib/format"

const TOPICS = [
  { label: "I’d like to donate", text: "Hello One Act One Win, I’d like to know more about donating." },
  { label: "I’d like to volunteer", text: "Hello One Act One Win, I’d like to volunteer." },
  { label: "Partnership or media", text: "Hello One Act One Win, I’m getting in touch about a partnership." },
  { label: "Something else", text: "Hello One Act One Win, " },
]

export function WhatsAppIcon({ size = 28 }: { size?: number }) {
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} fill="currentColor" aria-hidden>
      <path d="M16.04 3C9.05 3 3.4 8.65 3.4 15.63c0 2.23.58 4.41 1.69 6.33L3.3 28.5l6.72-1.76a12.6 12.6 0 0 0 6.02 1.53h.01c6.98 0 12.64-5.65 12.64-12.63C28.69 8.65 23.03 3 16.04 3zm0 23.13h-.01a10.5 10.5 0 0 1-5.35-1.47l-.38-.23-3.99 1.05 1.06-3.89-.25-.4a10.45 10.45 0 0 1-1.6-5.56c0-5.8 4.72-10.52 10.53-10.52 2.81 0 5.45 1.1 7.44 3.08a10.45 10.45 0 0 1 3.08 7.44c0 5.81-4.72 10.5-10.53 10.5zm5.77-7.87c-.32-.16-1.87-.92-2.16-1.03-.29-.1-.5-.16-.71.16-.21.32-.81 1.03-1 1.24-.18.21-.37.24-.68.08-.32-.16-1.34-.49-2.55-1.57-.94-.84-1.58-1.88-1.76-2.2-.18-.32-.02-.49.14-.65.14-.14.32-.37.48-.55.16-.18.21-.32.32-.53.1-.21.05-.4-.03-.55-.08-.16-.71-1.71-.97-2.34-.26-.62-.52-.53-.71-.54h-.61c-.21 0-.55.08-.84.4-.29.32-1.1 1.08-1.1 2.62 0 1.55 1.13 3.04 1.29 3.25.16.21 2.22 3.39 5.37 4.75.75.32 1.34.52 1.8.67.75.24 1.44.2 1.98.12.6-.09 1.87-.76 2.13-1.5.26-.74.26-1.37.18-1.5-.08-.13-.29-.21-.6-.37z" />
    </svg>
  )
}

/**
 * A floating WhatsApp chat button. Visitors pick a topic and WhatsApp opens with a message ready to
 * send. Only shown once a WhatsApp number is set in the admin portal.
 */
export function WhatsAppWidget({ number, name }: { number: string | null; name: string }) {
  const [open, setOpen] = useState(false)
  const [opened, setOpened] = useState(false)
  const pathname = usePathname()
  if (!number) return null
  const link = (text: string) => `https://wa.me/${number}?text=${encodeURIComponent(text)}`
  // On phones the Donate bar sits at the bottom, so the button rides above it there.
  const lifted = !pathname.startsWith("/donate")
  return (
    // The wrapper is as big as the (hidden) chat panel, so it must never catch clicks itself: only the
    // round button, and the panel while it's open, do. Otherwise it silently blocks forms underneath.
    <div className={cn("pointer-events-none fixed right-4 z-40 flex flex-col items-end gap-3 sm:right-6 sm:bottom-6", lifted ? "bottom-24" : "bottom-5")}>
      {/* Always in the page, so it can ease in and out rather than pop. */}
      <div
        role="dialog"
        aria-label="Chat with us on WhatsApp"
        aria-hidden={!open}
        inert={!open}
        className={cn(
          "w-[320px] max-w-[calc(100vw-2rem)] origin-bottom-right overflow-hidden bg-white shadow-[0_24px_60px_-20px_rgba(15,47,87,.55)] transition-all duration-300 ease-in-out",
          open ? "pointer-events-auto visible translate-y-0 scale-100 opacity-100" : "pointer-events-none invisible translate-y-4 scale-90 opacity-0",
        )}
      >
          <div className="flex items-center justify-between bg-[#075e54] px-5 py-4 text-white">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15"><WhatsAppIcon size={22} /></span>
              <span>
                <span className="block font-display font-bold">{name}</span>
                <span className="block text-xs text-white/80">We reply as soon as we can</span>
              </span>
            </div>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close chat" className="p-1 text-white/80 hover:text-white"><X size={20} /></button>
          </div>
          <div className="bg-[#efeae2] p-4">
            <p className="max-w-[85%] bg-white px-3.5 py-2.5 text-sm leading-6 text-ink shadow-sm">Hello! 👋 How can we help you today? Choose a topic to start a chat.</p>
          </div>
          <div className="grid gap-2 p-4">
            {TOPICS.map((t) => (
              <a key={t.label} href={link(t.text)} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between border border-line px-4 py-3 text-sm font-semibold text-navy hover:border-[#25d366] hover:bg-[#f0fbf3]">
                {t.label} <span className="text-[#25d366]">→</span>
              </a>
            ))}
          </div>
      </div>
      <button
        type="button"
        onClick={() => { setOpen((o) => !o); setOpened(true) }}
        aria-expanded={open}
        aria-label={open ? "Close WhatsApp chat" : "Chat with us on WhatsApp"}
        className="pointer-events-auto relative flex h-14 w-14 items-center justify-center rounded-full bg-[#25d366] text-white shadow-[0_12px_30px_-8px_rgba(37,211,102,.7)] transition-transform duration-300 ease-in-out hover:scale-110 active:scale-95"
      >
        {/* A soft pulse invites a first tap, and stops once the chat has been opened. */}
        {!opened && <span aria-hidden className="absolute inset-0 rounded-full bg-[#25d366] opacity-60 motion-safe:animate-ping" />}
        <span className={cn("absolute transition-all duration-300 ease-in-out", open ? "rotate-90 scale-50 opacity-0" : "rotate-0 scale-100 opacity-100")}><WhatsAppIcon size={30} /></span>
        <span className={cn("absolute transition-all duration-300 ease-in-out", open ? "rotate-0 scale-100 opacity-100" : "-rotate-90 scale-50 opacity-0")}><X size={26} /></span>
      </button>
    </div>
  )
}
