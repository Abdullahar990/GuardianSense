"use client"

import type React from "react"

import { useEffect, useState, useSyncExternalStore } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { UserIcon, LockIcon, EyeIcon, EyeOffIcon, UsersIcon } from "../shared/icons"
import { useSession } from "../auth/use-session"
import { DEMO, login } from "@/lib/api"

const noChange = () => () => {}

export function PoliceLoginForm() {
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
    setEmail("police@guardiansense.example")
    setPassword("guardian-demo")
    signIn("police@guardiansense.example", "guardian-demo")
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    signIn(email, password)
  }

  return (
    <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md border border-gray-100">
      {/* Header */}
      <div className="text-center mb-8">
        <h2 className="text-xl font-bold text-gray-900">Police Staff Login</h2>
        <p className="text-gray-600 text-sm mt-1">Sign in to the police dashboard</p>
      </div>

      {/* Error Message */}
      {ended && !error && (
        <p role="status" className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-lg text-sm text-amber-900">
          Your session has ended
        </p>
      )}
      {error && (
        <div role="alert" className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Email Field */}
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
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address"
              required
              className="w-full pl-10 pr-4 py-3 bg-blue-50/50 border border-blue-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 placeholder-gray-500"
            />
          </div>
        </div>

        {/* Password Field */}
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
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
              className="w-full pl-10 pr-12 py-3 bg-blue-50/50 border border-blue-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 placeholder-gray-500"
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

        {/* Sign In Button */}
        <button
          type="submit"
          disabled={isLoading}
          className="w-full py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white font-semibold rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all shadow-md disabled:opacity-50"
        >
          {isLoading ? "Signing in..." : "Sign In"}
        </button>

        {DEMO && (
          <button
            type="button"
            onClick={useDemoLogin}
            disabled={isLoading}
            className="w-full py-3 border border-blue-700 text-blue-800 font-semibold rounded-lg hover:bg-blue-50 disabled:opacity-50"
          >
            Use the demo login
          </button>
        )}

        {/* Request Access */}
        <div className="text-center">
          <Link href="/register" className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-gray-700">
            <UsersIcon className="h-4 w-4" />
            First time user? Register your station
          </Link>
        </div>
      </form>
    </div>
  )
}
