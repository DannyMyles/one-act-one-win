"use client"

import { useState, useTransition } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ExternalLink, Plus, Trash2 } from "lucide-react"
import { deleteContent, saveContent } from "@/lib/actions/admin"
import { CONTENT, type Field } from "@/lib/content-config"
import type { Options } from "@/lib/types"
import { RichText } from "./rich-text"
import { UploadField } from "./upload-field"
import type { LibraryPhoto } from "@/lib/actions/admin"
import { cn } from "@/lib/format"

type Values = Record<string, unknown>

export function ContentForm({ kind, name, initial, options }: { kind: string; name?: string; initial: Values; options: Options }) {
  const config = CONTENT[kind]
  const router = useRouter()
  const [values, setValues] = useState<Values>(initial)
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null)
  const [pending, start] = useTransition()
  const set = (field: string, value: unknown) => setValues((v) => ({ ...v, [field]: value }))
  const publicPath = name && config.publicPath ? config.publicPath(values) : null

  function save(event: React.FormEvent) {
    event.preventDefault()
    setMessage(null)
    start(async () => {
      const result = await saveContent(kind, values, name)
      if (!result.ok) return setMessage({ ok: false, text: result.error ?? "Not saved." })
      setMessage({ ok: true, text: result.message ?? "Saved." })
      if (!name && result.name) router.replace(`/admin/content/${kind}/${encodeURIComponent(result.name)}`)
      else router.refresh()
    })
  }

  return (
    <form onSubmit={save} className="grid gap-6 xl:grid-cols-[1fr_300px]">
      <div className="card grid gap-5 p-6 sm:grid-cols-2">
        {config.fields.filter((f) => f.type !== "check").map((field) => (
          <div key={field.name} className={cn(field.wide && "sm:col-span-2")}>
            <FieldInput
              field={field}
              value={values[field.name]}
              onChange={(v) => set(field.name, v)}
              options={options}
              // The library for photos of places and things; never for board members' portraits.
              onPick={field.type === "image" && kind !== "team" ? (p) => setValues((v) => ({
                ...v,
                [field.name]: p.url,
                ...(config.fields.some((f) => f.name === "image_credit") && !v.image_credit && p.credit ? { image_credit: p.credit, image_credit_url: p.credit_url } : {}),
              })) : undefined}
            />
          </div>
        ))}
      </div>
      <aside className="space-y-4 xl:sticky xl:top-24 xl:self-start">
        <div className="card space-y-3 p-5">
          {config.fields.filter((f) => f.type === "check").map((field) => (
            <label key={field.name} className="flex items-start gap-3 text-sm">
              <input type="checkbox" checked={Boolean(Number(values[field.name] ?? 0))} onChange={(e) => set(field.name, e.target.checked ? 1 : 0)} className="mt-0.5 h-[18px] w-[18px] shrink-0 accent-green" />
              <span>{field.label}</span>
            </label>
          ))}
          {message && <p role="status" className={cn("px-3 py-2 text-sm", message.ok ? "bg-mint text-green-dark" : "bg-rose text-[#8e2a20]")}>{message.text}</p>}
          <button type="submit" disabled={pending} className="btn-green w-full">{pending ? "Saving…" : "Save"}</button>
          {publicPath && <Link href={publicPath} target="_blank" className="flex items-center justify-center gap-1.5 text-sm font-semibold text-green">View on the website <ExternalLink size={14} /></Link>}
        </div>
        {name && (
          <button type="button" disabled={pending} className="flex w-full items-center justify-center gap-2 text-sm font-semibold text-[#c0392b]"
            onClick={() => { if (confirm(`Delete this ${config.singular}? This can't be undone.`)) start(async () => { const r = await deleteContent(kind, name); if (r && !r.ok) setMessage({ ok: false, text: r.error ?? "Not deleted." }) }) }}>
            <Trash2 size={15} /> Delete {config.singular}
          </button>
        )}
      </aside>
    </form>
  )
}

