"use client"

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="narrow">
      <h1>Something went wrong on this page.</h1>
      <button type="button" onClick={reset} className="btn btn-primary">Retry</button>
    </main>
  )
}
