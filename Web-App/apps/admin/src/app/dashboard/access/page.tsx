"use client"

import { useState } from "react"
import { Shell } from "../../../../components/dashboard/shell"
import { PageTitle, Search, StatusBadge, Table } from "../../../../components/dashboard/ui"
import { Alert, LoadState, useAction, useLoad } from "../../../../components/shared/load"
import { fetchHospitals, fetchPoliceStations, toggleHospitalStatus, togglePoliceStationStatus } from "@/lib/api"

async function fetchAccounts() {
  const [hospitals, stations] = await Promise.all([fetchHospitals(), fetchPoliceStations()])
  return [
    ...hospitals.map((h) => ({ id: `H-${h.hospital_id}`, type: "Hospital", name: h.hospital_name, email: h.email, active: h.is_active, toggle: () => toggleHospitalStatus(h.hospital_id) })),
    ...stations.map((s) => ({ id: `PS-${s.station_id}`, type: "Police Station", name: s.station_name, email: s.email, active: s.is_active, toggle: () => togglePoliceStationStatus(s.station_id) })),
  ]
}

export default function AccessManagementPage() {
  return <Shell>{() => <Content />}</Shell>
}

function Content() {
  const list = useLoad(fetchAccounts)
  const action = useAction()
  const [search, setSearch] = useState("")

  return (
    <>
      <PageTitle title="Access Management" text="Allow or revoke sign-in for facility accounts" />
      <Alert>{action.error}</Alert>
      <LoadState {...list} busy={action.busy !== null}>
        {(all) => {
          const q = search.toLowerCase()
          const rows = all.filter((a) => [a.name, a.email].some((v) => v.toLowerCase().includes(q)))
          return (
            <div className="rounded-xl border border-gray-200 bg-white">
              <div className="border-b border-gray-200 p-4 sm:p-6">
                <Search label="Search accounts" value={search} onChange={setSearch} />
              </div>
              <Table label="Facility accounts" head={["Account ID", "Entity Details", "Type", "Status", "Actions"]} empty={rows.length === 0 && "No facilities found"}>
                {rows.map((a) => (
                  <tr key={a.id} className="hover:bg-gray-50">
                    <td className="whitespace-nowrap px-4 py-4 font-mono text-xs">{a.id}</td>
                    <td className="px-4 py-4">
                      <div className="font-medium text-gray-900">{a.name}</div>
                      <div className="text-xs text-gray-600">{a.email}</div>
                    </td>
                    <td className="px-4 py-4">{a.type}</td>
                    <td className="px-4 py-4"><StatusBadge active={a.active} /></td>
                    <td className="px-4 py-4">
                      <button
                        onClick={() => action.run(a.id, a.toggle)}
                        disabled={action.busy !== null}
                        aria-label={`${a.active ? "Revoke" : "Restore"} access for ${a.name}`}
                        className={`whitespace-nowrap font-medium underline disabled:opacity-50 ${a.active ? "text-red-700" : "text-green-800"}`}
                      >
                        {a.active ? "Revoke Access" : "Restore Access"}
                      </button>
                    </td>
                  </tr>
                ))}
              </Table>
            </div>
          )
        }}
      </LoadState>
    </>
  )
}
