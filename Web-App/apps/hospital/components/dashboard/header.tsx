"use client"

import { useEffect, useRef, useState } from "react"
import { PlusIcon } from "../shared/icons"
import { dispatchTo, type Hospital } from "@/lib/api"
import { refreshAll } from "../shared/load"

export function Header({ hospital, menuOpen, onMenu }: { hospital: Hospital; menuOpen: boolean; onMenu: () => void }) {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [incidentId, setIncidentId] = useState("")
  const [isDispatching, setIsDispatching] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const dialog = useRef<HTMLDialogElement>(null)

  // showModal() gives focus trapping and Escape for free.
  useEffect(() => {
    if (isModalOpen) dialog.current?.showModal()
  }, [isModalOpen])

  const handleDispatch = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!incidentId.trim()) return

    setError("")
    setSuccess("")
    setIsDispatching(true)

    try {
      await dispatchTo(Number(incidentId), hospital.hospital_id)
      setSuccess("Incident assigned to your hospital.")
      setIncidentId("")
      setTimeout(() => dialog.current?.close(), 1500)
    } catch (err) {
      setError((err as Error).message)
    } finally {
      await refreshAll()
      setIsDispatching(false)
    }
  }

  return (
    <>
      <header className="border-b border-gray-200 bg-white px-4 py-4 sm:px-6">
        <div className="flex items-center justify-between gap-3">
          <button
            onClick={onMenu}
            aria-label="Open menu"
            aria-expanded={menuOpen}
            aria-controls="sidebar"
            className="rounded-lg p-2 text-gray-700 hover:bg-gray-100 lg:invisible"
          >
            <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          <div className="flex min-w-0 items-center gap-2 sm:gap-4">
            <button
              onClick={() => setIsModalOpen(true)}
              className="flex shrink-0 items-center gap-2 rounded-full bg-teal-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-teal-800"
            >
              <PlusIcon className="w-4 h-4" />
              Manual Dispatch
            </button>
            <div className="flex min-w-0 items-center gap-2 rounded-full border border-gray-200 bg-gray-50 px-2 py-2 sm:px-4">
              <div aria-hidden="true" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-teal-700 to-teal-800 text-xs font-medium text-white">
                {hospital.hospital_name.charAt(0)}
              </div>
              <span className="sr-only max-w-[200px] truncate text-sm font-medium text-gray-700 sm:not-sr-only">
                {hospital.hospital_name}
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Manual Dispatch Modal */}
      {isModalOpen && (
        <dialog
          ref={dialog}
          onClose={() => { setIsModalOpen(false); setError(""); setSuccess("") }}
          aria-labelledby="dispatch-title"
          className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border border-gray-100 bg-white p-0 shadow-2xl backdrop:bg-black/50"
        >
            {/* Modal Header */}
            <div className="flex justify-between items-center p-5 border-b border-gray-100">
              <h2 id="dispatch-title" className="text-xl font-bold text-gray-900">Manual Dispatch</h2>
              <button 
                onClick={() => dialog.current?.close()}
                className="text-gray-600 hover:text-gray-600 transition-colors"
                aria-label="Close modal"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6">
              <p className="text-gray-600 text-sm mb-6">
                Enter an incident ID to assign that incident to your hospital.
              </p>

              <form onSubmit={handleDispatch} className="space-y-4">
                <div>
                  <label htmlFor="incident-id" className="block text-sm font-medium text-gray-700 mb-1">
                    Incident ID <span className="text-red-700">*</span>
                  </label>
                  <input
                    id="incident-id"
                    type="number"
                    min="1"
                    required
                    value={incidentId}
                    onChange={(e) => setIncidentId(e.target.value)}
                    placeholder="e.g. 101"
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent text-gray-900"
                  />
                </div>

                {error && (
                  <div role="alert" className="p-3 bg-red-50 text-red-700 rounded-lg text-sm font-medium border border-red-100 flex items-start gap-2">
                    <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span>{error}</span>
                  </div>
                )}

                {success && (
                  <div role="status" className="p-3 bg-teal-50 text-teal-700 rounded-lg text-sm font-medium border border-teal-100 flex items-start gap-2">
                    <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span>{success}</span>
                  </div>
                )}

                <div className="flex justify-end gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => dialog.current?.close()}
                    className="px-5 py-2.5 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors font-medium"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isDispatching || !incidentId}
                    aria-label="Dispatch"
                    className="px-6 py-2.5 bg-teal-700 text-white rounded-lg hover:bg-teal-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium flex items-center justify-center min-w-[120px] shadow-sm"
                  >
                    {isDispatching ? (
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      "Dispatch"
                    )}
                  </button>
                </div>
              </form>
            </div>
        </dialog>
      )}
    </>
  )
}
