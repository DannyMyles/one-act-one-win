export function PageSkeleton() {
  return (
    <div className="container-x animate-pulse py-16" aria-busy="true" aria-label="Loading">
      <div className="h-4 w-32 bg-line" />
      <div className="mt-5 h-10 w-2/3 bg-line" />
      <div className="mt-4 h-5 w-1/2 bg-line" />
      <div className="mt-12 grid gap-6 md:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-72 bg-canvas" />
        ))}
      </div>
    </div>
  )
}
