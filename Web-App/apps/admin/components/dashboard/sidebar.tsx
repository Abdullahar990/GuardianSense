"use client"

import { useEffect, useRef } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { clearSession } from "@/lib/api"
import {
  ShieldIcon,
  LayoutDashboardIcon,
  BuildingIcon,
  BadgeIcon,
  FileTextIcon,
  ClockIcon,
  SettingsIcon,
  KeyRoundIcon,
} from "../../components/shared/icons"

const navItems = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboardIcon },
  { name: "Hospital Data", href: "/dashboard/hospital", icon: BuildingIcon },
  { name: "Police Data", href: "/dashboard/police", icon: BadgeIcon },
  { name: "Reports", href: "/dashboard/reports", icon: FileTextIcon },
  { name: "Access Management", href: "/dashboard/access", icon: KeyRoundIcon },
  { name: "Activity Log", href: "/dashboard/activity", icon: ClockIcon },
  { name: "Settings", href: "/dashboard/settings", icon: SettingsIcon },
]

export function Sidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const pathname = usePathname()

  const drawer = useRef<HTMLDialogElement>(null)

  // showModal() moves focus in, keeps it there, closes on Escape and hands focus back.
  useEffect(() => {
    if (!open) return
    drawer.current?.showModal()
    const wide = window.matchMedia("(min-width: 1024px)")
    const close = () => drawer.current?.close()
    wide.addEventListener("change", close)
    return () => wide.removeEventListener("change", close)
  }, [open])

  const content = (
    <>
      {/* Logo */}
      <div className="p-4 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
          <ShieldIcon className="w-6 h-6 text-white" />
        </div>
        <div>
          <p className="font-bold text-sm">GuardianSense</p>
          <p className="text-[10px] text-violet-100">Administration Center</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems.map((item) => {
          const isActive = pathname === item.href
          return (
            <Link
              key={item.name}
              href={item.href}
              onClick={() => drawer.current?.close()}
              aria-current={isActive ? "page" : undefined}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                isActive ? "bg-pink-700 text-white" : "text-violet-100 hover:bg-white/10"
              }`}
            >
              <item.icon className="w-4 h-4" />
              {item.name}
            </Link>
          )
        })}
      </nav>
        <button onClick={clearSession} className="m-3 rounded-lg border border-white/30 px-3 py-2.5 text-sm font-medium hover:bg-white/10">
          Logout
        </button>
    </>
  )

  return (
    <>
      <aside className="hidden w-[220px] shrink-0 flex-col overflow-y-auto bg-gradient-to-b from-violet-700 to-violet-900 text-white lg:sticky lg:top-[var(--banner,0px)] lg:flex lg:h-[calc(100vh-var(--banner,0px))]">
        {content}
      </aside>
      <dialog
        id="sidebar"
        ref={drawer}
        aria-label="Menu"
        onClose={onClose}
        onClick={(e) => e.target === e.currentTarget && drawer.current?.close()}
        className="m-0 h-dvh max-h-none w-[220px] overflow-y-auto bg-gradient-to-b from-violet-700 to-violet-900 p-0 text-white backdrop:bg-black/50 open:flex open:flex-col"
      >
        <div className="flex min-h-full flex-col">
          <button onClick={() => drawer.current?.close()} className="self-end px-4 py-2 text-sm text-white underline">
            Close menu
          </button>
          {content}
        </div>
      </dialog>
    </>
  )
}
