"use client"

import { useCallback } from "react"
import { format } from "date-fns"
import { Shell } from "../../../../components/dashboard/shell"
import { LoadState, useLoad } from "../../../../components/shared/load"
import {
  FileIcon,
  CheckCircleIcon,
  ClockIcon,
} from "../../../../components/shared/icons"
import { coords, fetchDispatches, type Station } from "@/lib/api"

export default function CaseHistoryPage() {
  return <Shell>{(station) => <Content station={station} />}</Shell>
}

function Content({ station }: { station: Station }) {
  const list = useLoad(useCallback(() => fetchDispatches(station.station_id), [station.station_id]))

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Resolved":
        return "bg-green-100 text-green-800"
      case "En Route":
        return "bg-yellow-100 text-yellow-700"
      case "Pending":
        return "bg-blue-100 text-blue-700"
      default:
        return "bg-gray-100 text-gray-700"
    }
  }

  return (
    <>
      <h1 className="mb-4 text-xl font-bold text-gray-900">Case History</h1>
      <LoadState {...list}>
        {(dispatches) => {
  const stats = [
    { icon: FileIcon, value: dispatches.length.toString(), label: "Total Cases", bgColor: "bg-gray-50" },
    { icon: CheckCircleIcon, value: dispatches.filter(d => d.dispatch_status === "Resolved").length.toString(), label: "Resolved Cases", bgColor: "bg-green-50", iconColor: "text-green-800" },
    { icon: ClockIcon, value: dispatches.filter(d => d.dispatch_status === "En Route").length.toString(), label: "En Route", bgColor: "bg-yellow-50", iconColor: "text-yellow-600" },
    { icon: ClockIcon, value: dispatches.filter(d => d.dispatch_status === "Pending").length.toString(), label: "Pending", bgColor: "bg-blue-50", iconColor: "text-blue-600" },
  ]

          return (
            <>
          {/* Stats Cards */}
          <div className="grid grid-cols-2 gap-4 mb-6 xl:grid-cols-4">
            {stats.map((stat, index) => (
              <div
                key={index}
                className={`${stat.bgColor} rounded-xl border border-gray-200 p-4 flex items-center gap-4`}
              >
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${stat.bgColor}`}>
                  <stat.icon className={`w-5 h-5 ${stat.iconColor || "text-gray-600"}`} />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                  <p className="text-sm text-gray-600">{stat.label}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Cases Table */}
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <div className="relative overflow-x-auto" tabIndex={0} role="region" aria-label="Cases">
            <table className="w-full min-w-[640px]">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                    Dispatch ID
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                    Incident ID
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                    Dispatched At
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                    Location
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {dispatches.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-gray-600">
                      No dispatches found.
                    </td>
                  </tr>
                )}
                {dispatches.map((disp) => (
                  <tr key={disp.dispatch_id} className="hover:bg-gray-50">
                    <td className="px-4 py-4">
                      <span className="text-sm font-medium text-blue-600">DISP-{disp.dispatch_id}</span>
                    </td>
                    <td className="px-4 py-4">
                      <span className="text-sm text-gray-900">INC-{disp.incident_id}</span>
                    </td>
                    <td className="px-4 py-4">
                      <span className="text-sm text-gray-600">
                        {format(new Date(disp.dispatched_at), "MMM d, yyyy HH:mm")}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <span className="text-sm text-gray-600">
                        {coords(disp.incidents)}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <span
                        className={`inline-block px-2 py-0.5 text-xs font-medium rounded-full ${getStatusColor(
                          disp.dispatch_status,
                        )}`}
                      >
                        {disp.dispatch_status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
          </div>
            </>
          )
        }}
      </LoadState>
    </>
  )
}
