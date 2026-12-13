"use client"

import { useActionState, useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { addTeamMember, resetTwoStep, setTeamMember, type AdminState } from "@/lib/actions/admin"
import { FormMessage, SubmitButton } from "@/components/site/form-bits"
import { shortDate } from "@/lib/format"

interface Member { name: string; full_name: string; email: string; enabled: number; last_login: string | null; roles: string[]; two_step?: boolean }

const ROLE_HELP: Record<string, string> = {
  "OAOW Administrator": "Everything, including settings, payments and users",
  "OAOW Editor": "Website content: stories, programs, counties, board, documents",
  "OAOW Finance": "Donations and monthly gifts (read and export)",
  "OAOW Volunteer Coordinator": "Volunteer applications, enquiries and volunteer roles",
}

export function TeamManager({ users, roles, me }: { users: Member[]; roles: string[]; me: string }) {
  const [state, action] = useActionState<AdminState | null, FormData>(addTeamMember, null)
  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_380px]">
      <div className="card self-start">
        <div className="flex items-center justify-between border-b border-line px-6 py-4">
          <h2 className="font-display text-lg font-bold">People with access</h2>
          <span className="bg-canvas px-2.5 py-1 text-xs font-semibold text-muted">{users.length} {users.length === 1 ? "person" : "people"}</span>
        </div>
        <div className="divide-y divide-line">
        {users.map((u) => <MemberRow key={u.name} user={u} roles={roles} self={u.name === me} />)}
        </div>
      </div>
      <form action={action} className="card space-y-4 p-6 xl:self-start" key={state?.ok ? "sent" : "form"}>
        <h2 className="font-display text-lg font-bold">Invite someone</h2>
        <div><label className="label" htmlFor="t-name">Full name</label><input id="t-name" name="full_name" required className="field" /></div>
        <div><label className="label" htmlFor="t-email">Email</label><input id="t-email" name="email" type="email" required className="field" /></div>
        <fieldset className="space-y-2">
          <legend className="label">Roles</legend>
          {roles.map((r) => (
            <label key={r} className="flex cursor-pointer items-start gap-3 border border-line p-3 text-sm hover:border-green has-[:checked]:border-green has-[:checked]:bg-mint/50">
              <input type="checkbox" name="roles" value={r} className="mt-0.5 h-[18px] w-[18px] shrink-0 accent-green" />
              <span><b>{r.replace("OAOW ", "")}</b><span className="block text-xs text-muted">{ROLE_HELP[r]}</span></span>
            </label>
          ))}
        </fieldset>
        <FormMessage state={state} />
        <SubmitButton className="btn-green w-full">Send invitation</SubmitButton>
      </form>
    </div>
  )
}

function MemberRow({ user, roles, self }: { user: Member; roles: string[]; self: boolean }) {
  const router = useRouter()
  const [chosen, setChosen] = useState(user.roles)
  const [pending, start] = useTransition()
  const [message, setMessage] = useState<string | null>(null)
  const dirty = chosen.slice().sort().join() !== user.roles.slice().sort().join()
  const run = (values: { roles?: string[]; enabled?: number }) => start(async () => {
    const result = await setTeamMember(user.name, values)
    setMessage(result.ok ? "Saved" : result.error ?? "Not saved")
    if (result.ok) router.refresh()
  })
  return (
    <div className="grid gap-4 px-6 py-5 md:grid-cols-[1fr_1.3fr]">
      <div className="flex items-start gap-3">
        <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full font-display text-sm font-extrabold ${user.enabled ? "bg-mint text-green" : "bg-canvas text-muted"}`}>
          {user.full_name.split(" ").filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase()}
        </span>
        <div className="min-w-0">
        <p className="font-semibold">{user.full_name}{self && <span className="ml-2 text-xs text-muted">(you)</span>}</p>
        <p className="text-sm text-muted">{user.email}</p>
        <p className="mt-1 text-xs text-muted">{user.enabled ? `Last signed in ${user.last_login ? shortDate(user.last_login) : "never"}` : "Switched off"}</p>
        <p className={`mt-1 text-xs font-semibold ${user.two_step ? "text-green" : "text-muted"}`}>{user.two_step ? "Two-step sign-in on" : "No two-step sign-in"}</p>
        </div>
      </div>
      <div>
        <div className="flex flex-wrap gap-2">
          {roles.map((r) => {
            const on = chosen.includes(r)
            return (
              <label key={r} className={`cursor-pointer border px-2.5 py-1.5 text-xs font-semibold ${on ? "border-green bg-mint text-green" : "border-line text-muted"} ${self ? "pointer-events-none opacity-60" : ""}`}>
                <input type="checkbox" className="sr-only" checked={on} disabled={self} onChange={() => setChosen(on ? chosen.filter((x) => x !== r) : [...chosen, r])} />
                {r.replace("OAOW ", "")}
              </label>
            )
          })}
        </div>
        {!self && (
          <div className="mt-3 flex flex-wrap items-center gap-3">
            {dirty && <button type="button" disabled={pending} onClick={() => run({ roles: chosen })} className="btn-green btn-sm">Save roles</button>}
            <button type="button" disabled={pending} onClick={() => confirm(user.enabled ? `Remove ${user.full_name}'s access?` : `Restore ${user.full_name}'s access?`) && run({ enabled: user.enabled ? 0 : 1 })} className="text-xs font-semibold text-[#c0392b]">
              {user.enabled ? "Remove access" : "Restore access"}
            </button>
            {user.two_step && (
              <button type="button" disabled={pending} onClick={() => confirm(`Reset ${user.full_name}'s two-step sign-in? Use this if they've lost their phone. They'll be signed out and can set it up again.`) && start(async () => { const r = await resetTwoStep(user.name); setMessage(r.ok ? "Two-step reset" : r.error ?? "Not reset"); if (r.ok) router.refresh() })} className="text-xs font-semibold text-navy hover:underline">
                Reset two-step sign-in
              </button>
            )}
            {message && <span className="text-xs text-muted">{message}</span>}
          </div>
        )}
      </div>
    </div>
  )
}
