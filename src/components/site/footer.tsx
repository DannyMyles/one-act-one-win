import Link from "next/link"
import { Mail, MapPin, Phone, ShieldCheck } from "lucide-react"
import { FacebookIcon, InstagramIcon } from "./brand-icons"
import { Logo } from "./logo"
import { Newsletter } from "./newsletter"
import { WhatsAppIcon } from "./whatsapp"
import type { SiteInfo } from "@/lib/types"

const COLUMNS = [
  {
    title: "About",
    links: [
      ["/about", "About us"],
      ["/our-work", "Our work"],
      ["/where-we-work", "Where we work"],
      ["/about#governance", "Governance"],
      ["/news", "News & stories"],
    ],
  },
  {
    title: "Take action",
    links: [
      ["/donate", "Donate"],
      ["/get-involved", "Volunteer"],
      ["/partner", "Partner with us"],
      ["/faq", "Questions & answers"],
      ["/contact", "Contact us"],
    ],
  },
  {
    title: "Policies",
    links: [
      ["/privacy", "Privacy policy"],
      ["/terms", "Terms of use"],
      ["/cookies", "Cookie policy"],
      ["/safeguarding", "Safeguarding"],
    ],
  },
] as const

export function Footer({ site }: { site: SiteInfo }) {
  const c = site.contact
  const socials = [
    site.social.facebook && { href: site.social.facebook, label: "Facebook", icon: <FacebookIcon /> },
    site.social.instagram && { href: site.social.instagram, label: "Instagram", icon: <InstagramIcon /> },
    site.social.x && { href: site.social.x, label: "X", icon: <span className="text-sm font-bold">X</span> },
    site.social.tiktok && { href: site.social.tiktok, label: "TikTok", icon: <span className="text-xs font-bold">TikTok</span> },
  ].filter(Boolean) as { href: string; label: string; icon: React.ReactNode }[]

  return (
    <footer className="mt-auto bg-navy pb-24 text-[#c9d4e3] sm:pb-0">
      {/* Newsletter strip */}
      <div className="border-b border-white/10 bg-navy-2/60">
        <div className="container-x grid items-center gap-8 py-10 lg:grid-cols-[1fr_1.15fr]">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-lime">Newsletter</p>
            <p className="mt-2 font-display text-2xl font-bold text-white sm:text-3xl">Stories from the field, once a month.</p>
            <p className="mt-1 text-sm">No spam. Unsubscribe any time.</p>
          </div>
          <Newsletter light />
        </div>
      </div>

      <div className="container-x grid gap-12 py-16 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr_1.3fr]">
        <div>
          <Logo light size={64} />
          <p className="mt-6 max-w-xs leading-7">Healthier lives for vulnerable communities across Kenya.</p>
          <p className="mt-4 font-display font-semibold italic text-lime">{site.tagline}</p>
          <p className="mt-6 inline-flex items-center gap-2 border border-white/15 px-3 py-2 text-xs">
            <ShieldCheck size={16} className="text-lime" /> Registered NGO · {site.registration_number}
          </p>
        </div>

        {COLUMNS.map((col) => (
          <nav key={col.title} aria-label={col.title}>
            <h2 className="mb-5 text-sm font-bold uppercase tracking-[0.15em] text-white">{col.title}</h2>
            <ul className="space-y-3">
              {col.links.map(([href, label]) => (
                <li key={href}><Link href={href} className="transition-colors hover:text-lime">{label}</Link></li>
              ))}
            </ul>
          </nav>
        ))}

        <div>
          <h2 className="mb-5 text-sm font-bold uppercase tracking-[0.15em] text-white">Get in touch</h2>
          {c.whatsapp && (
            <a href={`https://wa.me/${c.whatsapp}`} target="_blank" rel="noopener noreferrer" className="btn mb-5 w-full bg-[#25d366] text-white hover:bg-[#1ebe5a]">
              <WhatsAppIcon size={20} /> Chat on WhatsApp
            </a>
          )}
          <ul className="space-y-3">
            {c.email && <li className="flex gap-3"><Mail size={18} className="mt-1 shrink-0 text-lime" /><a href={`mailto:${c.email}`} className="break-all hover:text-lime">{c.email}</a></li>}
            {c.phone && <li className="flex gap-3"><Phone size={18} className="mt-1 shrink-0 text-lime" /><a href={`tel:${c.phone}`} className="hover:text-lime">{c.phone}</a></li>}
            {c.address && <li className="flex gap-3"><MapPin size={18} className="mt-1 shrink-0 text-lime" /><span>{c.address}</span></li>}
          </ul>
          {socials.length > 0 && (
            <div className="mt-6 flex gap-2.5">
              {socials.map((s) => (
                <a key={s.label} href={s.href} aria-label={s.label} target="_blank" rel="noopener noreferrer" className="flex h-10 min-w-10 items-center justify-center bg-white/10 px-2.5 text-white hover:bg-lime hover:text-navy">
                  {s.icon}
                </a>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-x flex flex-col gap-3 py-6 text-sm sm:flex-row sm:items-center sm:justify-between sm:pr-24">
          <span>© {site.name}. All rights reserved.</span>
          <span className="flex flex-wrap gap-x-6 gap-y-2">
            <Link href="/privacy" className="hover:text-lime">Privacy</Link>
            <Link href="/terms" className="hover:text-lime">Terms</Link>
            <Link href="/cookies" className="hover:text-lime">Cookies</Link>
            <Link href="/safeguarding" className="hover:text-lime">Safeguarding</Link>
          </span>
        </div>
      </div>
    </footer>
  )
}
