import { SITE_URL } from "@/lib/config"

export function ShareLinks({ title, path }: { title: string; path: string }) {
  const url = encodeURIComponent(`${SITE_URL}${path}`)
  const text = encodeURIComponent(title)
  return (
    <div className="card p-8">
      <p className="font-display font-bold text-navy">Share this story</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <a className="btn-outline btn-sm" href={`https://wa.me/?text=${text}%20${url}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>
        <a className="btn-outline btn-sm" href={`https://www.facebook.com/sharer/sharer.php?u=${url}`} target="_blank" rel="noopener noreferrer">Facebook</a>
        <a className="btn-outline btn-sm" href={`https://x.com/intent/post?text=${text}&url=${url}`} target="_blank" rel="noopener noreferrer">X</a>
      </div>
    </div>
  )
}
