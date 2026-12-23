"use client"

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

  return (
    <>
      {open && <div aria-hidden="true" onClick={onClose} className="fixed inset-0 z-40 bg-black/50 lg:hidden" />}
      <aside
        id="sidebar"
        onKeyDown={(e) => e.key === "Escape" && onClose()}
        className={`${open ? "fixed inset-y-0 left-0 z-50 flex" : "hidden"} w-[220px] shrink-0 flex-col overflow-y-auto bg-gradient-to-b from-violet-700 to-violet-900 text-white lg:sticky lg:top-[var(--banner,0px)] lg:z-auto lg:flex lg:h-[calc(100vh-var(--banner,0px))]`}
      >
        {open && (
          <button autoFocus onClick={onClose} className="self-end px-4 pt-3 text-sm underline lg:hidden">
            Close menu
          </button>
        )}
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
              onClick={onClose}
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
      </aside>
    </>
  )
}
