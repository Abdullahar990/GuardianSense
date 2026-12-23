"use client"

import type React from "react"

import { useEffect, useState, useSyncExternalStore } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { UserIcon, LockIcon, EyeIcon, EyeOffIcon } from "../shared/icons"
import { useSession } from "../auth/use-session"
import { DEMO, login } from "@/lib/api"

const noChange = () => () => {}

export function HospitalLoginForm() {
  const [showPassword, setShowPassword] = useState(false)
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [isLoading, setIsLoading] = useState(false)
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
    setEmail("hospital@guardiansense.example")
    setPassword("guardian-demo")
    signIn("hospital@guardiansense.example", "guardian-demo")
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    signIn(email, password)
  }

  return (
    <div className="w-full max-w-md">
      <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8">
        <div className="text-center mb-8">
          <h2 className="text-xl font-semibold text-gray-900">Medical Staff Login</h2>
          <p className="text-gray-600 text-sm mt-2">Enter your credentials to access the medical center</p>
        </div>

        {ended && !error && (
          <p role="status" className="mb-4 p-3 bg-amber-50 border border-amber-200 rounded-lg text-sm text-amber-900">
            Your session has ended
          </p>
        )}

        {error && (
          <div role="alert" className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">Email Address</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <UserIcon className="h-5 w-5 text-gray-600" />
              </div>
              <input
                id="email"
                autoComplete="username"
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full pl-10 pr-4 py-3 bg-teal-50/50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent text-gray-900 placeholder:text-gray-500"
              />
            </div>
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">Password</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <LockIcon className="h-5 w-5 text-gray-600" />
              </div>
              <input
                id="password"
                autoComplete="current-password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full pl-10 pr-12 py-3 bg-teal-50/50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent text-gray-900 placeholder:text-gray-500"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute inset-y-0 right-0 pr-3 flex items-center"
              >
                {showPassword ? (
                  <EyeOffIcon className="h-5 w-5 text-gray-600 hover:text-gray-600" />
                ) : (
                  <EyeIcon className="h-5 w-5 text-gray-600 hover:text-gray-600" />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 px-4 bg-gradient-to-r from-teal-700 to-teal-800 text-white font-medium rounded-lg hover:from-teal-800 hover:to-teal-900 transition-all shadow-lg shadow-teal-500/25 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? "Signing In..." : "Sign In"}
          </button>
          {DEMO && (
            <button
              type="button"
              onClick={useDemoLogin}
              disabled={isLoading}
              className="w-full py-3 px-4 border border-teal-700 text-teal-800 font-medium rounded-lg hover:bg-teal-50 disabled:opacity-50"
            >
              Use the demo login
            </button>
          )}
        </form>

        <p className="mt-6 border-t border-gray-100 pt-6 text-center text-sm text-gray-600">
          First time user?{" "}
          <Link href="/register" className="text-teal-700 underline hover:text-teal-900 font-medium">
            Request access
          </Link>
        </p>
      </div>
    </div>
  )
}
