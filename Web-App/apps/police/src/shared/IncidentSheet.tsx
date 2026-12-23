"use client"

import { useState } from "react"
import { Check, Copy } from "lucide-react"
import { ago, gridLines, type Row } from "./incidents"
import { closeSheet, Sheet } from "./Sheet"
import { Status } from "./status"

export const when = (iso: string) => new Date(iso).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })
export const place = (r: { latitude?: number; longitude?: number }) =>
  r.latitude === undefined ? "Unknown location" : `${Number(r.latitude).toFixed(4)}, ${Number(r.longitude).toFixed(4)}`

/** A drawing from the coordinates alone: no map service, nothing is requested. */
function Grid({ latitude, longitude }: { latitude: number; longitude: number }) {
  return (
    <svg className="grid-map" viewBox="0 0 300 200" role="img" aria-label={`Schematic position ${place({ latitude, longitude })}, not a map`}>
      {gridLines(Number(longitude)).map(({ label, at }) => (
        <g key={label}>
          <line x1={at * 300} x2={at * 300} y1="0" y2="200" />
          <text x={at * 300 + 4} y="194">{label}</text>
        </g>
      ))}
      {gridLines(Number(latitude)).map(({ label, at }) => (
        <g key={label}>
          <line x1="0" x2="300" y1={200 - at * 200} y2={200 - at * 200} />
          <text x="4" y={200 - at * 200 - 4}>{label}</text>
        </g>
      ))}
      <circle className="halo" cx="150" cy="100" r="16" />
      <circle className="spot" cx="150" cy="100" r="6" />
    </svg>
  )
}

export function IncidentSheet({ row, unit, children }: { row: Row; unit: string; children?: React.ReactNode }) {
  const [copied, setCopied] = useState(false)
  const copy = () => navigator.clipboard.writeText(place(row)).then(() => setCopied(true), () => setCopied(false))

  return (
    <Sheet title={`Incident #${row.id}`} onClose={() => closeSheet("incident")}>
      <p role="status"><Status state={row.state} /></p>
      <ol className="timeline">
        {row.detected && (
          <li><strong>Detected</strong><span>{when(row.detected)} ({ago(row.detected)})</span></li>
        )}
        {row.dispatch && (
          <li><strong>Your {unit} was dispatched</strong><span>{when(row.dispatch.dispatched_at)} ({ago(row.dispatch.dispatched_at)})</span></li>
        )}
        <li><strong>Now</strong><span>{row.state}</span></li>
      </ol>
      <div className="coords">
        <span>{place(row)}</span>
        {row.latitude !== undefined && (
          <button type="button" className="btn btn-plain" onClick={copy}>
            {copied ? <Check className="icon" aria-hidden="true" /> : <Copy className="icon" aria-hidden="true" />}
            {copied ? "Copied" : "Copy coordinates"}
          </button>
        )}
      </div>
      {row.latitude !== undefined && <Grid latitude={row.latitude} longitude={row.longitude!} />}
      {children}
    </Sheet>
  )
}
