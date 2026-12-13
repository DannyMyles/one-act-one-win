"use client"

import { useState, useTransition } from "react"
import Image from "next/image"
import { FileText, Images, Loader2, Upload, X } from "lucide-react"
import { getPhotoLibrary, type LibraryPhoto } from "@/lib/actions/admin"
import { media } from "@/lib/format"

export function UploadField({ value, onChange, kind, label, onPick }: { value: string | null; onChange: (url: string | null) => void; kind: "image" | "document"; label: string; onPick?: (photo: LibraryPhoto) => void }) {
  const [library, setLibrary] = useState<LibraryPhoto[] | null>(null)
  const [loading, startLoading] = useTransition()
  const openLibrary = () => startLoading(async () => { const r = await getPhotoLibrary(); if (r.ok) setLibrary(r.photos); else setError(r.error ?? "Couldn’t load the photo library.") })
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
      <div className="flex flex-wrap gap-2">
      <label className="inline-flex cursor-pointer items-center gap-2 border-[1.5px] border-dashed border-[#cfd7e1] px-4 py-3 text-sm font-semibold text-navy hover:border-green">
        {busy ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
        {busy ? "Uploading…" : url ? `Replace ${label.toLowerCase()}` : `Upload ${label.toLowerCase()}`}
        <input type="file" className="sr-only" accept={kind === "image" ? "image/jpeg,image/png,image/webp" : "application/pdf,image/jpeg,image/png"} disabled={busy}
          onChange={(e) => { const f = e.target.files?.[0]; if (f) upload(f); e.target.value = "" }} />
      </label>
      {onPick && (
        <button type="button" onClick={openLibrary} disabled={loading} className="inline-flex items-center gap-2 border-[1.5px] border-[#cfd7e1] px-4 py-3 text-sm font-semibold text-navy hover:border-green">
          {loading ? <Loader2 size={16} className="animate-spin" /> : <Images size={16} />} Choose from library
        </button>
      )}
      </div>
      <p className="mt-1 text-xs text-muted">{kind === "image" ? "JPG, PNG or WebP, under 5 MB. Only use photos you have consent for." : "PDF, under 5 MB. Published files are public."}</p>
      {error && <p className="mt-1 text-xs font-semibold text-[#c0392b]">{error}</p>}
      {library && onPick && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" role="dialog" aria-modal="true" aria-label="Photo library" onClick={() => setLibrary(null)}>
          <div className="max-h-[85vh] w-full max-w-4xl overflow-y-auto bg-white p-6" onClick={(e) => e.stopPropagation()}>
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="font-display text-lg font-bold">Photo library</h2>
              <button type="button" onClick={() => setLibrary(null)} className="p-1 text-muted hover:text-navy" aria-label="Close"><X size={20} /></button>
            </div>
            {library.length ? (
              <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {library.map((p) => (
                  <li key={p.url}>
                    <button type="button" onClick={() => { onPick(p); setLibrary(null) }} className={`group block w-full border text-left hover:border-green ${p.url === value ? "border-green ring-2 ring-green/30" : "border-line"}`}>
                      <Image src={media(p.url)!} alt="" width={320} height={200} className="aspect-[16/10] w-full object-cover" unoptimized />
                      <span className="block p-3 text-xs">
                        <span className="block truncate font-semibold text-navy">{p.used_in[0] ?? "Not used yet"}{p.used_in.length > 1 ? ` +${p.used_in.length - 1} more` : ""}</span>
                        <span className="mt-0.5 block truncate text-muted">{p.credit ?? "No credit recorded"}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            ) : <p className="text-sm text-muted">No photos yet. Upload one and it will appear here.</p>}
            <p className="mt-4 text-xs text-muted">Board members’ photos aren’t listed: their consent covers the board page only.</p>
          </div>
        </div>
      )}
    </div>
  )
}
