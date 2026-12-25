"use client"

import { useState } from "react"
import { api, DEMO, saveSession, type Station } from "@/lib/api"
import { portal } from "@/portal"
import { Chrome } from "@/shared/Chrome"
import { Alert } from "@/shared/load"
import { Password } from "@/shared/Password"
import { Status } from "@/shared/status"
import { useSession } from "@/shared/use-session"

export default function AccountPage() {
  return (
    <Chrome portal={portal}>
      {(station) => (
        <>
          <h1>Account</h1>
          <div className="columns">
            <Details station={station} />
            <Password />
          </div>
        </>
      )}
    </Chrome>
  )
}

const FIELDS = [
  ["station_name", "Station name", "text"],
  ["email", "Email", "email"],
  ["phone", "Phone", "tel"],
  ["city", "City", "text"],
  ["address", "Address", "text"],
] as const

function Details({ station }: { station: Station }) {
  const session = useSession()
  const [form, setForm] = useState({ station_name: station.station_name, email: station.email, phone: station.phone, city: station.city, address: station.address })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")

  const save = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError("")
    setSuccess("")
    try {
      const updated = await api<Station>(`/api/police/${station.station_id}`, "PUT", form)
      saveSession({ token: session?.token, account: { ...station, ...updated } })
      setSuccess("Profile updated.")
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="panel" aria-labelledby="details-title">
      <h2 id="details-title">{station.station_name}</h2>
      <p><Status state={station.is_active ? "Active" : "Inactive"} /> <span>· Station ID {station.station_id}</span></p>
      {DEMO && <p className="note">Editing the profile is off in this demo.</p>}
      <form className="form" onSubmit={save}>
        <fieldset disabled={DEMO} className="form">
          {FIELDS.map(([key, label, type]) => (
            <label key={key}>
              {label}
              <input
                type={type}
                required
                value={form[key]}
                onChange={(e) => setForm((old) => ({ ...old, [key]: e.target.value }))}
                {...(key === "phone" && { maxLength: 20, pattern: "[0-9 \\(\\)+\\-]+", title: "Up to 20 characters: digits, spaces, + - ( )" })}
              />
            </label>
          ))}
          <Alert>{error}</Alert>
          {success && <p role="status" className="note">{success}</p>}
          <button type="submit" className="btn btn-primary" disabled={busy}>{busy ? "Saving…" : "Save changes"}</button>
        </fieldset>
      </form>
    </section>
  )
}
