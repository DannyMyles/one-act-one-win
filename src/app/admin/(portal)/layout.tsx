import { Suspense } from "react"
import { AdminShell } from "@/components/admin/shell"
import { getMe } from "@/lib/admin-data"
import { admin } from "@/lib/frappe"

export default function PortalLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-[#f4f6f9]" />}>
      <Shell>{children}</Shell>
    </Suspense>
  )
}

async function Shell({ children }: { children: React.ReactNode }) {
  // Counts are a nicety: if they can't be read, the portal still opens.
  const [me, counts] = await Promise.all([getMe(), admin<Record<string, number>>("counts").catch(() => ({}) as Record<string, number>)])
  return <AdminShell me={me} counts={counts}>{children}</AdminShell>
}