function FieldInput({ field, value, onChange, options, onPick }: { field: Field; value: unknown; onChange: (v: unknown) => void; options: Options; onPick?: (photo: LibraryPhoto) => void }) {
  const id = `f-${field.name}`
  const label = (
    <label htmlFor={id} className="label">
      {field.label}
      {field.required && <span className="text-[#c0392b]"> *</span>}
    </label>
  )
  const help = field.help && <p className="mt-1 text-xs text-muted">{field.help}</p>
  const text = (value ?? "") as string
  switch (field.type) {
    case "textarea":
      return <>{label}<textarea id={id} rows={3} value={text} required={field.required} onChange={(e) => onChange(e.target.value)} className="field" />{help}</>
    case "rich":
      return <><span className="label">{field.label}</span><RichText label={field.label} value={text} onChange={onChange} />{help}</>
    case "select":
      return <>{label}<select id={id} value={text} onChange={(e) => onChange(e.target.value)} className="field">{field.options?.map((o) => <option key={o}>{o}</option>)}</select>{help}</>
    case "program":
      return <>{label}<select id={id} value={text} onChange={(e) => onChange(e.target.value || null)} className="field"><option value="">None</option>{options.programs.map((p) => <option key={p.name} value={p.name}>{p.title}</option>)}</select>{help}</>
    case "county":
      return <>{label}<select id={id} value={text} onChange={(e) => onChange(e.target.value || null)} className="field"><option value="">None</option>{options.counties.map((c) => <option key={c}>{c}</option>)}</select>{help}</>
    case "number":
      return <>{label}<input id={id} type="number" value={text} onChange={(e) => onChange(e.target.value === "" ? null : Number(e.target.value))} className="field" />{help}</>
    case "date":
      return <>{label}<input id={id} type="date" value={text ?? ""} onChange={(e) => onChange(e.target.value || null)} className="field" />{help}</>
    case "image":
    case "file":
      return <><span className="label">{field.label}</span><UploadField value={(value as string) || null} onChange={onChange} kind={field.type === "image" ? "image" : "document"} label={field.label} onPick={onPick} />{help}</>
    case "programs": {
      const chosen = ((value as { program: string }[]) ?? []).map((r) => r.program)
      return (
        <fieldset>
          <legend className="label">{field.label}</legend>
          <div className="flex flex-wrap gap-2">
            {options.programs.map((p) => {
              const on = chosen.includes(p.name)
              return (
                <label key={p.name} className={cn("cursor-pointer border px-3 py-2 text-sm font-semibold", on ? "border-green bg-mint text-green" : "border-line text-muted")}>
                  <input type="checkbox" className="sr-only" checked={on} onChange={() => onChange((on ? chosen.filter((c) => c !== p.name) : [...chosen, p.name]).map((program) => ({ program })))} />
                  {p.title}
                </label>
              )
            })}
          </div>
        </fieldset>
      )
    }
    case "activities": {
      const rows = (value as { title: string; description: string }[]) ?? []
      const update = (i: number, key: "title" | "description", v: string) => onChange(rows.map((r, j) => (j === i ? { ...r, [key]: v } : r)))
      return (
        <fieldset>
          <legend className="label">{field.label}</legend>
          <div className="space-y-2">
            {rows.map((row, i) => (
              <div key={i} className="grid gap-2 border border-line p-3 sm:grid-cols-[1fr_1.5fr_auto]">
                <input aria-label="Activity" placeholder="Activity" value={row.title ?? ""} onChange={(e) => update(i, "title", e.target.value)} className="field py-2 text-sm" />
                <input aria-label="Description" placeholder="Description" value={row.description ?? ""} onChange={(e) => update(i, "description", e.target.value)} className="field py-2 text-sm" />
                <button type="button" aria-label="Remove activity" onClick={() => onChange(rows.filter((_, j) => j !== i))} className="px-2 text-[#c0392b]"><Trash2 size={16} /></button>
              </div>
            ))}
          </div>
          <button type="button" onClick={() => onChange([...rows, { title: "", description: "" }])} className="mt-2 flex items-center gap-1.5 text-sm font-semibold text-green"><Plus size={15} /> Add activity</button>
        </fieldset>
      )
    }
    default:
      return <>{label}<input id={id} value={text} required={field.required} onChange={(e) => onChange(e.target.value)} className="field" />{help}</>
  }
}
