"use client"

import { useEffect, useState, useSyncExternalStore } from "react"
import Image from "next/image"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  BookOpen, Briefcase, ChartColumn, ChevronDown, Globe, HandHeart, History, Newspaper, FileLock2, HeartHandshake, Printer, ExternalLink, FileText, HandCoins, Inbox, LayoutDashboard, LogOut, Mail, MapPin, Menu,
  Repeat, Settings, ShieldCheck, Sparkles, UserCog, Users, X,
} from "lucide-react"
import { logout } from "@/lib/actions/admin"
import type { Me } from "@/lib/types"
import { cn } from "@/lib/format"

type Item = { href: string; label: string; icon: React.ElementType; can?: keyof Me["can"]; count?: string }

const DASHBOARD: Item = { href: "/admin", label: "Dashboard", icon: LayoutDashboard }

const GROUPS: { title: string; icon: React.ElementType; items: Item[] }[] = [
  {
    title: "Giving & people",
    icon: HandHeart,
    items: [
      { href: "/admin/donations", label: "Donations", icon: HandCoins, can: "donations" },
      { href: "/admin/donors", label: "Donors", icon: HeartHandshake, can: "donations" },
      { href: "/admin/monthly", label: "Monthly gifts", icon: Repeat, can: "donations" },
      { href: "/admin/volunteers", label: "Volunteers", icon: Users, can: "volunteers", count: "volunteers" },
      { href: "/admin/enquiries", label: "Enquiries", icon: Inbox, can: "enquiries", count: "enquiries" },
      { href: "/admin/subscribers", label: "Subscribers", icon: Mail, can: "subscribers" },
      { href: "/admin/newsletters", label: "Newsletters", icon: Newspaper, can: "subscribers" },
    ],
  },
  {
    title: "Website",
    icon: Globe,
    items: [
      { href: "/admin/content/stories", label: "News & stories", icon: BookOpen, can: "content" },
      { href: "/admin/content/programs", label: "Programs", icon: Sparkles, can: "content" },
      { href: "/admin/content/counties", label: "Counties", icon: MapPin, can: "content" },
      { href: "/admin/content/team", label: "Board & team", icon: UserCog, can: "content" },
      { href: "/admin/content/documents", label: "Reports & documents", icon: FileText, can: "content" },
      { href: "/admin/content/roles", label: "Volunteer roles", icon: Briefcase, can: "roles" },
    ],
  },
  {
    title: "Admin",
    icon: Settings,
    items: [
      { href: "/admin/insights", label: "Giving insights", icon: ChartColumn, can: "donations" },
      { href: "/admin/report", label: "Board report", icon: Printer, can: "settings" },
      { href: "/admin/activity", label: "Activity", icon: History, can: "settings" },
      { href: "/admin/privacy", label: "Data requests", icon: FileLock2, can: "settings" },
      { href: "/admin/team", label: "Users & roles", icon: ShieldCheck, can: "team" },
      { href: "/admin/settings", label: "Site & payments", icon: Settings, can: "settings" },
    ],
  },
]
const ALL_ITEMS = [DASHBOARD, ...GROUPS.flatMap((g) => g.items)]

// Which groups the person has opened, remembered in this browser. Read after hydration ("" on the server).
const OPEN_KEY = "oaow_nav_open"
const OPEN_EVENT = "oaow:nav"
const readOpen = () => localStorage.getItem(OPEN_KEY) ?? ""
const subscribeOpen = (cb: () => void) => { window.addEventListener(OPEN_EVENT, cb); return () => window.removeEventListener(OPEN_EVENT, cb) }
function toggleOpen(title: string) {
  const open = new Set(readOpen().split("|").filter(Boolean))
  if (open.has(title)) open.delete(title)
  else open.add(title)
  localStorage.setItem(OPEN_KEY, [...open].join("|"))
  window.dispatchEvent(new Event(OPEN_EVENT))
}

function CountBadge({ n, label }: { n: number; label: string }) {
  return (
    <span className="min-w-6 rounded-full bg-gold px-1.5 py-0.5 text-center text-[0.6875rem] font-bold leading-4 text-navy" aria-label={`${n} new`} title={label}>
      {n > 99 ? "99+" : n}
    </span>
  )
}

