"use client"

import { useCallback } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  PoliceBadgeIcon,
  LayoutDashboardIcon,
  AlertTriangleIcon,
  FolderIcon,
  UserIcon,
  SettingsIcon,
} from "../shared/icons"
import { useLoad } from "../shared/load"
import { clearSession, fetchIncidents } from "@/lib/api"

const navItems = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboardIcon },
  { name: "Active Incidents", href: "/dashboard/incidents", icon: AlertTriangleIcon, hasBadge: true },
  { name: "Case History", href: "/dashboard/cases", icon: FolderIcon },
  { name: "Profile", href: "/dashboard/profile", icon: UserIcon },
  { name: "Settings", href: "/dashboard/settings", icon: SettingsIcon },
]

export function Sidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const pathname = usePathname()
  // Badge only: the page itself reports load errors.
  const { data } = useLoad(useCallback(() => fetchIncidents(), []), 15000)
  const incidentCount = data?.length ?? 0

  return (
    <>
      {open && <div aria-hidden="true" onClick={onClose} className="fixed inset-0 z-40 bg-black/50 lg:hidden" />}
      <aside
        id="sidebar"
        onKeyDown={(e) => e.key === "Escape" && onClose()}
        className={`${open ? "fixed inset-y-0 left-0 z-50 flex" : "hidden"} w-56 shrink-0 flex-col overflow-y-auto bg-gradient-to-b from-blue-600 to-blue-700 text-white lg:sticky lg:top-[var(--banner,0px)] lg:z-auto lg:flex lg:h-[calc(100vh-var(--banner,0px))]`}
      >
        {open && (
          <button autoFocus onClick={onClose} className="self-end px-4 pt-3 text-sm underline lg:hidden">
            Close menu
          </button>
        )}
      {/* Logo */}
      <div className="p-4 flex items-center gap-3">
        <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
          <PoliceBadgeIcon className="w-6 h-6 text-white" />
        </div>
        <div>
          <p className="font-bold text-sm">GuardianSense</p>
          <p className="text-xs text-blue-50">Command Center</p>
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
              onClick={onClose}
              aria-current={isActive ? "page" : undefined}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive ? "bg-white text-blue-600" : "text-blue-50 hover:bg-white/10"
              }`}
            >
              <item.icon className="w-5 h-5" />
              <span className="flex-1">{item.name}</span>
              {item.hasBadge && incidentCount > 0 && (
                <span
                  className={`px-2 py-0.5 text-xs rounded-full ${
                    isActive ? "bg-blue-100 text-blue-800" : "bg-red-600 text-white"
                  }`}
                >
                  {incidentCount}
                </span>
              )}
            </Link>
          )
        })}
      </nav>

      {/* Logout */}
      <div className="px-3 py-4 border-t border-blue-500/30">
        <button
          onClick={clearSession}
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-white hover:bg-white/10 w-full transition-colors"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
          </svg>
          <span>Logout</span>
        </button>
      </div>
    </aside>
    </>
  )
}
