import { cookies } from "next/headers"
import { FRAPPE_URL, siteHeaders, SITE_URL } from "@/lib/config"
import { openSession, SESSION_COOKIE } from "@/lib/session"

const MAX_BYTES = 5 * 1024 * 1024
const IMAGE = ["image/jpeg", "image/png", "image/webp"]
const DOCUMENT = [...IMAGE, "application/pdf"]

/** Uploads a public file (photo or published report) to Frappe as the signed-in person. */
export async function POST(request: Request) {
  // Only this site's own pages may upload, as the session cookie would otherwise ride along.
  const origin = request.headers.get("origin")
  const host = request.headers.get("host")
  if (origin && new URL(origin).host !== host && origin !== SITE_URL) return Response.json({ error: "Not allowed" }, { status: 403 })
  const session = await openSession((await cookies()).get(SESSION_COOKIE)?.value)
  if (!session) return Response.json({ error: "Please sign in again." }, { status: 401 })

  const incoming = await request.formData()
  const file = incoming.get("file")
  const kind = incoming.get("kind") === "document" ? "document" : "image"
  if (!(file instanceof File)) return Response.json({ error: "Choose a file." }, { status: 400 })
  if (file.size > MAX_BYTES) return Response.json({ error: "Files must be under 5 MB." }, { status: 400 })
  if (!(kind === "image" ? IMAGE : DOCUMENT).includes(file.type))
    return Response.json({ error: kind === "image" ? "Use a JPG, PNG or WebP image." : "Use a PDF or an image." }, { status: 400 })

  const out = new FormData()
  out.set("file", file, file.name.replace(/[^\w.\-]+/g, "-"))
  out.set("is_private", "0")
  out.set("folder", "Home")
  const response = await fetch(`${FRAPPE_URL}/api/method/upload_file`, {
    method: "POST",
    headers: { ...siteHeaders, Authorization: `Bearer ${session.accessToken}` },
    body: out,
  }).catch(() => null)
  if (!response || !response.ok) return Response.json({ error: "Upload failed. Please try again." }, { status: 502 })
  const json = (await response.json()) as { message?: { file_url?: string } }
  return Response.json({ file_url: json.message?.file_url })
}
