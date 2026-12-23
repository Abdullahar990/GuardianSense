"use client"

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="p-8">
      <h1 className="text-xl font-bold text-gray-900">Something went wrong on this page.</h1>
      <button onClick={reset} className="mt-4 rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white">
        Retry
      </button>
    </main>
  )
}
