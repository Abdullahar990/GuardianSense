"use client"

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react"

const REFRESH_MS = 60_000
const reloaders = new Set<() => Promise<void>>()

/** Reloads everything on screen; resolves once the new data is set. */
export const refreshAll = () => Promise.all([...reloaders].map((reload) => reload()))

/** `load` must be stable: a module function or wrapped in useCallback. */
export function useLoad<T>(load: () => Promise<T>) {
  const [state, setState] = useState<{ data?: T; error: string }>({ error: "" })
  const latest = useRef(0)
  const pending = useRef(false)

  const fetchNow = useCallback(() => {
    const id = ++latest.current
    pending.current = true
    // Only the newest request may write, so a slow old one cannot bring stale data back.
    const done = (next: (s: { data?: T; error: string }) => { data?: T; error: string }) => {
      if (id !== latest.current) return
      pending.current = false
      setState(next)
    }
    return load().then(
      (data) => done(() => ({ data, error: "" })),
      (e: Error) => done((s) => ({ data: s.data, error: e.message })),
    )
  }, [load])

  useEffect(() => {
    const refresh = () => {
      if (document.visibilityState === "visible" && !pending.current) fetchNow()
    }
    fetchNow()
    reloaders.add(fetchNow)
    const timer = setInterval(refresh, REFRESH_MS)
    document.addEventListener("visibilitychange", refresh)
    const requests = latest
    return () => {
      requests.current++
      pending.current = false
      reloaders.delete(fetchNow)
      clearInterval(timer)
      document.removeEventListener("visibilitychange", refresh)
    }
  }, [fetchNow])

  const reload = useCallback(() => {
    setState((s) => ({ data: s.data, error: "" }))
    fetchNow()
  }, [fetchNow])

  return { ...state, reload }
}

export function LoadState<T>({
  data,
  error,
  reload,
  busy,
  children,
}: {
  data?: T
  error: string
  reload: () => void
  busy?: boolean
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
      {data !== undefined ? (
        // Off while an action runs, and while the list on screen may be out of date.
        <fieldset disabled={busy || !!error} className="contents">{children(data)}</fieldset>
      ) : (
        !error && <p role="status" className="p-4 text-gray-600">Loading…</p>
      )}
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
export function useAction() {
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
      // Also after a failure: a 409 means the list is out of date. Busy until the new data is set.
      await refreshAll()
      setBusy(null)
    }
  }

  return { busy, error, run }
}
