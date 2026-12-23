"use client"

import type React from "react"

import { useState } from "react"
import { Shell } from "../../../components/dashboard/shell"
import { api, DEMO } from "@/lib/api"

function SectionCard({
  icon,
  iconBgColor,
  title,
  description,
  children,
}: {
  icon: React.ReactNode
  iconBgColor: string
  title: string
  description: string
  children: React.ReactNode
}) {
  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm">
      <div className="flex items-center gap-3 mb-4">
        <div className={`w-10 h-10 rounded-lg ${iconBgColor} flex items-center justify-center`}>{icon}</div>
        <div>
          <h3 className="font-semibold text-gray-900">{title}</h3>
          <p className="text-sm text-gray-600">{description}</p>
        </div>
      </div>
      {children}
    </div>
  )
}

export default function SettingsPage() {
  return <Shell active="Settings">{() => <Content />}</Shell>
}

function Content() {
  const [currentPassword, setCurrentPassword] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [passwordError, setPasswordError] = useState("")
  const [passwordSuccess, setPasswordSuccess] = useState("")
  const [isChangingPassword, setIsChangingPassword] = useState(false)

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault()
    setPasswordError("")
    setPasswordSuccess("")

    if (newPassword !== confirmPassword) {
      setPasswordError("New passwords do not match")
      return
    }

    setIsChangingPassword(true)
    try {
      await api("/api/auth/change-password", "POST", { currentPassword, newPassword })
      setPasswordSuccess("Password updated.")
      setCurrentPassword("")
      setNewPassword("")
      setConfirmPassword("")
    } catch (err) {
      setPasswordError((err as Error).message)
    } finally {
      setIsChangingPassword(false)
    }
  }

  return (
    <>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-gray-900">Settings</h1>
        <p className="text-gray-600">Account security</p>
      </div>

      <div className="max-w-3xl space-y-6">
            {/* Security - Change Password */}
            <SectionCard
              icon={
                <svg className="w-5 h-5 text-red-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                  />
                </svg>
              }
              iconBgColor="bg-red-100"
              title="Change Password"
              description="Update your account password"
            >
              <form onSubmit={handleChangePassword}>
                {DEMO && <p className="mb-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">Changing the password is off in this demo.</p>}
                <fieldset disabled={DEMO} className="space-y-4 disabled:opacity-60">
                <div>
                  <label htmlFor="current-password" className="block text-sm text-gray-600 mb-1">Current Password</label>
                  <input
                    id="current-password"
                    type="password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                    placeholder="Enter current password"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="new-password" className="block text-sm text-gray-600 mb-1">New Password</label>
                  <input
                    id="new-password"
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                    placeholder="Enter new password (min 8 characters)"
                    minLength={8}
                    required
                  />
                </div>
                <div>
                  <label htmlFor="confirm-password" className="block text-sm text-gray-600 mb-1">Confirm New Password</label>
                  <input
                    id="confirm-password"
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                    placeholder="Confirm new password"
                    minLength={8}
                    required
                  />
                </div>

                {passwordError && (
                  <div role="alert" className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                    {passwordError}
                  </div>
                )}
                {passwordSuccess && (
                  <div role="status" className="p-3 bg-green-50 border border-green-200 rounded-lg text-green-800 text-sm">
                    {passwordSuccess}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isChangingPassword}
                  className="px-6 py-2.5 bg-teal-700 hover:bg-teal-800 text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  {isChangingPassword ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Updating...
                    </>
                  ) : (
                    "Update Password"
                  )}
                </button>
                </fieldset>
              </form>
            </SectionCard>
      </div>
    </>
  )
}
