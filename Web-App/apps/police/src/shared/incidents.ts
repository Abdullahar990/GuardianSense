// Pure helpers for the queue. No React and no imports, so node --test can run them.
export type State = "Unassigned" | "Pending" | "En Route" | "Resolved" | "Assigned elsewhere"

export interface Incident {
  incident_id: number
  latitude: number
  longitude: number
  detected_at: string
  taken?: boolean
}

export interface Dispatch {
  dispatch_id: number
  incident_id: number
  dispatch_status: "Pending" | "En Route" | "Resolved"
  dispatched_at: string
  incidents?: { latitude: number; longitude: number; detected_at?: string }
}

export interface Row<D extends Dispatch = Dispatch> {
  id: number
  latitude?: number
  longitude?: number
  detected?: string
  /** Fixed wording for the login preview, so server and browser draw the same text. */
  age?: string
  state: State
  dispatch?: D
}

const row = <D extends Dispatch>(id: number, place: Partial<Incident> | undefined, state: State, dispatch?: D): Row<D> => ({
  id,
  latitude: place?.latitude,
  longitude: place?.longitude,
  detected: place?.detected_at,
  state,
  dispatch,
})

/** Active incidents and our unresolved dispatches: unassigned first, then the oldest. */
export function queueRows<D extends Dispatch>(incidents: Incident[], dispatches: D[]): Row<D>[] {
  const mine = new Map(dispatches.map((d) => [d.incident_id, d]))
  const rows = incidents.map((i) => {
    const d = mine.get(i.incident_id)
    return row(i.incident_id, i, d?.dispatch_status ?? (i.taken ? "Assigned elsewhere" : "Unassigned"), d)
  })
  const listed = new Set(rows.map((r) => r.id))
  for (const d of dispatches) {
    if (d.dispatch_status !== "Resolved" && !listed.has(d.incident_id)) rows.push(row(d.incident_id, d.incidents, d.dispatch_status, d))
  }
  const urgent = (r: Row<D>) => (r.state === "Unassigned" ? 0 : 1)
  const since = (r: Row<D>) => Date.parse(r.detected ?? r.dispatch?.dispatched_at ?? "") || 0
  return rows.sort((a, b) => urgent(a) - urgent(b) || since(a) - since(b))
}

export function ago(iso: string, now = Date.now()) {
  const minutes = Math.floor((now - Date.parse(iso)) / 60_000)
  if (minutes < 1) return "just now"
  const [n, unit] = minutes < 60 ? [minutes, "minute"] : minutes < 1440 ? [Math.floor(minutes / 60), "hour"] : [Math.floor(minutes / 1440), "day"]
  return `${n} ${unit}${n === 1 ? "" : "s"} ago`
}

export function totals(rows: { state: State }[], unit: string) {
  if (!rows.length) return "No open incidents."
  const words: [State, string][] = [
    ["Unassigned", `waiting for a ${unit}`],
    ["Pending", "pending"],
    ["En Route", "en route"],
    ["Resolved", "resolved by us"],
    ["Assigned elsewhere", "assigned elsewhere"],
  ]
  const parts = words.flatMap(([state, text]) => {
    const n = rows.filter((r) => r.state === state).length
    return n ? [`${n} ${text}`] : []
  })
  return `${rows.length} open incident${rows.length === 1 ? "" : "s"}: ${parts.join(", ")}.`
}

/** Three lines of 0.01 degrees around a coordinate, each placed from 0 to 1 across the drawing. */
export function gridLines(value: number) {
  const span = 0.03
  const middle = Math.round(value * 100)
  return [-1, 0, 1].map((step) => ({
    label: ((middle + step) / 100).toFixed(2),
    at: ((middle + step) / 100 - value + span / 2) / span,
  }))
}
