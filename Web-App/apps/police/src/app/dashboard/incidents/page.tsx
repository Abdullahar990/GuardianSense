"use client"

import { useCallback } from "react"
import { formatDistanceToNow } from "date-fns"
import { Shell } from "../../../../components/dashboard/shell"
import { IncidentRow } from "../../../../components/dashboard/incident-row"
import { Alert, LoadState, useAction, useLoad } from "../../../../components/shared/load"
import { coords, dispatchTo, fetchBoard, type Station } from "@/lib/api"

export default function ActiveIncidentsPage() {
  return <Shell>{(station) => <Content station={station} />}</Shell>
}

function Content({ station }: { station: Station }) {
  const board = useLoad(useCallback(() => fetchBoard(station.station_id), [station.station_id]))
  const action = useAction()

  return (
    <>
      <h1 className="mb-6 text-xl font-bold text-gray-900">Active Incidents</h1>
      <Alert>{action.error}</Alert>
      <LoadState {...board} busy={action.busy !== null}>
        {({ incidents, dispatches }) => (
          <div className="space-y-3">
            <p className="text-sm font-medium text-red-700">{incidents.length} Total Active</p>
            {incidents.length === 0 && <p className="text-gray-600">No active incidents found.</p>}
            {incidents.map((incident) => (
              <IncidentRow
                key={incident.incident_id}
                title={`Incident #${incident.incident_id}`}
                location={coords(incident)}
                timeAgo={formatDistanceToNow(new Date(incident.detected_at), { addSuffix: true })}
                note={
                  dispatches.some((d) => d.incident_id === incident.incident_id)
                    ? "Assigned to your station"
                    : incident.taken
                      ? "Assigned to another station"
                      : undefined
                }
                onAction={() => action.run(incident.incident_id, () => dispatchTo(incident.incident_id, station.station_id))}
                actionLabel="Dispatch Unit"
                isActionLoading={action.busy === incident.incident_id}
              />
            ))}
          </div>
        )}
      </LoadState>
    </>
  )
}
