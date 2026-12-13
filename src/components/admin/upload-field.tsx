"use client"

import { useState } from "react"
import Image from "next/image"
import { FileText, Loader2, Upload, X } from "lucide-react"
import { media } from "@/lib/format"

export function UploadField({ value, onChange, kind, label }: { value: string | null; onChange: (url: string | null) => void; kind: "image" | "document"; label: string }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  async function upload(file: File) {
    setBusy(true)
    setError(null)
    const form = new FormData()
    form.set("file", file)
    form.set("kind", kind)
    const response = await fetch("/admin/upload", { method: "POST", body: form }).catch(() => null)
    const json = response ? ((await response.json().catch(() => ({}))) as { file_url?: string; error?: string }) : {}
    setBusy(false)
    if (!response?.ok || !json.file_url) return setError(json.error ?? "Upload failed.")
    onChange(json.file_url)
  }
  const url = media(value)
  return (
    <div>
      {url && (
        <div className="mb-2 flex items-center gap-3">
          {kind === "image" ? (
            <Image src={url} alt="" width={160} height={100} className="h-24 w-40 object-cover" unoptimized />
          ) : (
            <a href={url} target="_blank" className="flex items-center gap-2 text-sm font-semibold text-green"><FileText size={16} /> {value?.split("/").pop()}</a>
          )}
          <button type="button" onClick={() => onChange(null)} className="flex items-center gap-1 text-xs font-semibold text-[#c0392b]"><X size={14} /> Remove</button>
        </div>
      )}
      <label className="inline-flex cursor-pointer items-center gap-2 border-[1.5px] border-dashed border-[#cfd7e1] px-4 py-3 text-sm font-semibold text-navy hover:border-green">
        {busy ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
        {busy ? "Uploading…" : url ? `Replace ${label.toLowerCase()}` : `Upload ${label.toLowerCase()}`}
        <input type="file" className="sr-only" accept={kind === "image" ? "image/jpeg,image/png,image/webp" : "application/pdf,image/jpeg,image/png"} disabled={busy}
          onChange={(e) => { const f = e.target.files?.[0]; if (f) upload(f); e.target.value = "" }} />
      </label>
      <p className="mt-1 text-xs text-muted">{kind === "image" ? "JPG, PNG or WebP, under 5 MB. Only use photos you have consent for." : "PDF, under 5 MB. Published files are public."}</p>
      {error && <p className="mt-1 text-xs font-semibold text-[#c0392b]">{error}</p>}
    </div>
  )
}
