import type { ReactNode } from "react"
import { SearchIcon } from "../shared/icons"

export function StatusBadge({ active }: { active: boolean }) {
  return (
    <span className={`whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-medium ${active ? "border-green-200 bg-green-100 text-green-800" : "border-red-200 bg-red-100 text-red-800"}`}>
      {active ? "Active" : "Inactive"}
    </span>
  )
}

export function Stat({ label, value, color = "text-gray-900", note }: { label: string; value: number; color?: string; note?: string }) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4">
      <p className="text-sm font-medium text-gray-600">{label}</p>
      <p className={`mt-1 text-2xl font-bold ${color}`}>{value}</p>
      {note && <p className="mt-2 text-xs text-gray-600">{note}</p>}
    </div>
  )
}

export function PageTitle({ title, text }: { title: string; text: string }) {
  return (
    <div className="mb-6">
      <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
      <p className="text-sm text-gray-600">{text}</p>
    </div>
  )
}

export function Search({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div className="relative w-full sm:w-[300px]">
      <SearchIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-600" />
      <input
        type="search"
        aria-label={label}
        placeholder={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg border border-gray-300 bg-gray-50 py-2 pl-10 pr-4 text-sm text-gray-900 placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-violet-500"
      />
    </div>
  )
}

export function Table({ label, head, empty, children }: { label: string; head: string[]; empty: string | false; children: ReactNode }) {
  return (
    <div className="relative overflow-x-auto" tabIndex={0} role="region" aria-label={label}>
      <table className="w-full min-w-[640px]">
        <thead>
          <tr className="border-b border-gray-200 bg-gray-50">
            {head.map((h) => (
              <th key={h} scope="col" className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-600">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100 text-sm text-gray-700">
          {children}
          {empty && (
            <tr>
              <td colSpan={head.length} className="py-8 text-center text-gray-600">{empty}</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  )
}
