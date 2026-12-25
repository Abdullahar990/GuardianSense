"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect, useState, useSyncExternalStore } from "react"
import { Eye, EyeOff, type LucideIcon } from "lucide-react"
import { DEMO, login } from "@/lib/api"
import { Alert } from "./load"
import { QueueList } from "./QueueList"
import type { Row } from "./incidents"
import { useSession } from "./use-session"

const noChange = () => () => {}

// The demo's own made-up incidents, shown behind the glass so a visitor sees what is inside.
const PREVIEW: Row[] = ([[1, "Unassigned", "6", 31.5, 74.3], [2, "Pending", "18", 31.55, 74.35], [3, "En Route", "41", 31.45, 74.25], [4, "Unassigned", "55", 31.6, 74.4]] as const).map(
  ([id, state, minutes, latitude, longitude]) => ({ id, state, age: `${minutes} minutes ago`, latitude, longitude }),
)

export function Login({ name, icon: Icon, about, email: demoEmail, others, register }: { name: string; icon: LucideIcon; about: string; email: string; others: [string, string | undefined][]; register?: boolean }) {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [show, setShow] = useState(false)
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)
  const router = useRouter()
  const session = useSession()
  const ended = useSyncExternalStore(noChange, () => location.search.includes("ended=1"), () => false)

  useEffect(() => {
    if (session) router.replace("/dashboard")
  }, [session, router])

  const signIn = async (email: string, password: string) => {
    setError("")
    setBusy(true)
    try {
      await login(email, password)
    } catch (err) {
      setError((err as Error).message)
      setBusy(false)
    }
  }
  const useDemo = () => {
    setEmail(demoEmail)
    setPassword("guardian-demo")
    signIn(demoEmail, "guardian-demo")
  }

  return (
    <main className="login">
      <div className="preview" aria-hidden="true" inert>
        {/* Admins (the only portal without registration) read incidents but cannot dispatch. */}
        <QueueList rows={PREVIEW} readOnly={!register} />
      </div>
      {/* No lens here: drawing it over a whole card blocks a slow phone for seconds. */}
      <div className="login-card glass">
        <p className="login-mark"><Icon className="icon" aria-hidden="true" />GuardianSense, a student project</p>
        <h1>{name}</h1>
        <p>{about}</p>
        {ended && !error && <p role="status" className="note">Your session has ended</p>}
        <Alert>{error}</Alert>
        {DEMO && <button type="button" className="btn btn-primary wide" disabled={busy} onClick={useDemo}>Use the demo login</button>}
        <form
          className="form"
          onSubmit={(e) => {
            e.preventDefault()
            signIn(email, password)
          }}
        >
          <label>
            Email
            <input type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} />
          </label>
          <div className="password">
            <label htmlFor="password">Password</label>
            <input id="password" type={show ? "text" : "password"} autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
            <button type="button" className="icon-btn" aria-label={show ? "Hide password" : "Show password"} onClick={() => setShow(!show)}>
              {show ? <EyeOff className="icon" aria-hidden="true" /> : <Eye className="icon" aria-hidden="true" />}
            </button>
          </div>
          <button type="submit" className={`btn wide ${DEMO ? "btn-plain" : "btn-primary"}`} disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
        </form>
        <nav className="links" aria-label="Other portals">
          {register && <Link href="/register">Request access</Link>}
          {others.map(([text, url]) => url && <a key={text} href={url}>{text}</a>)}
        </nav>
      </div>
    </main>
  )
}
