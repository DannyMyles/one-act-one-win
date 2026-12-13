/** Where this server reaches Frappe. Server to server only: the browser never talks to Frappe. */
export const FRAPPE_URL = (process.env.FRAPPE_URL ?? "http://127.0.0.1:8000").replace(/\/$/, "")
export const FRAPPE_SITE = process.env.FRAPPE_SITE ?? ""
/** Sent with every public call so Frappe only answers this server. Matches oaow_frontend_key in site_config. */
export const FRONTEND_KEY = process.env.OAOW_FRONTEND_KEY ?? ""
export const API_BASE = `${FRAPPE_URL}/api/method/quality_care.one_act_one_win.api.v1`
export const SITE_URL = (process.env.SITE_URL ?? "http://localhost:3100").replace(/\/$/, "")

export const siteHeaders: Record<string, string> = {
  Accept: "application/json",
  ...(FRAPPE_SITE ? { "X-Frappe-Site-Name": FRAPPE_SITE } : {}),
}
