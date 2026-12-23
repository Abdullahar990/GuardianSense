"use client"

import { useCallback, useEffect, useState, type ReactNode } from "react"

/** `load` must be stable: a module function or wrapped in useCallback. */
export function useLoad<T>(load: () => Promise<T>, pollMs = 0) {
  const [state, setState] = useState<{ data?: T; error: string }>({ error: "" })
  const [tick, setTick] = useState(0)

  useEffect(() => {
    let live = true
    const run = () =>
      load().then(
        (data) => live && setState({ data, error: "" }),
        (e: Error) => live && setState((s) => ({ data: s.data, error: e.message })),
      )
    run()
    const timer = pollMs ? setInterval(run, pollMs) : undefined
    return () => {
      live = false
      clearInterval(timer)
    }
  }, [load, pollMs, tick])

  const reload = useCallback(() => {
    setState((s) => ({ data: s.data, error: "" }))
    setTick((t) => t + 1)
  }, [])

  return { ...state, reload }
}

export function LoadState<T>({
  data,
  error,
  reload,
  children,
}: {
  data?: T
  error: string
  reload: () => void
  children: (data: T) => ReactNode
}) {
  return (
    <>
      {error && (
        <div role="alert" className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700">
          <span>{error}</span>
          <button onClick={reload} className="rounded-lg bg-gray-900 px-4 py-2 text-white hover:bg-gray-700">
            Retry
          </button>
        </div>
      )}
      {data !== undefined ? children(data) : !error && <p role="status" className="p-4 text-gray-600">Loading…</p>}
    </>
  )
}

export function Alert({ children }: { children: ReactNode }) {
  if (!children) return null
  return (
    <p role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm font-medium text-red-700">
      {children}
    </p>
  )
}

/** One button action at a time: `busy` is its key, `error` the server's message. */
export function useAction(after?: () => void) {
  const [busy, setBusy] = useState<string | number | null>(null)
  const [error, setError] = useState("")

  const run = async (key: string | number, action: () => Promise<unknown>) => {
    setBusy(key)
    setError("")
    try {
      await action()
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setBusy(null)
      after?.() // also after a failure: a 409 means the list is out of date
    }
  }

  return { busy, error, run }
}
