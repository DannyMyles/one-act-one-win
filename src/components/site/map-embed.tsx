"use client"

import { useState } from "react"
import { ExternalLink, MapPin } from "lucide-react"
import { useConsent } from "./cookie-consent"

/** Google Maps sets its own cookies, so the map loads only after consent, or when the visitor asks. */
export function MapEmbed({ query, directions }: { query: string; directions: string }) {
  const consent = useConsent()
  const [once, setOnce] = useState(false)
  const view = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`
  if (consent === "accepted" || once) {
    return (
      <iframe
        title="Map showing the One Act One Win Foundation head office"
        src={`https://www.google.com/maps?q=${encodeURIComponent(query)}&z=14&output=embed`}
        className="h-[340px] w-full border-0 lg:h-full lg:min-h-[420px]"
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        allowFullScreen
      />
    )
  }
  return (
    <div className="flex h-[340px] flex-col items-center justify-center gap-4 bg-[linear-gradient(135deg,#eaf5e6,#e8f2f9)] p-8 text-center lg:h-full lg:min-h-[420px]">
      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white text-green shadow-sm"><MapPin size={26} /></span>
      <p className="max-w-sm text-sm leading-6 text-ink">
        The map is provided by Google, which sets its own cookies, so it isn’t shown until you allow it.
      </p>
      <div className="flex flex-wrap justify-center gap-2">
        <button type="button" onClick={() => setOnce(true)} className="btn-navy btn-sm">Show the map</button>
        <a href={view} target="_blank" rel="noopener noreferrer" className="btn-outline btn-sm"><ExternalLink size={14} /> Open in Google Maps</a>
      </div>
      <a href={directions} target="_blank" rel="noopener noreferrer" className="text-xs font-semibold text-green underline">Get directions</a>
    </div>
  )
}
