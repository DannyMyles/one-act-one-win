"use client"

import { useEffect, useState } from "react"
import { createPortal } from "react-dom"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Heart, Mail, Menu, Phone, Search, ShieldCheck, Smartphone, X } from "lucide-react"
import { Logo } from "./logo"
import { cn } from "@/lib/format"

export const NAV = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/our-work", label: "Our Work" },
  { href: "/where-we-work", label: "Where We Work" },
  { href: "/get-involved", label: "Get Involved" },
  { href: "/news", label: "News" },
  { href: "/contact", label: "Contact" },
]

export function Header({ registration, email, phone }: { registration: string; email?: string | null; phone?: string | null }) {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : ""
  }, [open])

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href))

  return (
    <>
    <div className="hidden bg-navy text-[0.7812rem] text-white/80 lg:block">
      <div className="container-x flex h-10 items-center justify-between">
        <span className="flex items-center gap-2"><ShieldCheck size={14} className="text-lime" /> Registered NGO in Kenya · Cert. No. {registration}</span>
        <span className="flex items-center gap-6">
          {phone && <a href={`tel:${phone}`} className="flex items-center gap-1.5 hover:text-white"><Phone size={13} /> {phone}</a>}
          {email && <a href={`mailto:${email}`} className="flex items-center gap-1.5 hover:text-white"><Mail size={13} /> {email}</a>}
          <Link href="/get-involved" className="font-semibold text-lime hover:text-white">Volunteer with us →</Link>
        </span>
      </div>
    </div>
    <header className={cn("sticky top-0 z-40 bg-white/95 backdrop-blur transition-shadow", scrolled && "shadow-[0_6px_24px_-12px_rgba(15,47,87,.25)]")}>
      <div className="container-x flex h-20 items-center justify-between gap-6">
        <Logo />
        <nav aria-label="Main" className="hidden items-center gap-7 lg:flex">
          {NAV.filter((item) => item.href !== "/").map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className={cn("relative py-2 text-[0.9062rem] font-semibold text-ink transition-colors hover:text-green", isActive(item.href) && "text-green")}
            >
              {item.label}
              {isActive(item.href) && <span className="absolute inset-x-0 -bottom-0.5 h-[3px] bg-lime" />}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          <Link href="/search" className="p-2 text-navy hover:text-green" aria-label="Search the website" title="Search">
            <Search size={20} />
          </Link>
          <Link href="/donate" className="btn-gold hidden sm:inline-flex">
            <Heart size={16} /> Donate
          </Link>
          <button type="button" className="p-2 text-navy lg:hidden" onClick={() => setOpen(true)} aria-label="Open menu" aria-expanded={open}>
            <Menu size={28} />
          </button>
        </div>
      </div>

      {/* Rendered into <body>: the header's backdrop blur would otherwise trap this "fixed" panel inside the
          80px header, leaving the links invisible below it. */}
      {open && createPortal(
        <div className="fixed inset-0 z-50 flex flex-col bg-navy text-white lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="container-x flex h-20 items-center justify-between">
            <Logo light />
            <button type="button" onClick={() => setOpen(false)} aria-label="Close menu" className="p-2">
              <X size={30} />
            </button>
          </div>
          <nav aria-label="Main" className="container-x mt-4 flex-1 overflow-y-auto">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={cn("flex items-center justify-between border-b border-white/10 py-4 font-display text-xl font-bold", isActive(item.href) && "text-lime")}
              >
                {item.label}
              </Link>
            ))}
            <Link href="/donate" onClick={() => setOpen(false)} className="btn-gold mt-8 w-full">
              <Smartphone size={16} /> Donate via M-Pesa
            </Link>
            <p className="mt-6 pb-10 text-center text-xs text-white/60">Registered NGO · Cert. No. {registration}</p>
          </nav>
        </div>,
        document.body,
      )}
    </header>
    </>
  )
}

/** On phones, giving stays one tap away at the bottom of every page. */
export function MobileDonateBar() {
  const pathname = usePathname()
  if (pathname.startsWith("/donate")) return null
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white p-3 shadow-[0_-8px_24px_-12px_rgba(0,0,0,.2)] sm:hidden">
      <Link href="/donate" className="btn-gold w-full">
        <Smartphone size={16} /> Donate via M-Pesa
      </Link>
    </div>
  )
}

/** Shown for a moment while the header learns which page it's on. Same size, so nothing shifts. */
export function HeaderFallback() {
  return (
    <>
    <div className="hidden h-10 bg-navy lg:block" />
    <header className="sticky top-0 z-40 bg-white/95">
      <div className="container-x flex h-20 items-center justify-between gap-6">
        <Logo />
        <nav aria-label="Main" className="hidden items-center gap-7 lg:flex">
          {NAV.filter((item) => item.href !== "/").map((item) => (
            <Link key={item.href} href={item.href} className="py-2 text-[0.9062rem] font-semibold text-ink">{item.label}</Link>
          ))}
        </nav>
        <Link href="/donate" className="btn-gold hidden sm:inline-flex"><Heart size={16} /> Donate</Link>
      </div>
    </header>
    </>
  )
}
