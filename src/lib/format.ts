export function money(value: number | null | undefined, currency = "KES") {
  const n = Number(value ?? 0)
  const text = n.toLocaleString("en-KE", { maximumFractionDigits: Number.isInteger(n) ? 0 : 2, minimumFractionDigits: Number.isInteger(n) ? 0 : 2 })
  return `${currency} ${text}`
}

export function shortDate(value: string | null | undefined) {
  if (!value) return ""
  const d = new Date(value.replace(" ", "T"))
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })
}

export function longDate(value: string | null | undefined) {
  if (!value) return ""
  const d = new Date(value.replace(" ", "T"))
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })
}

/** Uploaded files live in Frappe. The site serves them through its own /media route. */
export function media(path: string | null | undefined) {
  if (!path) return null
  if (/^https?:\/\//.test(path) || path.startsWith("/photos/")) return path
  return `/media${path.startsWith("/") ? "" : "/"}${path}`
}

export function cn(...parts: (string | false | null | undefined)[]) {
  return parts.filter(Boolean).join(" ")
}
