"use client"

import { portal } from "@/portal"
import { Login } from "@/shared/Login"

export default function LoginPage() {
  return (
    <Login
      name={portal.name}
      icon={portal.icon}
      about="A portal where a hospital follows incidents and records its response."
      email="hospital@guardiansense.example"
      others={[["Admin portal", process.env.NEXT_PUBLIC_ADMIN_URL], ["Police portal", process.env.NEXT_PUBLIC_POLICE_URL]]}
      register
    />
  )
}
