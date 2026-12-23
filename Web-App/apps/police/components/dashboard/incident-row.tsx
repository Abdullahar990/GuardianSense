"use client"

import { MapPinIcon, ClockIcon } from "../../components/shared/icons"

interface IncidentRowProps {
  title: string
  location: string
  timeAgo: string
  /** Shown instead of the button. */
  note?: string
  onAction?: () => void
  actionLabel?: string
  isActionLoading?: boolean
}

export function IncidentRow({ title, location, timeAgo, note, onAction, actionLabel, isActionLoading }: IncidentRowProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 p-4 bg-white border border-gray-200 rounded-xl hover:shadow-sm transition-shadow">
      <div className="flex items-center gap-4">
        <div>
          <h2 className="font-semibold text-gray-900">{title}</h2>
          <div className="flex flex-wrap items-center gap-4 mt-1 text-sm text-gray-600">
            <span className="flex items-center gap-1">
              <MapPinIcon className="w-3.5 h-3.5" />
              {location}
            </span>
            <span className="flex items-center gap-1">
              <ClockIcon className="w-3.5 h-3.5" />
              {timeAgo}
            </span>
          </div>
        </div>
      </div>
      <div className="flex items-center gap-3">
        {note && <span className="text-sm font-medium text-gray-600">{note}</span>}
        {!note && onAction && (
          <button 
            onClick={onAction}
            disabled={isActionLoading}
            className="px-4 py-1.5 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 shadow-sm"
          >
            {isActionLoading ? "Loading..." : (actionLabel || "Action")}
          </button>
        )}
      </div>
    </div>
  )
}
