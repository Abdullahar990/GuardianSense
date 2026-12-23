"use client"

import Link from "next/link"
import { useState } from "react"
import { ChevronLeft } from "lucide-react"
import { api, DEMO } from "@/lib/api"
import { Alert } from "./load"

/** [key, label, extra input attributes] */
export type Field = [string, string, React.InputHTMLAttributes<HTMLInputElement>?]

export function Register({ title, path, fields, numbers = [] }: { title: string; path: string; fields: Field[]; numbers?: string[] }) {
  const [form, setForm] = useState<Record<string, string>>({})
  const [agreed, setAgreed] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")

  const all: Field[] = [
    ...fields,
    ["password", "Password (at least 8 characters)", { type: "password", minLength: 8, autoComplete: "new-password" }],
    ["confirm_password", "Confirm password", { type: "password", minLength: 8, autoComplete: "new-password" }],
  ]

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setSuccess("")
    if (form.password !== form.confirm_password) return setError("Passwords do not match.")
    setBusy(true)
    try {
      const body: Record<string, unknown> = { ...form, confirm_password: undefined }
      for (const key of numbers) body[key] = Number(form[key])
      await api(path, "POST", body)
      setSuccess("Registration received. It waits for admin approval.")
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="narrow">
      <Link href="/login" className="btn btn-plain"><ChevronLeft className="icon" aria-hidden="true" />Back to login</Link>
      <h1>{title}</h1>
      <Alert>{error}</Alert>
      {success && <p role="status" className="note">{success}</p>}
      {DEMO && <p className="note">Registration is off in this demo.</p>}
      <form className="panel form" onSubmit={submit}>
        <fieldset disabled={DEMO} className="form">
          {all.map(([key, label, attrs]) => (
            <label key={key}>
              {label}
              <input
                required
                {...attrs}
                value={form[key] ?? ""}
                onChange={(e) => {
                  setForm((old) => ({ ...old, [key]: e.target.value }))
                  setError("")
                  setSuccess("")
                }}
              />
            </label>
          ))}
          <label className="check">
            <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />
            I confirm that the information above is correct.
          </label>
          <button type="submit" className="btn btn-primary" disabled={!agreed || busy}>{busy ? "Submitting…" : "Submit registration"}</button>
        </fieldset>
      </form>
    </main>
  )
}
