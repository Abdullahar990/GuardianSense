"use client"

import { portal } from "@/portal"
import { Login } from "@/shared/Login"

export default function LoginPage() {
  return (
    <Login
      name={portal.name}
      icon={portal.icon}
      about="A portal for managing hospital and police station accounts and reading incident records."
      email="admin@guardiansense.example"
      others={[["Hospital portal", process.env.NEXT_PUBLIC_HOSPITAL_URL], ["Police portal", process.env.NEXT_PUBLIC_POLICE_URL]]}
    />
  )
}
