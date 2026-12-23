"use client"

import { Register, type Field } from "@/shared/Register"

const PHONE = { maxLength: 20, pattern: "[0-9 \\(\\)+\\-]+", title: "Up to 20 characters: digits, spaces, + - ( )", type: "tel" }

const FIELDS: Field[] = [
  ["station_name", "Station name"],
  ["email", "Email address", { type: "email" }],
  ["phone", "Phone number", PHONE],
  ["address", "Street address"],
  ["city", "City"],
]

export default function RegisterPage() {
  return <Register title="Police station registration" path="/api/police" fields={FIELDS} />
}
