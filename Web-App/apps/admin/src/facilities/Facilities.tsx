"use client"

import { useState } from "react"
import { useSearchParams } from "next/navigation"
import { fetchHospitals, fetchPoliceStations, toggleHospitalStatus, togglePoliceStationStatus } from "@/lib/api"
import { portal } from "@/portal"
import { Chrome, useToast } from "@/shared/Chrome"
import { count } from "@/shared/incidents"
import { Alert, LoadState, useAction, useLoad } from "@/shared/load"
import { Segmented } from "@/shared/Segmented"
import { closeSheet, openSheet, Sheet } from "@/shared/Sheet"
import { Status } from "@/shared/status"

type Type = "all" | "hospital" | "police"

async function fetchFacilities() {
  const [hospitals, stations] = await Promise.all([fetchHospitals(), fetchPoliceStations()])
  return [
    ...hospitals.map((h) => ({ id: `H-${h.hospital_id}`, type: "hospital", kind: "Hospital", name: h.hospital_name, city: h.city, phone: h.phone, email: h.email, beds: h.bed_capacity as number | undefined, active: h.is_active, toggle: () => toggleHospitalStatus(h.hospital_id) })),
    ...stations.map((s) => ({ id: `PS-${s.station_id}`, type: "police", kind: "Police station", name: s.station_name, city: s.city, phone: s.phone, email: s.email, beds: undefined, active: s.is_active, toggle: () => togglePoliceStationStatus(s.station_id) })),
  ]
}

export function FacilitiesPage({ initial }: { initial: Type }) {
  return <Chrome portal={portal}>{() => <Content initial={initial} />}</Chrome>
}

function Content({ initial }: { initial: Type }) {
  const list = useLoad(fetchFacilities)
  const action = useAction()
  const toast = useToast()
  const [type, setType] = useState<Type>(initial)
  const [search, setSearch] = useState("")
  const asked = useSearchParams().get("facility")

  return (
    <>
      <h1>Facilities</h1>
      <Alert>{action.error}</Alert>
      <LoadState {...list} busy={action.busy !== null}>
        {(all) => {
          const q = search.trim().toLowerCase()
          const rows = all.filter((f) => (type === "all" || f.type === type) && [f.name, f.city, f.email].some((v) => v.toLowerCase().includes(q)))
          const chosen = all.find((f) => f.id === asked)
          const inactive = all.filter((f) => !f.active).length
          const verb = chosen?.active ? "Deactivate" : "Activate"
          return (
            <>
              <p className="totals">{`${count(all.length, "facility", "facilities")}, ${inactive} inactive.`}</p>
              <div className="filter-bar">
                <Segmented label="Type" value={type} onChange={setType} options={[["all", "All"], ["hospital", "Hospitals"], ["police", "Stations"]]} />
              </div>
              <input className="search" type="search" aria-label="Search facilities" placeholder="Search by name, city or email" value={search} onChange={(e) => setSearch(e.target.value)} />
              {rows.length ? (
                <table className="table facilities">
                  <thead>
                    <tr><th scope="col">Name</th><th scope="col">Contact</th><th scope="col">Status</th><th scope="col">Access</th></tr>
                  </thead>
                  <tbody>
                    {rows.map((f) => (
                      <tr key={f.id}>
                        <th scope="row">
                          {f.name}
                          <small>{f.id} · {f.kind} · {f.city}{f.beds !== undefined && ` · ${f.beds} beds`}</small>
                        </th>
                        <td>{f.phone}<small>{f.email}</small></td>
                        <td><Status state={f.active ? "Active" : "Inactive"} /></td>
                        <td>
                          <button type="button" className="btn btn-plain" aria-label={`${f.active ? "Deactivate" : "Activate"} ${f.name}`} onClick={() => openSheet("facility", f.id)}>
                            {f.active ? "Deactivate" : "Activate"}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p className="empty">No facilities match.</p>
              )}
              {chosen && (
                <Sheet title={`${verb} ${chosen.name}?`} onClose={() => closeSheet("facility")}>
                  <p>{chosen.active ? "They will not be able to sign in or respond until activated again." : "They will be able to sign in and respond to incidents."}</p>
                  <Alert>{action.error}</Alert>
                  <div className="choices">
                    <button type="button" className="btn btn-plain" data-focus onClick={() => closeSheet("facility")}>
                      {chosen.active ? "Keep active" : "Cancel"}
                    </button>
                    <button
                      type="button"
                      className="btn btn-primary"
                      disabled={action.busy !== null}
                      onClick={() =>
                        action.run(chosen.id, async () => {
                          await chosen.toggle()
                          toast(`${verb}d ${chosen.name}`)
                          closeSheet("facility")
                        })
                      }
                    >
                      {verb}
                    </button>
                  </div>
                </Sheet>
              )}
            </>
          )
        }}
      </LoadState>
    </>
  )
}
