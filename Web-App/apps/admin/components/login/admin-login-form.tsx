"use client"

import type React from "react"
import { useEffect, useState, useSyncExternalStore } from "react"
import { useRouter } from "next/navigation"
import { MailIcon, LockIcon, EyeIcon, EyeOffIcon } from "../shared/icons"
import { useSession } from "../auth/use-session"
import { DEMO, login } from "@/lib/api"

const noChange = () => () => {}

export function AdminLoginForm() {
  const [showPassword, setShowPassword] = useState(false)
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  const router = useRouter()
  const session = useSession()
  const ended = useSyncExternalStore(noChange, () => location.search.includes("ended=1"), () => false)

  useEffect(() => {
    if (session) router.replace("/dashboard")
  }, [session, router])

  const signIn = async (email: string, password: string) => {
    setError("")
    setIsLoading(true)
    try {
      await login(email, password)
    } catch (err) {
      setError((err as Error).message)
      setIsLoading(false)
    }
  }

  const useDemoLogin = () => {
    setEmail("admin@guardiansense.example")
    setPassword("guardian-demo")
    signIn("admin@guardiansense.example", "guardian-demo")
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    signIn(email, password)
  }

  const inputClass =
    "w-full pl-10 pr-10 h-11 bg-violet-50/70 border border-violet-200 rounded-lg text-sm text-gray-900 placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-violet-500"

  return (
    <div className="w-full max-w-md bg-white rounded-2xl shadow-xl shadow-gray-200/50 border border-gray-100">
      <div className="text-center pt-6 pb-4 px-6">
        <h2 className="text-xl font-semibold text-gray-900">Admin Login</h2>
        <p className="text-gray-600 text-sm mt-1">Sign in to the admin dashboard</p>
      </div>

      <div className="px-6 pb-6">
        <form onSubmit={handleSubmit} className="space-y-5">
          {ended && !error && (
            <p role="status" className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-sm text-amber-900">
              Your session has ended
            </p>
          )}
          {error && (
            <p role="alert" className="bg-red-50 border border-red-200 rounded-lg p-3 text-sm text-red-700">
              {error}
            </p>
          )}

          <div className="space-y-2">
            <label htmlFor="email" className="block text-sm font-medium text-gray-700">
              Email Address
            </label>
            <div className="relative">
              <MailIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600" />
              <input
                id="email"
                type="email"
                autoComplete="username"
                placeholder="admin@guardiansense.example"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={inputClass}
                required
                disabled={isLoading}
              />
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="password" className="block text-sm font-medium text-gray-700">
              Password
            </label>
            <div className="relative">
              <LockIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600" />
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={inputClass}
                required
                disabled={isLoading}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-600 hover:text-gray-700"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOffIcon className="w-4 h-4" /> : <EyeIcon className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full h-11 bg-gradient-to-r from-violet-700 to-violet-600 hover:from-violet-800 hover:to-violet-700 text-white font-medium rounded-lg shadow-lg shadow-violet-300/50 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isLoading ? "Signing in..." : "Sign In"}
          </button>
          {DEMO && (
            <button
              type="button"
              onClick={useDemoLogin}
              disabled={isLoading}
              className="w-full h-11 border border-violet-700 text-violet-800 font-medium rounded-lg hover:bg-violet-50 disabled:opacity-60"
            >
              Use the demo login
            </button>
          )}
        </form>
      </div>
    </div>
  )
}
