"use client"

import { useState } from "react"
import { Shell } from "../../../../components/dashboard/shell"
import { PageTitle, Search, StatusBadge, Table } from "../../../../components/dashboard/ui"
import { Alert, LoadState, useAction, useLoad } from "../../../../components/shared/load"
import { fetchPoliceStations, togglePoliceStationStatus } from "@/lib/api"

export default function PoliceDataPage() {
  return <Shell>{() => <Content />}</Shell>
}

function Content() {
  const list = useLoad(fetchPoliceStations)
  const action = useAction()
  const [search, setSearch] = useState("")

  return (
    <>
      <PageTitle title="Police Station Management" text="Police station accounts and their status" />
      <Alert>{action.error}</Alert>
      <LoadState {...list} busy={action.busy !== null}>
        {(all) => {
          const q = search.toLowerCase()
          const rows = all.filter((f) => [f.station_name, f.city, f.email].some((v) => v.toLowerCase().includes(q)))
          return (
            <div className="rounded-xl border border-gray-200 bg-white p-4 sm:p-6">
              <div className="mb-4">
                <Search label="Search stations" value={search} onChange={setSearch} />
              </div>
              <Table label="Police Station Management" head={["ID", "Name", "City", "Contact", "Status", "Actions"]} empty={rows.length === 0 && "No stations found"}>
                {rows.map((f) => (
                  <tr key={f.station_id} className="hover:bg-gray-50">
                    <td className="whitespace-nowrap px-4 py-4 font-medium text-violet-700">PS-{f.station_id}</td>
                    <td className="px-4 py-4 text-gray-900">{f.station_name}</td>
                    <td className="px-4 py-4">{f.city}</td>
                    <td className="px-4 py-4">
                      <div>{f.phone}</div>
                      <div className="text-xs text-gray-600">{f.email}</div>
                    </td>
                    <td className="px-4 py-4"><StatusBadge active={f.is_active} /></td>
                    <td className="px-4 py-4">
                      <button
                        onClick={() => action.run(f.station_id, () => togglePoliceStationStatus(f.station_id))}
                        disabled={action.busy !== null}
                        aria-label={`${f.is_active ? "Deactivate" : "Activate"} ${f.station_name}`}
                        className={`font-medium underline disabled:opacity-50 ${f.is_active ? "text-red-700" : "text-green-800"}`}
                      >
                        {f.is_active ? "Deactivate" : "Activate"}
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
