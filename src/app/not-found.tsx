import Link from "next/link"

export default function NotFound() {
  return (
    <section className="container-x flex flex-1 flex-col items-center justify-center py-24 text-center">
      <p className="font-display text-7xl font-extrabold text-lime">404</p>
      <h1 className="mt-4 text-3xl font-extrabold">We couldn’t find that page</h1>
      <p className="mt-3 text-muted">It may have moved. Try the home page instead.</p>
      <Link href="/" className="btn-green mt-8">Go home</Link>
    </section>
  )
}
