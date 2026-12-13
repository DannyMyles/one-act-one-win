import { Clock, Mail, MapPin, Phone } from "lucide-react"
import type { SiteInfo } from "@/lib/types"

/**
 * The head office on Google Maps, from the address in Settings. Embedding the map needs no API key.
 * Until a street address is entered, the map shows Nairobi.
 */
export function OfficeMap({ site }: { site: SiteInfo }) {
  const c = site.contact
  const query = c.address ? (c.address.toLowerCase().includes("kenya") ? c.address : `${c.address}, Kenya`) : "Nairobi, Kenya"
  const directions = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(query)}`
  return (
    <div className="grid overflow-hidden bg-white shadow-[0_30px_60px_-40px_rgba(15,47,87,.55)] lg:grid-cols-[1fr_1.6fr]">
      <div className="flex flex-col justify-center bg-navy p-8 text-white sm:p-10">
        <p className="text-xs font-bold uppercase tracking-[0.25em] text-lime">Head office</p>
        <h3 className="mt-2 text-2xl font-bold text-white">Visit or call us in Nairobi</h3>
        <ul className="mt-6 space-y-4 text-[0.95rem] text-white/85">
          <li className="flex gap-3"><MapPin size={20} className="mt-0.5 shrink-0 text-lime" /><span className="whitespace-pre-line">{c.address || "Nairobi, Kenya"}</span></li>
          {c.phone && <li className="flex gap-3"><Phone size={20} className="mt-0.5 shrink-0 text-lime" /><a href={`tel:${c.phone}`} className="hover:underline">{c.phone}</a></li>}
          {c.email && <li className="flex gap-3"><Mail size={20} className="mt-0.5 shrink-0 text-lime" /><a href={`mailto:${c.email}`} className="hover:underline">{c.email}</a></li>}
          {c.hours && <li className="flex gap-3"><Clock size={20} className="mt-0.5 shrink-0 text-lime" />{c.hours}</li>}
        </ul>
        <a href={directions} target="_blank" rel="noopener noreferrer" className="btn-gold mt-8 self-start">Get directions</a>
      </div>
      <iframe
        title="Map showing the One Act One Win Foundation head office"
        src={`https://www.google.com/maps?q=${encodeURIComponent(query)}&z=14&output=embed`}
        className="h-[340px] w-full border-0 lg:h-full lg:min-h-[420px]"
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        allowFullScreen
      />
    </div>
  )
}
