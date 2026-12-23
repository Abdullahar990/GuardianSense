"use client"

import { useCallback } from "react"
import { Shell } from "../../../components/dashboard/shell"
import { LocationIcon, CalendarIcon } from "../../../components/shared/icons"
import { LoadState, useLoad } from "../../../components/shared/load"
import { coords, fetchBoard, type Hospital } from "@/lib/api"

export default function IncidentHistoryPage() {
  return <Shell active="Incident History">{(hospital) => <Content hospital={hospital} />}</Shell>
}

function Content({ hospital }: { hospital: Hospital }) {
  const board = useLoad(useCallback(() => fetchBoard(hospital.hospital_id), [hospital.hospital_id]))

  return (
    <>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-gray-900">Incident History</h1>
        <p className="text-gray-600">Resolved dispatches of your hospital</p>
      </div>

      <LoadState {...board}>
        {({ dispatches }) => {
          const resolvedDispatches = dispatches.filter((d) => d.dispatch_status === "Resolved")
          return (
          <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
            {resolvedDispatches.length === 0 ? (
              <div className="p-8 text-center text-gray-600">No resolved incidents found.</div>
            ) : (
              <div className="relative overflow-x-auto" tabIndex={0} role="region" aria-label="Resolved incidents">
              <table className="w-full min-w-[640px]">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    <th className="text-left px-6 py-4 text-xs font-medium text-gray-600 uppercase tracking-wider">
                      Incident Ref
                    </th>
                    <th className="text-left px-6 py-4 text-xs font-medium text-gray-600 uppercase tracking-wider">
                      Location
                    </th>
                    <th className="text-left px-6 py-4 text-xs font-medium text-gray-600 uppercase tracking-wider">
                      Date & Time
                    </th>
                    <th className="text-left px-6 py-4 text-xs font-medium text-gray-600 uppercase tracking-wider">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {resolvedDispatches.map((dispatch) => {
                    return (
                      <tr key={dispatch.dispatch_id} className="hover:bg-gray-50">
                        <td className="px-6 py-4">
                          <span className="text-sm font-medium text-gray-900">
                            Incident #{dispatch.incident_id}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <LocationIcon className="w-4 h-4 text-gray-600" />
                            <span className="text-sm text-gray-600">
                              {coords(dispatch.incidents)}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <CalendarIcon className="w-4 h-4 text-gray-600" />
                            <span className="text-sm text-gray-600">
                              {new Date(dispatch.dispatched_at).toLocaleString()}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-1 text-green-800">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                            <span className="text-sm font-medium">Resolved</span>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
              </div>
            )}
          </div>
          )
        }}
      </LoadState>
    </>
  )
}
