import Link from "next/link"

export const metadata = { title: "No access" }

export default function NoAccess() {
  return (
    <div className="font-ui flex min-h-dvh items-center justify-center bg-[#f4f6f9] p-6">
      <div className="card max-w-md p-8 text-center">
        <h1 className="text-2xl font-extrabold">Your role doesn’t include this page</h1>
        <p className="mt-3 text-muted">Ask an OAOW Administrator if you need access.</p>
        <Link href="/admin" className="btn-navy mt-6">Back to dashboard</Link>
      </div>
    </div>
  )
}
