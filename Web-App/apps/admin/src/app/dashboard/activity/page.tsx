"use client"

import { Shell } from "../../../../components/dashboard/shell"
import { PageTitle } from "../../../../components/dashboard/ui"
import { LoadState, useLoad } from "../../../../components/shared/load"
import { fetchActivityLog } from "@/lib/api"

export default function ActivityLogPage() {
  return <Shell>{() => <Content />}</Shell>
}

const COLORS: Record<string, string> = {
  Incident: "border-red-200 bg-red-50 text-red-800",
  Police: "border-blue-200 bg-blue-50 text-blue-800",
  Medical: "border-green-200 bg-green-50 text-green-800",
}

function Content() {
  const log = useLoad(fetchActivityLog)

  return (
    <>
      <PageTitle title="System Activity Log" text="Recent incidents and dispatches" />
      <LoadState {...log}>
        {(activities) => (
          <ul className="divide-y divide-gray-100 rounded-xl border border-gray-200 bg-white">
            {activities.map((a, i) => (
              <li key={i} className="p-4 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-medium text-gray-900">{a.title}</p>
                  <span className="text-xs text-gray-600">{new Date(a.timestamp).toLocaleString()}</span>
                </div>
                <div className="mt-2 flex items-center gap-3 text-sm text-gray-600">
                  <span className={`rounded-md border px-2 py-0.5 text-xs font-medium ${COLORS[a.category] ?? "border-gray-200 bg-gray-50 text-gray-700"}`}>{a.category}</span>
                  <span>by <span className="font-medium text-gray-700">{a.actor}</span></span>
                </div>
              </li>
            ))}
            {activities.length === 0 && <li className="py-8 text-center text-gray-600">No recent activity found.</li>}
          </ul>
        )}
      </LoadState>
    </>
  )
}
