"use client"

import { useCallback } from "react"
import { formatDistanceToNow } from "date-fns"
import { Shell } from "../../../components/dashboard/shell"
import { StatCard } from "../../../components/dashboard/stat-card"
import { IncidentCard } from "../../../components/dashboard/incident-card"
import { AlertTriangleIcon, ActivityIcon, FileIcon } from "../../../components/shared/icons"
import { Alert, LoadState, useAction, useLoad } from "../../../components/shared/load"
import { coords, dispatchTo, fetchBoard, setStatus, type Station } from "@/lib/api"

export default function PoliceDashboard() {
  return <Shell>{(station) => <Content station={station} />}</Shell>
}

function Content({ station }: { station: Station }) {
  const board = useLoad(useCallback(() => fetchBoard(station.station_id), [station.station_id]))
  const action = useAction()
  const ago = (date: string) => formatDistanceToNow(new Date(date), { addSuffix: true })

  return (
    <>
      <h1 className="mb-4 text-xl font-bold text-gray-900">Dashboard</h1>
      <Alert>{action.error}</Alert>
      <LoadState {...board} busy={action.busy !== null}>
        {({ incidents, dispatches, open, unassigned }) => (
          <>
            <div className="grid gap-4 sm:grid-cols-3">
              <StatCard icon={<AlertTriangleIcon className="w-5 h-5 text-red-700" />} iconBgColor="bg-red-100" value={incidents.length} label="Active Incidents" />
              <StatCard icon={<ActivityIcon className="w-5 h-5 text-blue-700" />} iconBgColor="bg-blue-100" value={open.length} label="Our Active Dispatches" />
              <StatCard icon={<FileIcon className="w-5 h-5 text-green-800" />} iconBgColor="bg-green-100" value={dispatches.length} label="Total Cases Handled" />
            </div>

            <div className="mt-6 grid gap-6 md:grid-cols-2">
              <div>
                <h2 className="mb-4 text-lg font-semibold text-gray-900">Other Active Incidents</h2>
                <div className="space-y-4">
                  {unassigned.length === 0 && <p className="text-gray-600">No other active incidents.</p>}
                  {unassigned.map((inc) => (
                    <IncidentCard
                      key={inc.incident_id}
                      title={`Incident #${inc.incident_id}`}
                      description={inc.taken ? "Assigned to another station." : "Waiting for a police unit."}
                      location={coords(inc)}
                      time={ago(inc.detected_at)}
                      onAction={inc.taken ? undefined : () => action.run(`i${inc.incident_id}`, () => dispatchTo(inc.incident_id, station.station_id))}
                      actionLabel="Dispatch Unit"
                      isActionLoading={action.busy === `i${inc.incident_id}`}
                    />
                  ))}
                </div>
              </div>

              <div>
                <h2 className="mb-4 text-lg font-semibold text-gray-900">Our Dispatches</h2>
                <div className="space-y-4">
                  {open.length === 0 && <p className="text-gray-600">No active dispatches.</p>}
                  {open.map((disp) => (
                    <IncidentCard
                      key={disp.dispatch_id}
                      title={`Incident #${disp.incident_id} - ${disp.dispatch_status}`}
                      description="Your station is assigned to this incident."
                      location={coords(disp.incidents)}
                      time={ago(disp.dispatched_at)}
                      onAction={() => action.run(disp.dispatch_id, () => setStatus(disp.dispatch_id, disp.dispatch_status === "Pending" ? "En Route" : "Resolved"))}
                      actionLabel={disp.dispatch_status === "Pending" ? "Mark En Route" : "Resolve"}
                      isActionLoading={action.busy === disp.dispatch_id}
                    />
                  ))}
                </div>
              </div>
            </div>
          </>
        )}
      </LoadState>
    </>
  )
}
