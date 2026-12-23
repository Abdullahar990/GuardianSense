import { MapPinIcon } from "../shared/icons"

interface IncidentCardProps {
  title: string
  description: string
  location: string
  time: string
  onResolve?: () => void
  actionLabel: string
  busy?: boolean
}

export function IncidentCard({ title, description, location, time, onResolve, actionLabel, busy, }: IncidentCardProps) {
  return (
    <div className={`rounded-xl border border-gray-200 bg-white p-4`}>
      <div className="flex items-start justify-end mb-2">
        <span className="text-xs text-gray-600">{time}</span>
      </div>
      <h4 className="font-semibold text-gray-900 mb-1">{title}</h4>
      <p className="text-sm text-gray-600 mb-3">{description}</p>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1 text-sm text-gray-600">
          <MapPinIcon className="w-4 h-4" />
          <span>{location}</span>
        </div>
        {onResolve && (
          <button 
            onClick={onResolve}
              disabled={busy}
            className="px-3 py-1.5 bg-teal-700 hover:bg-teal-800 text-white text-xs font-medium rounded-md transition-colors shadow-sm disabled:opacity-50"
          >
            {actionLabel}
          </button>
        )}
      </div>
    </div>
  )
}
