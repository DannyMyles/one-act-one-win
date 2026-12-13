/** Reads list filters from the address bar, keeping only the keys a page expects. */
export function pickParams(p: Record<string, string | string[] | undefined>, keys: string[]) {
  const out: Record<string, string | undefined> = {}
  for (const key of keys) {
    const value = p[key]
    out[key] = typeof value === "string" && value.trim() ? value.trim() : undefined
  }
  return out
}
