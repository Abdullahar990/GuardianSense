import { Building2, CircleCheck, CircleOff, Clock, Navigation, TriangleAlert } from "lucide-react"
import type { State } from "./incidents"

const LOOKS = {
  Unassigned: ["bad", TriangleAlert],
  Pending: ["wait", Clock],
  "En Route": ["go", Navigation],
  Resolved: ["good", CircleCheck],
  "Assigned elsewhere": ["off", Building2],
  Active: ["good", CircleCheck],
  Inactive: ["off", CircleOff],
} as const

/** Status is always an icon and a word; the colour only helps. */
export function Status({ state, text }: { state: State | "Active" | "Inactive"; text?: string }) {
  const [tone, Icon] = LOOKS[state]
  return (
    <span className={`status status-${tone}`}>
      <Icon className="icon" aria-hidden="true" />
      {text ?? state}
    </span>
  )
}
