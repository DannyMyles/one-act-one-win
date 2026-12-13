"use client"

import { useActionState } from "react"
import Link from "next/link"
import { Brain, Briefcase, CalendarDays, CheckCircle2, Dumbbell, HeartPulse, Megaphone, PartyPopper, Sparkles } from "lucide-react"
import { submitVolunteer, type FormState } from "@/lib/actions/public"
import { Consent, FormMessage, Honeypot, SubmitButton } from "./form-bits"
import type { Role } from "@/lib/types"

const SKILLS = [
  { value: "Counselling", icon: Brain },
  { value: "Fitness", icon: Dumbbell },
  { value: "Health worker", icon: HeartPulse },
  { value: "Communications", icon: Megaphone },
  { value: "Events", icon: PartyPopper },
  { value: "Other", icon: Sparkles },
]
const AVAILABILITY = ["Weekdays", "Weekends", "Evenings", "Flexible", "Remote"]

function Step({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <fieldset className="border-t border-line pt-6 first-of-type:border-0 first-of-type:pt-0">
      <legend className="mb-4 flex items-center gap-3 font-display text-lg font-bold text-navy">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-green text-sm text-white">{n}</span>
        {title}
      </legend>
      <div className="space-y-4">{children}</div>
    </fieldset>
  )
}

/** Chips that behave like checkboxes or radio buttons, highlighted when chosen. */
function Chip({ type, name, value, children }: { type: "checkbox" | "radio"; name: string; value: string; children: React.ReactNode }) {
  return (
    <label className="flex cursor-pointer items-center gap-2 border-[1.5px] border-[#cfd7e1] px-3.5 py-2.5 text-sm font-semibold text-muted transition-colors hover:border-green has-checked:border-green has-checked:bg-mint has-checked:text-green has-focus-visible:outline-2 has-focus-visible:outline-gold">
      <input type={type} name={name} value={value} className="sr-only" />
      {children}
    </label>
  )
}

export function VolunteerForm({ counties, roles, county }: { counties: string[]; roles: Role[]; county?: string }) {
  const [state, action] = useActionState<FormState | null, FormData>(submitVolunteer, null)

  if (state?.ok)
    return (
      <div className="card p-8 text-center sm:p-10" id="apply">
        <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green text-white"><CheckCircle2 size={40} /></span>
        <h2 className="mt-6 text-3xl font-bold">Asante!</h2>
        <p className="mt-3 text-muted">{state.message}</p>
        <ol className="mx-auto mt-8 max-w-sm space-y-3 text-left text-sm">
          <li className="flex gap-3"><b className="text-green">1.</b> We read every application, usually within a week.</li>
          <li className="flex gap-3"><b className="text-green">2.</b> Your county lead calls or emails you for a short chat.</li>
          <li className="flex gap-3"><b className="text-green">3.</b> Together, we find the right first activity for you.</li>
        </ol>
        <Link href="/news" className="btn-outline mt-8">Read our stories meanwhile</Link>
      </div>
    )

  return (
    <form action={action} className="relative overflow-hidden bg-white shadow-[0_30px_70px_-35px_rgba(15,47,87,.55)]" id="apply">
      <Honeypot />
      <div className="bg-[linear-gradient(110deg,#2e8b34,#3f9e3a_55%,#7cc242)] px-7 py-6 text-white sm:px-9">
        <p className="text-xs font-bold uppercase tracking-[0.25em] text-white/80">Volunteer sign-up</p>
        <p className="mt-1 font-display text-2xl font-bold">Join us in about two minutes</p>
      </div>

      <div className="space-y-6 p-7 sm:p-9">
        <Step n={1} title="About you">
          <div>
            <label className="label" htmlFor="v-name">Full name</label>
            <input id="v-name" name="full_name" required autoComplete="name" className="field" placeholder="e.g. Grace Wanjiru" />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="v-phone">Phone</label>
              <input id="v-phone" name="phone" type="tel" placeholder="07XX XXX XXX" autoComplete="tel" className="field" />
            </div>
            <div>
              <label className="label" htmlFor="v-email">Email</label>
              <input id="v-email" name="email" type="email" required autoComplete="email" className="field" placeholder="you@example.com" />
            </div>
          </div>
        </Step>

        <Step n={2} title="Where and when">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="v-county">County</label>
              <select id="v-county" name="county" defaultValue={county ?? ""} className="field">
                <option value="">Any county</option>
                {counties.map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
            {roles.length > 0 && (
              <div>
                <label className="label" htmlFor="v-role">Role (optional)</label>
                <select id="v-role" name="role" className="field" defaultValue="">
                  <option value="">Any role</option>
                  {roles.map((r) => <option key={r.name} value={r.name}>{r.title}{r.county ? ` · ${r.county}` : ""}</option>)}
                </select>
              </div>
            )}
          </div>
          <div>
            <p className="label flex items-center gap-2"><CalendarDays size={15} /> When can you help?</p>
            <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Availability">
              {AVAILABILITY.map((a) => <Chip key={a} type="radio" name="availability" value={a}>{a}</Chip>)}
            </div>
          </div>
        </Step>

        <Step n={3} title="How you’d like to help">
          <div>
            <p className="label flex items-center gap-2"><Briefcase size={15} /> Your skills (choose any)</p>
            <div className="grid grid-cols-2 gap-2">
              {SKILLS.map(({ value, icon: Icon }) => (
                <Chip key={value} type="checkbox" name="skills" value={value}><Icon size={16} /> {value}</Chip>
              ))}
            </div>
          </div>
          <div>
            <label className="label" htmlFor="v-msg">Anything else? (optional)</label>
            <textarea id="v-msg" name="message" rows={3} className="field" placeholder="Tell us a little about yourself, or what you’d love to do." />
          </div>
        </Step>

        <div className="space-y-4 border-t border-line pt-6">
          <Consent>
            I agree to the Foundation storing my details to contact me about volunteering. <Link href="/privacy" className="underline">Privacy policy</Link>
          </Consent>
          <FormMessage state={state} />
          <SubmitButton className="btn-green w-full py-4 text-base" pendingText="Sending your application…">Send my application</SubmitButton>
        </div>
      </div>
    </form>
  )
}
