const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5001"
const SESSION_KEY = "admin_session"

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
  account: Admin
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

export interface Admin {
  admin_id: number
  name: string
  email: string
  phone: string
}

export async function login(email: string, password: string) {
  const data = await api<{ admin: Admin; token: string }>("/api/admin/login", "POST", { email, password })
  saveSession({ token: data.token, account: data.admin })
}

export interface DashboardStats {
  active_hospitals: number
  active_police_stations: number
  active_incidents: number
  resolved_incidents: number
  total_dispatches: number
}

export interface Hospital {
  hospital_id: number
  hospital_name: string
  city: string
  phone: string
  email: string
  bed_capacity: number
  is_active: boolean
}

export interface PoliceStation {
  station_id: number
  station_name: string
  city: string
  phone: string
  email: string
  is_active: boolean
}

export interface Incident {
  incident_id: number
  is_active: boolean
  detected_at: string
  resolved_at: string | null
  incident_dispatch?: { dispatch_id: number; responder_type: string; dispatch_status: string }[]
}

export interface ReportData {
  total_incidents: number
  resolved_incidents: number
  active_incidents: number
  hospital_dispatches: number
  police_dispatches: number
  incidents: Incident[]
}

export interface ActivityEntry {
  title: string
  category: string
  actor: string
  timestamp: string
}

export const fetchDashboardStats = () => api<DashboardStats>("/api/admin/dashboard/stats")
export const fetchHospitals = () => api<Hospital[]>("/api/admin/hospitals")
export const fetchPoliceStations = () => api<PoliceStation[]>("/api/admin/police-stations")
export const toggleHospitalStatus = (id: number) => api(`/api/admin/hospitals/${id}/status`, "PATCH")
export const togglePoliceStationStatus = (id: number) => api(`/api/admin/police-stations/${id}/status`, "PATCH")
export interface ReportFilter {
  from?: string
  to?: string
  department?: "" | "Hospital" | "Police"
}

/** Dates are whole local days (YYYY-MM-DD). */
export const fetchReports = ({ from, to, department }: ReportFilter = {}) => {
  const query = new URLSearchParams()
  // While a year is typed it can have more than four digits, which Date refuses.
  const isDay = (d?: string) => /^\d{4}-\d\d-\d\d$/.test(d ?? "")
  if (isDay(from)) query.set("from_date", new Date(`${from}T00:00:00`).toISOString())
  if (isDay(to)) query.set("to_date", new Date(`${to}T23:59:59.999`).toISOString())
  if (department) query.set("department", department)
  return api<ReportData>(`/api/admin/reports${query.size ? `?${query}` : ""}`)
}
export const fetchIncidents = () => api<Incident[]>("/api/admin/incidents?status=active")
export const fetchActivityLog = () => api<ActivityEntry[]>("/api/admin/activity-log?limit=50")
