"use client"

import { useState } from "react"
import { useSearchParams } from "next/navigation"
import { count, sortIncidents, type Dispatch } from "./incidents"
import { IncidentSheet, place, when } from "./IncidentSheet"
import { LoadState, useLoad } from "./load"
import { Segmented } from "./Segmented"
import { openSheet } from "./Sheet"
import { Status } from "./status"

type Show = "all" | "open" | "resolved"

/** `load` must be stable. */
export function History({ title, load, unit, initial }: { title: string; load: () => Promise<Dispatch[]>; unit: string; initial: Show }) {
  const list = useLoad(load)
  const [show, setShow] = useState<Show>(initial)
  const [search, setSearch] = useState("")
  const open = Number(useSearchParams().get("incident"))

  return (
    <>
      <h1>{title}</h1>
      <LoadState {...list}>
        {(all) => {
          const q = search.trim().toLowerCase()
          if (!all.length) return <p className="empty">No dispatches yet.</p>
          const rows = sortIncidents(all, (d) => d.dispatch_status !== "Resolved", (d) => d.dispatched_at, (d) => d.incident_id).filter(
            (d) =>
              (show === "all" || (show === "resolved") === (d.dispatch_status === "Resolved")) &&
              (!q || `#${d.incident_id} ${place(d.incidents ?? {})}`.includes(q)),
          )
          const chosen = all.find((d) => d.incident_id === open)
          return (
            <>
              <p className="totals">
                {`${rows.length} of ${count(all.length, "dispatch", "dispatches")} of your ${unit}.`}
                <span className="order">Open first, then newest.</span>
              </p>
              <div className="filter-bar">
                <Segmented label="Show" value={show} onChange={setShow} options={[["all", "All"], ["open", "Open"], ["resolved", "Resolved"]]} />
              </div>
              <input className="search" type="search" aria-label="Search by incident or coordinates" placeholder="Search by incident or coordinates" value={search} onChange={(e) => setSearch(e.target.value)} />
              {rows.length ? (
                <table className="table log">
                  <thead>
                    <tr><th scope="col">Incident</th><th scope="col">Dispatched</th><th scope="col">Location</th><th scope="col">Status</th></tr>
                  </thead>
                  <tbody>
                    {rows.map((d) => (
                      <tr key={d.dispatch_id}>
                        <th scope="row">
                          <button type="button" className="link" aria-label={`Open incident ${d.incident_id}`} onClick={() => openSheet("incident", d.incident_id)}>#{d.incident_id}</button>
                        </th>
                        <td data-label="Dispatched">{when(d.dispatched_at)}</td>
                        <td>{place(d.incidents ?? {})}</td>
                        <td><Status state={d.dispatch_status} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p className="empty">No dispatches match.</p>
              )}
              {chosen && (
                <IncidentSheet
                  unit={unit}
                  row={{ id: open, latitude: chosen.incidents?.latitude, longitude: chosen.incidents?.longitude, detected: chosen.incidents?.detected_at, state: chosen.dispatch_status, dispatch: chosen }}
                />
              )}
            </>
          )
        }}
      </LoadState>
    </>
  )
}
