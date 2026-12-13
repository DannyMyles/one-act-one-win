"use client"

import { useEffect, useRef } from "react"
import { Bold, Heading2, Italic, Link2, List, ListOrdered, Quote } from "lucide-react"

/** A small editor for story text: headings, bold, italic, lists, quotes and links. Saves HTML. */
export function RichText({ value, onChange, label }: { value: string; onChange: (html: string) => void; label: string }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (ref.current && ref.current.innerHTML !== value) ref.current.innerHTML = value || ""
    // Only on first render: after that the editor owns its content.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const run = (command: string, arg?: string) => {
    ref.current?.focus()
    document.execCommand(command, false, arg)
    onChange(ref.current?.innerHTML ?? "")
  }
  const tools: [React.ElementType, string][] = [
    [Heading2, "Heading"],
    [Bold, "Bold"],
    [Italic, "Italic"],
    [List, "Bulleted list"],
    [ListOrdered, "Numbered list"],
    [Quote, "Quote"],
    [Link2, "Link"],
  ]
  const apply = (name: string) => {
    if (name === "Heading") return run("formatBlock", "h2")
    if (name === "Bold") return run("bold")
    if (name === "Italic") return run("italic")
    if (name === "Bulleted list") return run("insertUnorderedList")
    if (name === "Numbered list") return run("insertOrderedList")
    if (name === "Quote") return run("formatBlock", "blockquote")
    const url = prompt("Link address (https://…)")
    if (url && /^https?:\/\//.test(url)) run("createLink", url)
  }
  return (
    <div className="border-[1.5px] border-[#cfd7e1] focus-within:border-green">
      <div className="flex flex-wrap gap-1 border-b border-line bg-canvas p-1.5" role="toolbar" aria-label={`${label} formatting`}>
        {tools.map(([Icon, name]) => (
          <button key={name} type="button" title={name} aria-label={name} onMouseDown={(e) => e.preventDefault()} onClick={() => apply(name)} className="p-2 text-navy hover:bg-white">
            <Icon size={16} />
          </button>
        ))}
        <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => run("formatBlock", "p")} className="px-2 text-xs font-semibold text-muted hover:bg-white">Normal text</button>
      </div>
      <div
        ref={ref}
        contentEditable
        role="textbox"
        aria-multiline
        aria-label={label}
        suppressContentEditableWarning
        onInput={() => onChange(ref.current?.innerHTML ?? "")}
        className="prose-oaow min-h-64 px-4 py-2 text-[0.9375rem] focus:outline-none"
      />
    </div>
  )
}
