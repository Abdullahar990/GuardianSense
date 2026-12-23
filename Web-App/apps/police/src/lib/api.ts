const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5001"
const SESSION_KEY = "police_session"

export const DEMO = process.env.NEXT_PUBLIC_DEMO_MODE === "true"
export const UNREACHABLE = "The demo database is not answering. Please try again in a minute."

export class ApiError extends Error {
  status: number
  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

export interface Session {
  token: string
  account: Station
}

export const readSession = () => localStorage.getItem(SESSION_KEY)

export function parseSession(raw: string | null): Session | null {
  try {
    const session = JSON.parse(raw ?? "null")
    return session?.token && session.account ? session : null
  } catch {
    return null
  }
}

export function saveSession(session: unknown) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(session))
  window.dispatchEvent(new Event("session"))
}

export function clearSession() {
  localStorage.removeItem(SESSION_KEY)
  window.dispatchEvent(new Event("session"))
}

export async function api<T>(path: string, method = "GET", body?: unknown): Promise<T> {
  const isLogin = path.endsWith("/login")
  const token = isLogin ? undefined : parseSession(readSession())?.token
  let res: Response
  let json: { success?: boolean; message?: string; error?: string; data?: T }
  try {
    res = await fetch(API_URL + path, {
      method,
      headers: { "Content-Type": "application/json", ...(token && { Authorization: `Bearer ${token}` }) },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(15000),
    })
    json = await res.json()
  } catch {
    throw new ApiError(UNREACHABLE, 0)
  }
  if (res.status === 401 && !isLogin) {
    // No "session" event: the full page load must not race a client-side redirect.
    localStorage.removeItem(SESSION_KEY)
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- a full load drops all signed-in state
    window.location.assign("/login?ended=1")
    throw new ApiError("Your session has ended", 401)
  }
  if (res.status >= 500) throw new ApiError(UNREACHABLE, res.status)
  if (!res.ok || !json.success) throw new ApiError([json.message, json.error].filter(Boolean).join(": ") || "The request failed.", res.status)
  return json.data as T
}

export interface Station {
  station_id: number
  station_name: string
  address: string
  city: string
  phone: string
  email: string
  is_active: boolean
}

export async function login(email: string, password: string) {
  const data = await api<{ station: Station | null; session: { access_token: string } }>("/api/auth/login", "POST", {
    email,
    password,
  })
  if (!data.station) throw new ApiError("This is not a police account. Hospital accounts sign in on the hospital portal.", 403)
  saveSession({ token: data.session.access_token, account: data.station })
}

export interface Incident {
  incident_id: number
  latitude: number
  longitude: number
  is_active: boolean
  detected_at: string
  /** Some responder of this kind holds it; only /incidents/active sends this. */
  taken?: boolean
}

export interface Dispatch {
  dispatch_id: number
  incident_id: number
  dispatch_status: "Pending" | "En Route" | "Resolved"
  dispatched_at: string
  incidents?: Incident
}

export const coords = (p?: { latitude: number; longitude: number }) =>
  p ? `${Number(p.latitude).toFixed(4)}, ${Number(p.longitude).toFixed(4)}` : "Unknown location"

export const fetchIncidents = () => api<Incident[]>("/api/police/incidents/active")

export const fetchDispatches = (stationId: number) => api<Dispatch[]>(`/api/police/${stationId}/dispatches`)

export const dispatchTo = (incidentId: number, stationId: number) =>
  api("/api/police/dispatch", "POST", { incident_id: incidentId, station_id: stationId })

export const setStatus = (dispatchId: number, status: Dispatch["dispatch_status"]) =>
  api(`/api/police/dispatch/${dispatchId}/status`, "PATCH", { dispatch_status: status })

export const fetchBoard = async (stationId: number) => {
  const [incidents, dispatches] = await Promise.all([fetchIncidents(), fetchDispatches(stationId)])
  const mine = new Set(dispatches.map((d) => d.incident_id))
  return {
    incidents,
    dispatches,
    open: dispatches.filter((d) => d.dispatch_status !== "Resolved"),
    unassigned: incidents.filter((i) => !mine.has(i.incident_id)),
  }
}
