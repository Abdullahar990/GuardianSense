"use client"

import { Shell } from "../../../../components/dashboard/shell"
import { PageTitle, Stat, Table } from "../../../../components/dashboard/ui"
import { LoadState, useLoad } from "../../../../components/shared/load"
import { fetchReports } from "@/lib/api"

export default function ReportsPage() {
  return <Shell>{() => <Content />}</Shell>
}

const minutes = (from: string, to: string | null) =>
  to ? `${Math.round((new Date(to).getTime() - new Date(from).getTime()) / 60000)} min` : "N/A"

function Content() {
  const report = useLoad(fetchReports)

  return (
    <>
      <PageTitle title="Incident Reports" text="Incident data and counts" />
      <LoadState {...report}>
        {(r) => (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4 xl:grid-cols-5">
              <Stat label="Total Incidents" value={r.total_incidents} />
              <Stat label="Active Incidents" value={r.active_incidents} color="text-red-700" />
              <Stat label="Resolved Incidents" value={r.resolved_incidents} color="text-green-800" />
              <Stat label="Hospital Dispatches" value={r.hospital_dispatches} color="text-blue-700" />
              <Stat label="Police Dispatches" value={r.police_dispatches} color="text-blue-700" />
            </div>
            <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
              <Table label="Incidents" head={["ID", "Date Detected", "Resolution Time", "Dispatches", "Status"]} empty={r.incidents.length === 0 && "No incidents found"}>
                {r.incidents.map((i) => (
                  <tr key={i.incident_id} className="hover:bg-gray-50">
                    <td className="whitespace-nowrap px-4 py-4 font-medium text-gray-900">INC-{i.incident_id}</td>
                    <td className="px-4 py-4">{new Date(i.detected_at).toLocaleString()}</td>
                    <td className="px-4 py-4">{minutes(i.detected_at, i.resolved_at)}</td>
                    <td className="px-4 py-4 text-xs">
                      {i.incident_dispatch?.length
                        ? i.incident_dispatch.map((d) => <div key={d.dispatch_id}>{d.responder_type} ({d.dispatch_status})</div>)
                        : "None"}
                    </td>
                    <td className="px-4 py-4">
                      <span className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${i.is_active ? "border-red-200 bg-red-50 text-red-800" : "border-green-200 bg-green-50 text-green-800"}`}>
                        {i.is_active ? "Active" : "Resolved"}
                      </span>
                    </td>
                  </tr>
                ))}
              </Table>
            </div>
          </div>
        )}
      </LoadState>
    </>
  )
}
