"use client"

import { useState } from "react"
import { api, DEMO } from "@/lib/api"
import { Alert } from "./load"

export function Password() {
  const [current, setCurrent] = useState("")
  const [next, setNext] = useState("")
  const [confirm, setConfirm] = useState("")
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [busy, setBusy] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setSuccess("")
    if (next !== confirm) return setError("New passwords do not match")
    setBusy(true)
    try {
      await api("/api/auth/change-password", "POST", { currentPassword: current, newPassword: next })
      setSuccess("Password updated.")
      setCurrent("")
      setNext("")
      setConfirm("")
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setBusy(false)
    }
  }

  const field = (label: string, value: string, set: (v: string) => void, min?: number) => (
    <label>
      {label}
      <input type="password" required minLength={min} value={value} onChange={(e) => set(e.target.value)} />
    </label>
  )

  return (
    <section className="panel" aria-labelledby="password-title">
      <h2 id="password-title">Change password</h2>
      {DEMO && <p className="note">Changing the password is off in this demo.</p>}
      <form className="form" onSubmit={submit}>
        <fieldset disabled={DEMO} className="form">
          {field("Current password", current, setCurrent)}
          {field("New password (at least 8 characters)", next, setNext, 8)}
          {field("Confirm new password", confirm, setConfirm, 8)}
          <Alert>{error}</Alert>
          {success && <p role="status" className="note">{success}</p>}
          <button type="submit" className="btn btn-primary" disabled={busy}>{busy ? "Updating…" : "Update password"}</button>
        </fieldset>
      </form>
    </section>
  )
}
