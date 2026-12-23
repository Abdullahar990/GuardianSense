"use client"

import { Register, type Field } from "@/shared/Register"

const PHONE = { maxLength: 20, pattern: "[0-9 \\(\\)+\\-]+", title: "Up to 20 characters: digits, spaces, + - ( )", type: "tel" }

const FIELDS: Field[] = [
  ["hospital_name", "Hospital name"],
  ["bed_capacity", "Bed capacity", { type: "number", min: 1 }],
  ["email", "Email address", { type: "email" }],
  ["phone", "Phone number", PHONE],
  ["address", "Street address"],
  ["city", "City"],
]

export default function RegisterPage() {
  return <Register title="Hospital registration" path="/api/hospitals" fields={FIELDS} numbers={["bed_capacity"]} />
}
