"use client"

import { useMemo, useSyncExternalStore } from "react"
import { parseSession, readSession } from "@/lib/api"

const subscribe = (onChange: () => void) => {
  window.addEventListener("session", onChange)
  window.addEventListener("storage", onChange)
  return () => {
    window.removeEventListener("session", onChange)
    window.removeEventListener("storage", onChange)
  }
}

/** undefined while the page hydrates, null when signed out. */
export function useSession() {
  const raw = useSyncExternalStore(subscribe, readSession, () => undefined)
  return useMemo(() => (raw === undefined ? undefined : parseSession(raw)), [raw])
}
