"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { createContext, useCallback, useContext, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react"
import { LogOut, User, type LucideIcon } from "lucide-react"
import { clearSession, type Session } from "@/lib/api"
import { initRefraction } from "./glass.js"
import { setTheme, watchTheme } from "./theme"
import { useSession } from "./use-session"

export type Account = Session["account"]

export interface Portal {
  name: string
  icon: LucideIcon
  /** `also` lists older URLs that show the same section. */
  /** `tab`: only in the phone tab bar; wide screens have it in the account menu. */
  nav: { href: string; label: string; icon: LucideIcon; also?: string[]; tab?: boolean }[]
  accountHref: string
  accountPaths: string[]
  accountName: (account: Account) => string
}

const ToastContext = createContext<(message: string) => void>(() => {})
export const useToast = () => useContext(ToastContext)

function Menu({ portal, name, open, onClose, buttonRef }: { portal: Portal; name: string; open: boolean; onClose: () => void; buttonRef: React.RefObject<HTMLButtonElement | null> }) {
  const ref = useRef<HTMLDivElement>(null)
  const dark = useSyncExternalStore(watchTheme, () => document.documentElement.dataset.theme === "dark", () => false)

  useEffect(() => {
    if (!open) return
    ref.current!.querySelector("a")!.focus()
    const outside = (e: Event) => {
      if (!ref.current!.contains(e.target as Node) && !buttonRef.current!.contains(e.target as Node)) onClose()
    }
    const escape = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return
      onClose()
      buttonRef.current!.focus()
    }
    document.addEventListener("pointerdown", outside)
    document.addEventListener("focusin", outside)
    document.addEventListener("keydown", escape)
    return () => {
      document.removeEventListener("pointerdown", outside)
      document.removeEventListener("focusin", outside)
      document.removeEventListener("keydown", escape)
    }
  }, [open, onClose, buttonRef])

  return (
    <div ref={ref} id="account-menu" className="menu glass" data-refract hidden={!open}>
      <Link className="row" href={portal.accountHref} onClick={onClose}>
        <span className="menu-name">{name}</span>
        <User className="icon" aria-hidden="true" />
      </Link>
      <label className="row">
        Dark appearance
        <input className="switch" type="checkbox" role="switch" checked={dark} onChange={(e) => setTheme(e.target.checked)} />
      </label>
      <button type="button" className="row" onClick={clearSession}>
        Sign out
        <LogOut className="icon" aria-hidden="true" />
      </button>
    </div>
  )
}

/** Top bar, phone tabs, toasts and the signed-in guard for every page behind the login. */
export function Chrome({ portal, children }: { portal: Portal; children: (account: Account) => ReactNode }) {
  const session = useSession()
  const router = useRouter()
  const pathname = usePathname()
  const [menu, setMenu] = useState(false)
  const [toast, setToast] = useState({ message: "", open: false })
  const button = useRef<HTMLButtonElement>(null)
  const closeMenu = useCallback(() => setMenu(false), [])
  const say = useCallback((message: string) => setToast({ message, open: true }), [])
  const signedIn = !!session

  useEffect(() => {
    if (session === null) router.replace("/login")
  }, [session, router])
  useEffect(() => (signedIn ? initRefraction() : undefined), [signedIn])
  useEffect(() => {
    if (!toast.open) return
    const timer = setTimeout(() => setToast((old) => ({ ...old, open: false })), 3200)
    return () => clearTimeout(timer)
  }, [toast])

  if (!session) return <p role="status" className="quiet page">Loading…</p>

  const account = portal.accountName(session.account)
  const current = (paths: string[]) => (paths.includes(pathname) ? ("page" as const) : undefined)
  const links = (tabs: boolean) =>
    portal.nav.filter((n) => tabs || !n.tab).map(({ href, label, icon: Icon, also = [] }) => (
      <Link key={href} className={tabs ? undefined : "btn btn-bar"} href={href} aria-current={current([href, ...also])}>
        {tabs && <Icon className="icon" aria-hidden="true" />}
        {label}
      </Link>
    ))

  return (
    <ToastContext.Provider value={say}>
      <div className="top-wrap">
        <header className="top glass" data-refract>
          <Link href={portal.nav[0].href} className="brand">
            <portal.icon className="icon brand-icon" aria-hidden="true" />
            {portal.name}
          </Link>
          <nav className="top-links" aria-label="Main">{links(false)}</nav>
          <button ref={button} type="button" className="btn btn-bar account" aria-label={`Account: ${account}`} aria-expanded={menu} aria-controls="account-menu" aria-current={current(portal.accountPaths)} onClick={() => setMenu((open) => !open)}>
            <User className="icon" aria-hidden="true" />
            <span>{account}</span>
          </button>
        </header>
        <Menu portal={portal} name={account} open={menu} onClose={closeMenu} buttonRef={button} />
      </div>
      <nav className="tabs glass" data-refract aria-label="Main">{links(true)}</nav>
      <main className="page wrap">{children(session.account)}</main>
      <div className="toast glass" role="status" hidden={!toast.open}>{toast.message}</div>
    </ToastContext.Provider>
  )
}
