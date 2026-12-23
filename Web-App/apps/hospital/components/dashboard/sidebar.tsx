"use client"

import {
  HeartIcon,
  LayoutDashboardIcon,
  AlertTriangleIcon,
  HistoryIcon,
  UserIcon,
  SettingsIcon,
} from "../shared/icons"
import Link from "next/link"
import { useCallback, useEffect, useRef } from "react"
import { useLoad } from "../shared/load"
import { clearSession, fetchBoard, type Hospital } from "@/lib/api"

interface SidebarProps {
  hospital: Hospital
  activeItem: string
  open: boolean
  onClose: () => void
}

export function Sidebar({ hospital, activeItem, open, onClose }: SidebarProps) {
  // Badge only: the page itself reports load errors.
  const { data } = useLoad(useCallback(() => fetchBoard(hospital.hospital_id), [hospital.hospital_id]))
  const activeCount = data ? data.open.length + data.unassigned.length : 0

  const navItems = [
    { icon: LayoutDashboardIcon, label: "Dashboard", href: "/dashboard" },
    { icon: AlertTriangleIcon, label: "Active Incidents", badge: activeCount, href: "/active-incidents" },
    { icon: HistoryIcon, label: "Incident History", href: "/incident-history" },
    { icon: UserIcon, label: "Profile", href: "/profile" },
    { icon: SettingsIcon, label: "Settings", href: "/settings" },
  ]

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
      <div className="flex items-center gap-3 mb-8 px-2">
        <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
          <HeartIcon className="w-6 h-6 text-white" />
        </div>
        <div>
          <p className="text-white font-bold">GuardianSense</p>
          <p className="text-teal-50 text-xs">Medical Center</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1">
        {navItems.map((item) => {
          const isActive = item.label === activeItem
          return (
            <Link
              key={item.label}
              href={item.href}
              onClick={() => drawer.current?.close()}
              aria-current={isActive ? "page" : undefined}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                isActive ? "bg-amber-400 text-gray-900 font-medium shadow-lg" : "text-teal-50 hover:bg-white/10"
              }`}
            >
              <item.icon className="w-5 h-5" />
              <span>{item.label}</span>
              {item.badge !== undefined && item.badge > 0 && (
                <span
                  className={`ml-auto text-xs px-2 py-0.5 rounded-full ${
                    isActive ? "bg-gray-900 text-white" : "bg-red-600 text-white"
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </Link>
          )
        })}
      </nav>

      {/* Logout */}
      <button
        onClick={clearSession}
        className="flex items-center gap-3 px-4 py-3 rounded-xl bg-red-600 text-white hover:bg-red-700 transition-all mt-auto shadow-md font-medium"
      >
        <LogOutIcon className="w-5 h-5" />
        <span>Logout</span>
      </button>
    </>
  )

  return (
    <>
      <aside className="hidden w-64 shrink-0 flex-col overflow-y-auto bg-gradient-to-b from-teal-700 to-teal-800 p-4 lg:sticky lg:top-[var(--banner,0px)] lg:flex lg:h-[calc(100vh-var(--banner,0px))]">
        {content}
      </aside>
      <dialog
        id="sidebar"
        ref={drawer}
        aria-label="Menu"
        onClose={onClose}
        onClick={(e) => e.target === e.currentTarget && drawer.current?.close()}
        className="m-0 h-dvh max-h-none w-64 overflow-y-auto bg-gradient-to-b from-teal-700 to-teal-800 p-0 backdrop:bg-black/50 open:flex open:flex-col"
      >
        <div className="flex min-h-full flex-col p-4">
          <button onClick={() => drawer.current?.close()} className="self-end px-4 py-2 text-sm text-white underline">
            Close menu
          </button>
          {content}
        </div>
      </dialog>
    </>
  )
}

function LogOutIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </svg>
  )
}
