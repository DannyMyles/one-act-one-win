import Image from "next/image"
import Link from "next/link"
import { cn } from "@/lib/format"

export function Logo({ light = false, size = 56 }: { light?: boolean; size?: number }) {
  return (
    <Link href="/" className="flex items-center gap-3" aria-label="One Act One Win Foundation, home">
      <span className={cn("shrink-0 overflow-hidden rounded-full", light && "bg-white p-0.5")} style={{ width: size, height: size }}>
        <Image src="/logo.png" alt="" width={size} height={size} priority className="h-full w-full object-contain" />
      </span>
      <span className="leading-none">
        <span className={cn("block font-display text-[1.0625rem] font-extrabold", light ? "text-white" : "text-navy")}>One Act One Win</span>
        <span className={cn("mt-1 block text-[0.6875rem] font-bold uppercase tracking-[0.2em]", light ? "text-lime" : "text-green")}>Foundation</span>
      </span>
    </Link>
  )
}
