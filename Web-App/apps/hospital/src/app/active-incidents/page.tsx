"use client"

import { useCallback } from "react"
import { Shell } from "../../../components/dashboard/shell"
import { ActiveIncidentCard } from "../../../components/active-incidents/active-incident-card"
import { Alert, LoadState, useAction, useLoad } from "../../../components/shared/load"
import { actionLabel, advanceDispatch, coords, dispatchTo, fetchBoard, type Hospital } from "@/lib/api"

export default function ActiveIncidentsPage() {
  return <Shell active="Active Incidents">{(hospital) => <Content hospital={hospital} />}</Shell>
}

const formatTimeAgo = (dateStr: string) => {
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 60) return `${mins}m ago`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours}h ago`
  return `${Math.floor(hours / 24)}d ago`
}

function Content({ hospital }: { hospital: Hospital }) {
  const board = useLoad(useCallback(() => fetchBoard(hospital.hospital_id), [hospital.hospital_id]))
  const action = useAction()

  return (
    <>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Active Incidents</h1>
        <p className="text-gray-600 mt-1">Incidents that are not resolved yet</p>
      </div>

      <Alert>{action.error}</Alert>

      <LoadState {...board} busy={action.busy !== null}>
        {({ unassigned: activeIncidents, open: activeDispatches }) => (
            <>
              {/* Undispatched Incidents */}
              {activeIncidents.length > 0 && (
                <div className="mb-8">
                  <h2 className="text-lg font-semibold text-gray-800 mb-3 flex items-center gap-2">
                    <span className="w-2.5 h-2.5 bg-red-500 rounded-full animate-pulse" />
                    Other Active Incidents ({activeIncidents.length})
                  </h2>
                  <div className="space-y-4">
                    {activeIncidents.map((incident) => (
                      <div
                        key={incident.incident_id}
                        className="bg-white rounded-2xl border border-red-100 p-5 shadow-sm"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="flex gap-4">
                            <div className="w-10 h-10 rounded-full bg-red-50 flex items-center justify-center flex-shrink-0">
                              <div className="w-5 h-5 rounded-full border-2 border-red-500 flex items-center justify-center">
                                <span className="text-red-700 text-xs font-bold">!</span>
                              </div>
                            </div>
                            <div>
                              <div className="flex items-center gap-2 mb-1">
                                <h3 className="text-gray-900 font-semibold">Incident #{incident.incident_id}</h3>
                                <span className="text-xs text-gray-600">{formatTimeAgo(incident.detected_at)}</span>
                              </div>
                              <div className="flex items-center gap-1 text-gray-600 text-sm">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                </svg>
                                <span>{coords(incident)}</span>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-3">
                            <span className="text-sm font-medium px-3 py-1 rounded-lg bg-red-50 text-red-700">
                              {incident.taken ? "Assigned to another hospital" : "Unassigned"}
                            </span>
                            {!incident.taken && (
                              <button
                                onClick={() => action.run(incident.incident_id, () => dispatchTo(incident.incident_id, hospital.hospital_id))}
                                disabled={action.busy !== null}
                                aria-label={`Dispatch to incident ${incident.incident_id}`}
                                className="px-5 py-2 bg-teal-700 hover:bg-teal-800 text-white text-sm font-medium rounded-lg transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                              >
                                {action.busy === incident.incident_id ? (
                                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                ) : (
                                  <>
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                                    </svg>
                                    Dispatch
                                  </>
                                )}
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Already Dispatched */}
              {activeDispatches.length > 0 && (
                <div className="mb-8">
                  <h2 className="text-lg font-semibold text-gray-800 mb-3 flex items-center gap-2">
                    <span className="w-2.5 h-2.5 bg-teal-700 rounded-full" />
                    Dispatched ({activeDispatches.length})
                  </h2>
                  <div className="space-y-4">
                    {activeDispatches.map((dispatch) => {
                      return (
                        <ActiveIncidentCard
                          key={dispatch.dispatch_id}
                          title={`Incident #${dispatch.incident_id}`}
                          location={coords(dispatch.incidents)}
                          status={dispatch.dispatch_status}
                          busy={action.busy !== null}
                          actionLabel={actionLabel(dispatch.dispatch_status)}
                          onResolve={() => action.run(dispatch.dispatch_id, () => advanceDispatch(dispatch))}
                        />
                      )
                    })}
                  </div>
                </div>
              )}

              {/* Empty State */}
              {activeIncidents.length === 0 && activeDispatches.length === 0 && (
                <div className="text-center py-16 bg-white rounded-2xl shadow-sm">
                  <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-teal-50 flex items-center justify-center">
                    <svg className="w-8 h-8 text-teal-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900">All Clear</h3>
                  <p className="text-gray-600 mt-1">No active incidents at this time.</p>
                </div>
              )}
            </>
        )}
      </LoadState>
    </>
  )
}
