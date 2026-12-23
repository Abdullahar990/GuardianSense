"use client"

import { portal } from "@/portal"
import { Login } from "@/shared/Login"

export default function LoginPage() {
  return (
    <Login
      name={portal.name}
      icon={portal.icon}
      about="A portal where a police station follows incidents and records its response."
      email="police@guardiansense.example"
      others={[["Admin portal", process.env.NEXT_PUBLIC_ADMIN_URL], ["Hospital portal", process.env.NEXT_PUBLIC_HOSPITAL_URL]]}
      register
    />
  )
}
