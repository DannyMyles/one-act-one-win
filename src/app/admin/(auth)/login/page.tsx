import { Suspense } from "react"
import { LoginForm } from "@/components/admin/auth-forms"

export const metadata = { title: "Sign in" }

export default function LoginPage({ searchParams }: PageProps<"/admin/login">) {
  return (
    <Suspense>
      <Form searchParams={searchParams} />
    </Suspense>
  )
}

async function Form({ searchParams }: { searchParams: PageProps<"/admin/login">["searchParams"] }) {
  const p = await searchParams
  return <LoginForm next={typeof p.next === "string" ? p.next : undefined} expired={p.expired === "1"} />
}
