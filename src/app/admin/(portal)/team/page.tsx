import { Suspense } from "react"
import { TeamManager } from "@/components/admin/team-manager"
import { PageTitle } from "@/components/admin/ui"
import { getMe } from "@/lib/admin-data"
import { admin } from "@/lib/frappe"

export const metadata = { title: "Users & roles" }

export default function TeamPage() {
  return (
    <>
      <PageTitle title="Users & roles" subtitle="Who can use this portal, and what each person can see. Changing someone's roles signs them out." />
      <Suspense><Body /></Suspense>
    </>
  )
}

async function Body() {
  const [data, me] = await Promise.all([admin<{ users: Parameters<typeof TeamManager>[0]["users"]; roles: string[] }>("team_members"), getMe()])
  return <TeamManager users={data.users} roles={data.roles} me={me.email} />
}
