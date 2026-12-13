import { Suspense } from "react"
import { AdminShell } from "@/components/admin/shell"
import { getMe } from "@/lib/admin-data"

export default function PortalLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-[#f4f6f9]" />}>
      <Shell>{children}</Shell>
    </Suspense>
  )
}

async function Shell({ children }: { children: React.ReactNode }) {
  const me = await getMe()
  return <AdminShell me={me}>{children}</AdminShell>
}
