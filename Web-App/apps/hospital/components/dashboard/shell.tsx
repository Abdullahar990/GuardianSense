"use client"

import { useEffect, useState, type ReactNode } from "react"
import { useRouter } from "next/navigation"
import { useSession } from "../auth/use-session"
import { Sidebar } from "./sidebar"
import { Header } from "./header"
import type { Hospital } from "@/lib/api"

/** Sidebar, header and the signed-in guard for every signed-in page. */
export function Shell({ active, children }: { active: string; children: (hospital: Hospital) => ReactNode }) {
  const session = useSession()
  const router = useRouter()
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    if (session === null) router.replace("/login")
  }, [session, router])

  if (!session) return <p role="status" className="p-8 text-gray-600">Loading…</p>

  return (
    <div className="flex min-h-[calc(100vh-var(--banner,0px))] bg-gray-50">
      <Sidebar hospital={session.account} activeItem={active} open={menuOpen} onClose={() => setMenuOpen(false)} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Header hospital={session.account} menuOpen={menuOpen} onMenu={() => setMenuOpen(true)} />
        <main className="flex-1 p-4 sm:p-6">{children(session.account)}</main>
      </div>
    </div>
  )
}