export function AdminShell({ me, counts: initialCounts = {}, children }: { me: Me; counts?: Record<string, number>; children: React.ReactNode }) {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const router = useRouter()
  const mustSetUp = me.two_step.required && !me.two_step.enabled
  // The server refuses everything else until it's set up; this just takes them straight there.
  useEffect(() => {
    if (mustSetUp && !pathname.startsWith("/admin/account")) router.replace("/admin/account")
  }, [mustSetUp, pathname, router])
  const [counts, setCounts] = useState(initialCounts)
  // The layout isn't re-rendered when moving between pages, so the counts are refreshed here.
  useEffect(() => {
    let live = true
    const load = () => fetch("/admin/counts", { cache: "no-store" }).then((r) => (r.ok ? r.json() : null)).then((c) => { if (live && c) setCounts(c) }).catch(() => {})
    load()
    const timer = setInterval(load, 60_000)
    return () => { live = false; clearInterval(timer) }
  }, [pathname])
  // After a save the server sends fresh counts with the page; use them straight away.
  const [seen, setSeen] = useState(initialCounts)
  if (seen !== initialCounts) {
    setSeen(initialCounts)
    setCounts(initialCounts)
  }
  const visible = (item: Item) => !item.can || me.can[item.can]
  const waiting = ALL_ITEMS.filter((i) => i.count && visible(i)).reduce((sum, i) => sum + (counts[i.count!] ?? 0), 0)
  const active = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href))
  const section = ALL_ITEMS.filter((i) => active(i.href)).sort((a, b) => b.href.length - a.href.length)[0]?.label ?? (pathname.startsWith("/admin/account") ? "Your account" : "Dashboard")
  const opened = new Set(useSyncExternalStore(subscribeOpen, readOpen, () => "").split("|").filter(Boolean))
  const link = (item: Item, nested = false) => (
    <Link key={item.href} href={item.href} onClick={() => setOpen(false)}
      className={cn("relative mb-0.5 flex items-center gap-3 py-2 pr-3 text-sm transition-colors", nested ? "pl-5" : "px-3", active(item.href) ? "bg-[linear-gradient(90deg,rgba(124,194,66,.22),rgba(255,255,255,.06))] font-semibold text-white before:absolute before:inset-y-1.5 before:left-0 before:w-1 before:bg-lime" : "text-[#c9d4e3] hover:bg-white/5 hover:text-white")}>
      <item.icon size={nested ? 17 : 18} /> <span className="flex-1">{item.label}</span>
      {item.count && counts[item.count] ? <CountBadge n={counts[item.count]} label={`${counts[item.count]} new, waiting for a reply`} /> : null}
    </Link>
  )
  const nav = (
    <nav className="flex-1 overflow-y-auto px-3 pb-6" aria-label="Admin">
      <div className="mt-2">{link(DASHBOARD)}</div>
      {GROUPS.map((group) => {
        const items = group.items.filter(visible)
        if (!items.length) return null
        const here = items.some((i) => active(i.href))
        const isOpen = here || opened.has(group.title)
        const inside = items.filter((i) => i.count).reduce((sum, i) => sum + (counts[i.count!] ?? 0), 0)
        const id = `nav-${group.title.replace(/\W+/g, "-").toLowerCase()}`
        return (
          <div key={group.title} className="mt-3">
            <button type="button" onClick={() => !here && toggleOpen(group.title)} aria-expanded={isOpen} aria-controls={id}
              className={cn("flex w-full items-center gap-3 whitespace-nowrap px-3 py-2 text-left text-[0.6875rem] font-bold uppercase tracking-[0.12em]", here ? "cursor-default text-lime" : "text-[#9fb0c6] hover:text-white")}>
              <group.icon size={15} /> <span className="flex-1">{group.title}</span>
              {!isOpen && inside > 0 && <CountBadge n={inside} label={`${inside} new inside`} />}
              {!here && <ChevronDown size={15} className={cn("transition-transform", isOpen && "rotate-180")} />}
            </button>
            {isOpen && <div id={id} className="mt-0.5">{items.map((item) => link(item, true))}</div>}
          </div>
        )
      })}
    </nav>
  )
  const brand = (
    <Link href="/admin" className="flex items-center gap-3 px-6 py-5">
      <span className="rounded-full bg-white p-0.5"><Image src="/logo.png" alt="" width={40} height={40} /></span>
      <span className="font-display text-sm font-extrabold text-white">OAOW Admin<span className="block text-[0.625rem] tracking-[0.2em] text-lime">STAFF PORTAL</span></span>
    </Link>
  )
  return (
    <div className="font-ui flex min-h-dvh bg-[#f4f6f9] print:bg-white">
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col bg-navy lg:flex print:hidden">
        {brand}
        {nav}
        <Footer me={me} />
      </aside>
      {open && (
        <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true">
          <div className="flex w-72 flex-col bg-navy">
            <div className="flex items-center justify-between pr-3">{brand}<button onClick={() => setOpen(false)} className="p-2 text-white" aria-label="Close menu"><X /></button></div>
            {nav}
            <Footer me={me} />
          </div>
          <button className="flex-1 bg-black/40" aria-label="Close menu" onClick={() => setOpen(false)} />
        </div>
      )}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 print:hidden items-center justify-between border-b border-line bg-white/90 px-4 backdrop-blur sm:px-8">
          <button className="relative p-2 text-navy lg:hidden" onClick={() => setOpen(true)} aria-label={waiting ? `Open menu, ${waiting} new items` : "Open menu"}>
            <Menu />
            {waiting > 0 && <span aria-hidden className="absolute right-0.5 top-0.5 h-2.5 w-2.5 rounded-full bg-gold ring-2 ring-white" />}
          </button>
          <span className="hidden text-sm text-muted lg:block">One Act One Win Foundation <span className="mx-1.5 text-line">/</span> <b className="text-navy">{section}</b></span>
          <div className="flex items-center gap-3">
            <Link href="/" target="_blank" className="hidden items-center gap-1.5 text-sm font-semibold text-green sm:flex">View website <ExternalLink size={14} /></Link>
            <span aria-hidden className="hidden h-6 w-px bg-line sm:block" />
            <Link href="/admin/account" className="flex items-center gap-3 py-1 pl-1 pr-2 hover:bg-canvas" title="Your account">
              <Avatar me={me} className="h-9 w-9 bg-mint text-green" />
              <span className="hidden text-left leading-tight md:block">
                <span className="block text-sm font-semibold text-navy">{me.full_name}</span>
                <span className="block text-xs text-muted">{roleLabel(me)}</span>
              </span>
            </Link>
          </div>
        </header>
        <main className="w-full flex-1 p-4 sm:p-8 print:p-0">{children}</main>
      </div>
    </div>
  )
}

function initials(me: Me) {
  return (me.full_name || me.first_name || "?").split(" ").filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase()
}

function roleLabel(me: Me) {
  return me.roles.join(", ").replace(/OAOW /g, "") || "Staff"
}

function Avatar({ me, className }: { me: Me; className?: string }) {
  return <span className={cn("flex shrink-0 items-center justify-center rounded-full font-display text-sm font-extrabold", className)}>{initials(me)}</span>
}

function Footer({ me }: { me: Me }) {
  return (
    <div className="m-3 flex items-center gap-3 bg-white/5 p-3">
      <Avatar me={me} className="h-10 w-10 bg-lime text-navy" />
      <Link href="/admin/account" className="min-w-0 flex-1 hover:opacity-90">
        <p className="truncate text-sm font-semibold text-white">{me.full_name}</p>
        <p className="truncate text-xs text-[#9fb0c6]">{roleLabel(me)}</p>
      </Link>
      <form action={logout}>
        <button className="flex h-9 w-9 items-center justify-center text-[#c9d4e3] hover:bg-white/10 hover:text-white" title="Sign out" aria-label="Sign out"><LogOut size={17} /></button>
      </form>
    </div>
  )
}
