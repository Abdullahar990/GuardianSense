"use client"

import { useState } from "react"
import { Shell } from "../../../../components/dashboard/shell"
import { LockIcon, SettingsIcon } from "../../../../components/shared/icons"
import { api, DEMO } from "@/lib/api"

export default function SettingsPage() {
  return <Shell>{() => <Content />}</Shell>
}

function Content() {
  const [currentPassword, setCurrentPassword] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [pwError, setPwError] = useState("")
  const [pwSuccess, setPwSuccess] = useState("")
  const [isChangingPw, setIsChangingPw] = useState(false)

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault()
    setPwError("")
    setPwSuccess("")

    if (newPassword !== confirmPassword) {
      setPwError("New passwords do not match.")
      return
    }

    setIsChangingPw(true)
    try {
      await api("/api/auth/change-password", "POST", { currentPassword, newPassword })
      setPwSuccess("Password changed.")
      setCurrentPassword("")
      setNewPassword("")
      setConfirmPassword("")
    } catch (err) {
      setPwError((err as Error).message)
    } finally {
      setIsChangingPw(false)
    }
  }

  return (
    <>
          {/* Header */}
          <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                <SettingsIcon className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">Settings</h1>
                <p className="text-sm text-gray-600">Account security</p>
              </div>
            </div>
          </div>

          <div className="max-w-xl">
            {/* Change Password */}
            <div className="bg-white rounded-xl border border-gray-200 p-5">
              <div className="flex items-center gap-2 mb-4">
                <LockIcon className="w-5 h-5 text-gray-600" />
                <h2 className="font-semibold text-gray-900">Change Password</h2>
              </div>

              {pwError && (
                <div role="alert" className="mb-3 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">{pwError}</div>
              )}
              {pwSuccess && (
                <div role="status" className="mb-3 p-3 bg-green-50 border border-green-200 rounded-lg text-sm text-green-800">{pwSuccess}</div>
              )}

              <form onSubmit={handlePasswordChange}>
              {DEMO && <p className="mb-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">Changing the password is off in this demo.</p>}
              <fieldset disabled={DEMO} className="space-y-3 disabled:opacity-60">
                <div>
                  <label htmlFor="current-password" className="block text-sm text-gray-600 mb-1">Current Password</label>
                  <input
                    id="current-password"
                    required
                    type="password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Enter current password"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm placeholder:text-gray-500"
                  />
                </div>
                <div>
                  <label htmlFor="new-password" className="block text-sm text-gray-600 mb-1">New Password</label>
                  <input
                    id="new-password"
                    required
                    minLength={8}
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Enter new password (min 8 characters)"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm placeholder:text-gray-500"
                  />
                </div>
                <div>
                  <label htmlFor="confirm-password" className="block text-sm text-gray-600 mb-1">Confirm New Password</label>
                  <input
                    id="confirm-password"
                    required
                    minLength={8}
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm new password"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm placeholder:text-gray-500"
                  />
                </div>
                <button
                  type="submit"
                  disabled={isChangingPw}
                  className="w-full py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors disabled:opacity-50"
                >
                  {isChangingPw ? "Updating..." : "Update Password"}
                </button>
              </fieldset>
              </form>
            </div>
          </div>
    </>
  )
}
