import { ago, type Row } from "./incidents"
import { place } from "./IncidentSheet"
import { Status } from "./status"

export const NEXT_ACTION = { Unassigned: "Dispatch", Pending: "Mark En Route", "En Route": "Resolve" } as const

/** Arrow keys move through the queue; Enter opens, because each row is a button. */
function arrows(e: React.KeyboardEvent<HTMLUListElement>) {
  const rows = [...e.currentTarget.querySelectorAll<HTMLElement>(".row-open")]
  const at = rows.indexOf((e.target as HTMLElement).closest("li")!.querySelector<HTMLElement>(".row-open")!)
  const to = { ArrowDown: at + 1, ArrowUp: at - 1, Home: 0, End: rows.length - 1 }[e.key]
  if (to === undefined) return
  e.preventDefault()
  rows[Math.max(0, Math.min(rows.length - 1, to))]?.focus()
}

export function QueueList({ rows, readOnly, busy, onOpen, onAction }: { rows: Row[]; readOnly?: boolean; busy?: number | string | null; onOpen?: (r: Row) => void; onAction?: (r: Row) => void }) {
  return (
    <ul className="queue" aria-label="Incident queue" onKeyDown={arrows}>
      {rows.map((r) => (
        <li key={r.id}>
          <button type="button" className="row-open" onClick={() => onOpen?.(r)}>
            <strong>#{r.id}</strong>
            <span>{r.age ?? (r.detected ? ago(r.detected) : "")}</span>
            <span className="row-place">{place(r)}</span>
          </button>
          <Status state={r.state} />
          {!readOnly && r.state in NEXT_ACTION && (
            <button
              type="button"
              className={`btn row-action ${r.state === "Unassigned" ? "btn-primary" : "btn-plain"}`}
              disabled={busy != null}
              aria-label={`${NEXT_ACTION[r.state as keyof typeof NEXT_ACTION]}: incident ${r.id}`}
              onClick={() => onAction?.(r)}
            >
              {busy === r.id ? "Working…" : NEXT_ACTION[r.state as keyof typeof NEXT_ACTION]}
            </button>
          )}
        </li>
      ))}
    </ul>
  )
}
