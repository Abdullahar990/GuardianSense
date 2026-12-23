"use client"

import { useState } from "react"
import { Shell } from "../../../../components/dashboard/shell"
import { useSession } from "../../../../components/auth/use-session"
import {
  BuildingIcon,
  MailIcon,
  PhoneIcon,
  EditIcon,
  SaveIcon,
} from "../../../../components/shared/icons"

import { api, DEMO, saveSession, type Station } from "@/lib/api"

export default function ProfilePage() {
  return <Shell>{(station) => <Content station={station} />}</Shell>
}

function Content({ station }: { station: Station }) {
  const session = useSession()
  const [isEditing, setIsEditing] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")

  const [form, setForm] = useState({
    station_name: station.station_name,
    address: station.address,
    city: station.city,
    phone: station.phone,
    email: station.email,
  })

  const handleChange = (field: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm(prev => ({ ...prev, [field]: e.target.value }))
  }

  const handleSave = async () => {
    // No <form> here, so ask the input for its pattern check.
    if (!document.querySelector<HTMLInputElement>("#phone")?.reportValidity()) return
    setIsSaving(true)
    setError("")
    setSuccess("")

    try {
      const updated = await api<Station>(`/api/police/${station.station_id}`, "PUT", form)
      saveSession({ token: session?.token, account: { ...station, ...updated } })
      setSuccess("Profile updated.")
      setIsEditing(false)
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <>
          {DEMO && <p className="mb-4 rounded-xl bg-amber-50 p-4 text-sm text-amber-900">Editing the profile is off in this demo.</p>}
          {/* Station Header Card */}
          <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex items-start gap-4">
                <div className="w-16 h-16 bg-blue-600 rounded-xl flex items-center justify-center">
                  <BuildingIcon className="w-8 h-8 text-white" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-gray-900">{station.station_name}</h1>
                  <p className="text-sm text-gray-600">Station ID: {station.station_id}</p>
                  <div className="flex flex-wrap gap-4 mt-3 text-sm">
                    <div className="flex items-center gap-1 text-gray-600">
                      <MailIcon className="w-4 h-4" />
                      <span>{station.email}</span>
                    </div>
                    <div className="flex items-center gap-1 text-gray-600">
                      <PhoneIcon className="w-4 h-4" />
                      <span>{station.phone}</span>
                    </div>
                  </div>
                  <div className="mt-2">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${station.is_active ? "bg-green-100 text-green-800" : "bg-red-100 text-red-700"}`}>
                      {station.is_active ? "Active" : "Inactive"}
                    </span>
                  </div>
                </div>
              </div>
              <button
                onClick={() => setIsEditing(!isEditing)}
                disabled={DEMO}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-60"
              >
                <EditIcon className="w-4 h-4" />
                {isEditing ? "Cancel" : "Edit Station Info"}
              </button>
            </div>
          </div>

          {/* Messages */}
          {error && (
            <div role="alert" className="mb-4 p-4 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700">{error}</div>
          )}
          {success && (
            <div role="status" className="mb-4 p-4 bg-green-50 border border-green-200 rounded-xl text-sm text-green-800">{success}</div>
          )}

          {/* Station Information Form */}
          <div className="bg-white rounded-xl border border-gray-200 p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-gray-900">Station Information</h2>
              {isEditing && (
                <button
                  onClick={handleSave}
                  disabled={isSaving}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
                >
                  <SaveIcon className="w-4 h-4" />
                  {isSaving ? "Saving..." : "Save Changes"}
                </button>
              )}
            </div>
            <fieldset disabled={DEMO} className="grid gap-4 sm:grid-cols-2 disabled:opacity-60">
              <div>
                <label htmlFor="station-name" className="block text-sm text-gray-600 mb-1">Station Name</label>
                <input
                  id="station-name"
                  type="text"
                  value={form.station_name}
                  onChange={handleChange("station_name")}
                  readOnly={!isEditing}
                  className={`w-full px-3 py-2 border border-gray-300 rounded-lg text-sm ${isEditing ? "text-gray-900" : "text-gray-600 bg-gray-50"}`}
                />
              </div>
              <div>
                <label htmlFor="station-id" className="block text-sm text-gray-600 mb-1">Station ID</label>
                <input
                  id="station-id"
                  type="text"
                  value={station.station_id}
                  readOnly
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-600 bg-gray-50"
                />
              </div>
              <div>
                <label htmlFor="email" className="block text-sm text-gray-600 mb-1">Email</label>
                <input
                  id="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange("email")}
                  readOnly={!isEditing}
                  className={`w-full px-3 py-2 border border-gray-300 rounded-lg text-sm ${isEditing ? "text-gray-900" : "text-gray-600 bg-gray-50"}`}
                />
              </div>
              <div>
                <label htmlFor="phone" className="block text-sm text-gray-600 mb-1">Phone</label>
                <input
                  id="phone"
                  maxLength={20}
                  pattern="[0-9 \(\)+\-]+"
                  title="Up to 20 characters: digits, spaces, + - ( )"
                  type="text"
                  value={form.phone}
                  onChange={handleChange("phone")}
                  readOnly={!isEditing}
                  className={`w-full px-3 py-2 border border-gray-300 rounded-lg text-sm ${isEditing ? "text-gray-900" : "text-gray-600 bg-gray-50"}`}
                />
              </div>
              <div>
                <label htmlFor="city" className="block text-sm text-gray-600 mb-1">City</label>
                <input
                  id="city"
                  type="text"
                  value={form.city}
                  onChange={handleChange("city")}
                  readOnly={!isEditing}
                  className={`w-full px-3 py-2 border border-gray-300 rounded-lg text-sm ${isEditing ? "text-gray-900" : "text-gray-600 bg-gray-50"}`}
                />
              </div>
              <div>
                <label htmlFor="status" className="block text-sm text-gray-600 mb-1">Status</label>
                <input
                  id="status"
                  type="text"
                  value={station.is_active ? "Active" : "Inactive"}
                  readOnly
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-600 bg-gray-50"
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="address" className="block text-sm text-gray-600 mb-1">Address</label>
                <input
                  id="address"
                  type="text"
                  value={form.address}
                  onChange={handleChange("address")}
                  readOnly={!isEditing}
                  className={`w-full px-3 py-2 border border-gray-300 rounded-lg text-sm ${isEditing ? "text-gray-900" : "text-gray-600 bg-gray-50"}`}
                />
              </div>
            </fieldset>
          </div>
    </>
  )
}
