"use client"

import Link from "next/link"

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="narrow">
      <h1>Something went wrong on this page.</h1>
      <button type="button" onClick={reset} className="btn btn-primary">Retry</button>
    </main>
  )
}

export function NotFound() {
  return (
    <main className="narrow">
      <h1>This page does not exist.</h1>
      <Link href="/dashboard" className="btn btn-primary">Go to the portal</Link>
    </main>
  )
}
