"use client"

import { useState } from "react"
import { Shell } from "../../../../components/dashboard/shell"
import { PageTitle, Search, StatusBadge, Table } from "../../../../components/dashboard/ui"
import { Alert, LoadState, useAction, useLoad } from "../../../../components/shared/load"
import { fetchHospitals, toggleHospitalStatus } from "@/lib/api"

export default function HospitalDataPage() {
  return <Shell>{() => <Content />}</Shell>
}

function Content() {
  const list = useLoad(fetchHospitals)
  const action = useAction()
  const [search, setSearch] = useState("")

  return (
    <>
      <PageTitle title="Hospital Data Management" text="Hospital accounts and their status" />
      <Alert>{action.error}</Alert>
      <LoadState {...list} busy={action.busy !== null}>
        {(all) => {
          const q = search.toLowerCase()
          const rows = all.filter((f) => [f.hospital_name, f.city, f.email].some((v) => v.toLowerCase().includes(q)))
          return (
            <div className="rounded-xl border border-gray-200 bg-white p-4 sm:p-6">
              <div className="mb-4">
                <Search label="Search hospitals" value={search} onChange={setSearch} />
              </div>
              <Table label="Hospital Data Management" head={["ID", "Name", "City", "Contact", "Beds", "Status", "Actions"]} empty={rows.length === 0 && "No hospitals found"}>
                {rows.map((f) => (
                  <tr key={f.hospital_id} className="hover:bg-gray-50">
                    <td className="whitespace-nowrap px-4 py-4 font-medium text-violet-700">H-{f.hospital_id}</td>
                    <td className="px-4 py-4 text-gray-900">{f.hospital_name}</td>
                    <td className="px-4 py-4">{f.city}</td>
                    <td className="px-4 py-4">
                      <div>{f.phone}</div>
                      <div className="text-xs text-gray-600">{f.email}</div>
                    </td>
                    <td className="px-4 py-4">{f.bed_capacity}</td>
                    <td className="px-4 py-4"><StatusBadge active={f.is_active} /></td>
                    <td className="px-4 py-4">
                      <button
                        onClick={() => action.run(f.hospital_id, () => toggleHospitalStatus(f.hospital_id))}
                        disabled={action.busy !== null}
                        aria-label={`${f.is_active ? "Deactivate" : "Activate"} ${f.hospital_name}`}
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
