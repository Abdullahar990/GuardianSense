"use client"

import { useCallback } from "react"
import { Shell } from "../../../components/dashboard/shell"
import { StatCard } from "../../../components/dashboard/stat-card"
import { IncidentCard } from "../../../components/dashboard/incident-card"
import { CriticalAlert } from "../../../components/dashboard/critical-alert"
import { Alert, LoadState, useAction, useLoad } from "../../../components/shared/load"
import { AlertTriangleIcon, ClockIcon, ActivityIcon, UsersIcon } from "../../../components/shared/icons"
import { actionLabel, advanceDispatch, coords, fetchBoard, type Hospital } from "@/lib/api"

export default function HospitalDashboard() {
  return <Shell active="Dashboard">{(hospital) => <Content hospital={hospital} />}</Shell>
}

function Content({ hospital }: { hospital: Hospital }) {
  const board = useLoad(useCallback(() => fetchBoard(hospital.hospital_id), [hospital.hospital_id]))
  const action = useAction()

  return (
    <>
      <h1 className="mb-4 text-2xl font-bold text-gray-900">Dashboard</h1>
      <Alert>{action.error}</Alert>
      <LoadState {...board} busy={action.busy !== null}>
        {({ dispatches, incidents, open }) => (
          <>
            {(incidents.length > 0 || open.length > 0) && (
              <CriticalAlert message={`${incidents.length} active incident${incidents.length !== 1 ? "s" : ""}${open.length > 0 ? ` · ${open.length} dispatched` : ""}`} />
            )}

            <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard
                icon={<AlertTriangleIcon className="w-6 h-6 text-red-700" />}
                iconBgColor="bg-red-100"
                value={incidents.length.toString()}
                label="Active Incidents"
                subtext="Not resolved yet"
                subtextColor="text-red-700"
              />
              <StatCard
                icon={<ActivityIcon className="w-6 h-6 text-amber-800" />}
                iconBgColor="bg-amber-100"
                value={open.length.toString()}
                label="Active Dispatches"
                subtext="Pending / En Route"
                subtextColor="text-amber-800"
              />
              <StatCard
                icon={<ClockIcon className="w-6 h-6 text-blue-700" />}
                iconBgColor="bg-blue-100"
                value={(dispatches.length - open.length).toString()}
                label="Resolved"
                subtext={`of ${dispatches.length} total`}
                subtextColor="text-blue-700"
              />
              <StatCard
                icon={<UsersIcon className="w-6 h-6 text-teal-700" />}
                iconBgColor="bg-teal-100"
                value={String(hospital.bed_capacity ?? "--")}
                label="Bed Capacity"
                subtext=""
                subtextColor="text-teal-700"
              />
            </div>

            <div className="mt-8">
              <h2 className="mb-4 text-lg font-semibold text-gray-900">Hospital Dispatches</h2>
              {open.length === 0 ? (
                <p className="text-gray-600">No active dispatches for this hospital.</p>
              ) : (
                <div className="grid gap-4 md:grid-cols-2">
                  {open.map((dispatch) => (
                    <IncidentCard
                      key={dispatch.dispatch_id}
                      title={`Incident #${dispatch.incident_id}`}
                      description={`Status: ${dispatch.dispatch_status}`}
                      location={coords(dispatch.incidents)}
                      time={new Date(dispatch.dispatched_at).toLocaleString()}
                      busy={action.busy !== null}
                      actionLabel={actionLabel(dispatch.dispatch_status)}
                      onResolve={() => action.run(dispatch.dispatch_id, () => advanceDispatch(dispatch))}
                    />
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </LoadState>
    </>
  )
}
