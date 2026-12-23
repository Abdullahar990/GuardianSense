import type { Admin } from "@/lib/api"

export function Header({ admin, menuOpen, onMenu }: { admin: Admin; menuOpen: boolean; onMenu: () => void }) {
  return (
    <header className="flex h-16 items-center justify-between gap-3 border-b border-gray-100 bg-white px-4 sm:px-6">
      <button
        onClick={onMenu}
        aria-label="Open menu"
        aria-expanded={menuOpen}
        aria-controls="sidebar"
        className="rounded-lg p-2 text-gray-700 hover:bg-gray-100 lg:invisible"
      >
        <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path strokeLinecap="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>
      <div className="flex min-w-0 items-center gap-3">
        <p className="truncate text-sm font-medium text-gray-900">{admin.name}</p>
        <div aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-violet-700 text-sm font-semibold text-white">
          {admin.name.charAt(0)}
        </div>
      </div>
    </header>
  )
}
