"use client"

import { useEffect, useSyncExternalStore } from "react"
import Link from "next/link"
import { Cookie } from "lucide-react"

/**
 * One choice covers everything that sets cookies for other companies: the Google map of the office
 * and, if the Foundation sets an ID, Google Analytics. Nothing of the kind loads until the visitor
 * accepts. The choice is kept for six months in a first-party cookie; "Change your cookie choice" on
 * the cookies page clears it and shows the banner again.
 */
const COOKIE = "oaow_consent"
const CHANGED = "oaow:consent"
const SIX_MONTHS = 60 * 60 * 24 * 182

function read() {
  return document.cookie.split("; ").find((c) => c.startsWith(`${COOKIE}=`))?.split("=")[1] ?? "unset"
}

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGED, onChange)
  return () => window.removeEventListener(CHANGED, onChange)
}

function choose(value: "accepted" | "declined" | null) {
  document.cookie = value ? `${COOKIE}=${value}; Max-Age=${SIX_MONTHS}; Path=/; SameSite=Lax` : `${COOKIE}=; Max-Age=0; Path=/; SameSite=Lax`
  window.dispatchEvent(new Event(CHANGED))
}

/** The visitor's choice: "accepted", "declined", "unset" (not asked yet), or "ssr" while rendering on the server. */
export function useConsent() {
  return useSyncExternalStore(subscribe, read, () => "ssr")
}

/** Opens the banner again (used on the cookies page). */
export function openCookieChoice() {
  choose(null)
}

type Gtag = (...args: unknown[]) => void
declare global {
  interface Window { dataLayer?: unknown[]; gtag?: Gtag; [key: `ga-disable-${string}`]: boolean | undefined }
}

function startAnalytics(id: string) {
  window[`ga-disable-${id}`] = false
  if (document.getElementById("oaow-ga")) return
  window.dataLayer = window.dataLayer || []
  window.gtag = function gtag() {
    // gtag expects the arguments object itself.
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer!.push(arguments)
  }
  window.gtag("js", new Date())
  window.gtag("config", id)
  const script = document.createElement("script")
  script.id = "oaow-ga"
  script.async = true
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`
  document.head.appendChild(script)
}

function stopAnalytics(id: string) {
  window[`ga-disable-${id}`] = true
  // Remove Google's cookies straight away, on this domain and its parent.
  const host = location.hostname
  const domains = ["", host, `.${host.split(".").slice(-2).join(".")}`]
  for (const name of document.cookie.split("; ").map((c) => c.split("=")[0]).filter((n) => n === "_ga" || n.startsWith("_ga_"))) {
    for (const domain of domains) document.cookie = `${name}=; Max-Age=0; Path=/${domain ? `; Domain=${domain}` : ""}`
  }
}

export function CookieConsent({ analyticsId }: { analyticsId: string | null }) {
  // "ssr" on the server, so the banner never flashes before the saved choice is known.
  const choice = useConsent()

  useEffect(() => {
    if (!analyticsId) return
    if (choice === "accepted") startAnalytics(analyticsId)
    else if (choice === "declined") stopAnalytics(analyticsId)
  }, [choice, analyticsId])

  if (choice !== "unset") return null
  return (
    <div role="dialog" aria-live="polite" aria-label="Cookie choice" className="fixed inset-x-3 bottom-20 z-40 border border-line bg-white p-5 shadow-[0_24px_60px_-20px_rgba(15,47,87,.45)] sm:bottom-6 sm:left-6 sm:right-auto sm:max-w-md">
      <div className="flex gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center bg-cream text-gold-dark"><Cookie size={20} /></span>
        <div>
          <p className="font-display font-bold text-navy">Cookies on this website</p>
          <p className="mt-1 text-sm leading-6 text-muted">
            We only use cookies from other companies if you agree: {analyticsId ? "Google Maps, to show our office, and Google Analytics, to see which pages help people most" : "Google Maps, to show our office on a map"}. <Link href="/cookies" className="font-semibold text-green underline">More about cookies</Link>
          </p>
        </div>
      </div>
      <div className="mt-4 flex gap-2">
        <button type="button" onClick={() => choose("accepted")} className="btn-green btn-sm flex-1">Accept</button>
        <button type="button" onClick={() => choose("declined")} className="btn-outline btn-sm flex-1">Reject</button>
      </div>
    </div>
  )
}

export function CookieChoiceButton() {
  return <button type="button" onClick={openCookieChoice} className="btn-outline btn-sm">Change your cookie choice</button>
}
