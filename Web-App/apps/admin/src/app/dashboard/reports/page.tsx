"use client"

import { useCallback, useState } from "react"
import { fetchReports, type ReportFilter } from "@/lib/api"
import { portal } from "@/portal"
import { Chrome } from "@/shared/Chrome"
import { count, sortIncidents } from "@/shared/incidents"
import { when } from "@/shared/IncidentSheet"
import { LoadState, useLoad } from "@/shared/load"
import { Segmented } from "@/shared/Segmented"
import { Status } from "@/shared/status"

export default function ReportsPage() {
  return <Chrome portal={portal}>{() => <Content />}</Chrome>
}

const minutes = (from: string, to: string | null) => (to ? `${Math.round((Date.parse(to) - Date.parse(from)) / 60000)} min` : "Not resolved")

function Content() {
  const [filter, setFilter] = useState<ReportFilter>({})
  const report = useLoad(useCallback(() => fetchReports(filter), [filter]))
  const r = report.data
  const set = (change: ReportFilter) => setFilter((old) => ({ ...old, ...change }))

  return (
    <>
      <h1>Incidents</h1>
      {/* Outside LoadState: the filters below must stay usable when a request fails. */}
      {!(report.error && !r) && <p className="totals">
        {r ? `${count(r.total_incidents, "incident")}: ${r.active_incidents} open, ${r.resolved_incidents} resolved. ${r.hospital_dispatches} hospital and ${count(r.police_dispatches, "police dispatch", "police dispatches")}.` : "Counting…"}
        {!!r?.incidents.length && <span className="order">Open first, then newest.</span>}
      </p>}
      <div className="filter-bar">
        <Segmented
          label="Department"
          value={filter.department || "all"}
          onChange={(d) => set({ department: d === "all" ? "" : d })}
          options={[["all", "All"], ["Hospital", "Hospital"], ["Police", "Police"]]}
        />
      </div>
      <div className="dates form">
        <label>From<input type="date" value={filter.from ?? ""} max={filter.to} onChange={(e) => set({ from: e.target.value })} /></label>
        <label>To<input type="date" value={filter.to ?? ""} min={filter.from} onChange={(e) => set({ to: e.target.value })} /></label>
      </div>
      <LoadState {...report}>
        {(r) => (
          r.incidents.length ? (
            <table className="table log">
              <thead>
                <tr><th scope="col">Incident</th><th scope="col">Detected</th><th scope="col">Time to resolve</th><th scope="col">State</th></tr>
              </thead>
              <tbody>
                {sortIncidents(r.incidents, (i) => i.is_active, (i) => i.detected_at, (i) => i.incident_id).map((i) => (
                  <tr key={i.incident_id}>
                    <th scope="row">#{i.incident_id}</th>
                    <td data-label="Detected">{when(i.detected_at)}</td>
                    <td data-label="Time to resolve">{minutes(i.detected_at, i.resolved_at)}</td>
                    <td className="states">
                      {!i.is_active ? (
                        <Status state="Resolved" />
                      ) : i.incident_dispatch?.length ? (
                        i.incident_dispatch.map((d) => {
                          const state = d.dispatch_status as "Pending" | "En Route" | "Resolved"
                          return <Status key={d.dispatch_id} state={state} text={`${d.responder_type}: ${state}`} />
                        })
                      ) : (
                        <Status state="Unassigned" />
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="empty">{Object.values(filter).some(Boolean) ? "No incidents match these filters." : "No incidents yet."}</p>
          )
        )}
      </LoadState>
    </>
  )
}
