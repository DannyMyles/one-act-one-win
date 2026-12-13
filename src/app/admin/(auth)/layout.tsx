import Image from "next/image"
import Link from "next/link"

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="font-ui grid min-h-dvh lg:grid-cols-[1fr_1.1fr]">
      <div className="relative hidden overflow-hidden bg-navy p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <span aria-hidden className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-lime/20" />
        <span aria-hidden className="absolute -bottom-24 left-10 h-72 w-72 rounded-full bg-blue/30" />
        <Link href="/" className="relative flex items-center gap-3">
          <span className="rounded-full bg-white p-0.5"><Image src="/logo.png" alt="" width={52} height={52} /></span>
          <span className="font-display text-lg font-extrabold">One Act One Win<span className="block text-xs tracking-[0.2em] text-lime">STAFF PORTAL</span></span>
        </Link>
        <div className="relative">
          <p className="font-display text-4xl font-extrabold leading-tight">Small acts.<br />Big change.</p>
          <p className="mt-4 max-w-sm text-white/70">Manage stories, donations, volunteers and the website, all in one place.</p>
        </div>
        <p className="relative text-xs text-white/50">For One Act One Win Foundation staff only.</p>
      </div>
      <div className="flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md">{children}</div>
      </div>
    </div>
  )
}
