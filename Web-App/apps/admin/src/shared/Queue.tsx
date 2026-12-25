"use client"

import { useCallback, useState } from "react"
import { useSearchParams } from "next/navigation"
import { Plus } from "lucide-react"
import { useToast } from "./Chrome"
import { queueRows, totals, type Dispatch, type Incident, type Row } from "./incidents"
import { IncidentSheet } from "./IncidentSheet"
import { Alert, LoadState, useAction, useLoad } from "./load"
import { NEXT_ACTION, QueueList } from "./QueueList"
import { Segmented } from "./Segmented"
import { closeSheet, openSheet, Sheet } from "./Sheet"

export interface Desk<D extends Dispatch = Dispatch> {
  unit: "hospital" | "station"
  load: () => Promise<{ incidents: Incident[]; dispatches: D[] }>
  dispatch: (incidentId: number) => Promise<unknown>
  advance: (dispatch: D) => Promise<unknown>
}

type Show = "all" | "unassigned" | "ours"

/** `desk` must be stable (useMemo): the loader depends on it. */
export function Queue<D extends Dispatch>({ desk }: { desk: Desk<D> }) {
  const board = useLoad(useCallback(() => desk.load(), [desk]))
  const action = useAction()
  const toast = useToast()
  const params = useSearchParams()
  const show = (params.get("show") ?? "all") as Show
  const open = Number(params.get("incident"))
  const manual = params.has("manual")

  // From the sheet no toast: it would be behind the sheet, and the sheet shows the new state itself.
  const act = (r: Row, quiet?: boolean) =>
    action.run(r.id, async () => {
      const step = NEXT_ACTION[r.state as keyof typeof NEXT_ACTION]
      await (r.dispatch ? desk.advance(r.dispatch as D) : desk.dispatch(r.id))
      if (!quiet) toast(`${{ Dispatch: "Dispatched to", "Mark En Route": "En route to", Resolve: "Resolved" }[step]} incident #${r.id}`)
    })

  const filter = (next: Show) => {
    const url = new URL(window.location.href)
    if (next === "all") url.searchParams.delete("show")
    else url.searchParams.set("show", next)
    // null, not history.state: Next.js ignores calls that carry its own state.
    window.history.replaceState(null, "", url)
  }

  return (
    <>
      <h1>Incident queue</h1>
      <Alert>{action.error}</Alert>
      <LoadState {...board} busy={action.busy !== null}>
        {({ incidents, dispatches }) => {
          const rows = queueRows(incidents, dispatches)
          const shown = rows.filter((r) => (show === "unassigned" ? r.state === "Unassigned" : show === "ours" ? !!r.dispatch : true))
          // A resolved incident leaves the queue while its sheet may still be open.
          const past = dispatches.find((d) => d.incident_id === open)
          const selected: Row | undefined =
            rows.find((r) => r.id === open) ??
            (past && { id: open, latitude: past.incidents?.latitude, longitude: past.incidents?.longitude, detected: past.incidents?.detected_at, state: past.dispatch_status, dispatch: past })
          return (
            <>
              {rows.length > 0 && (
                <p className="totals">
                  {totals(rows, desk.unit)}
                  <span className="order">Needing action first, then newest.</span>
                </p>
              )}
              <div className="filter-bar">
                <Segmented label="Show" value={show} onChange={filter} options={[["all", "All"], ["unassigned", "Unassigned"], ["ours", "Ours"]]} />
                <button type="button" className="btn glass manual" onClick={() => openSheet("manual", 1)} aria-label="Manual dispatch">
                  <Plus className="icon" aria-hidden="true" />
                  <span>Manual dispatch</span>
                </button>
              </div>
              {shown.length ? (
                <QueueList rows={shown} busy={action.busy} onOpen={(r) => openSheet("incident", r.id)} onAction={(r) => act(r)} />
              ) : (
                <div className="empty">
                  <p>{rows.length ? "No incidents match this filter." : "All clear. There are no open incidents."}</p>
                  {rows.length > 0 && <button type="button" className="btn btn-plain" onClick={() => filter("all")}>Show all</button>}
                </div>
              )}
              {selected && (
                <IncidentSheet key={selected.id} row={selected} unit={desk.unit}>
                  <Alert>{action.error}</Alert>
                  {selected.state in NEXT_ACTION && (
                    <button type="button" className="btn btn-primary wide" disabled={action.busy !== null} onClick={() => act(selected, true)}>
                      {NEXT_ACTION[selected.state as keyof typeof NEXT_ACTION]}
                    </button>
                  )}
                </IncidentSheet>
              )}
            </>
          )
        }}
      </LoadState>
      {manual && <Manual desk={desk} action={action} />}
    </>
  )
}

function Manual({ desk, action }: { desk: Pick<Desk, "unit" | "dispatch">; action: ReturnType<typeof useAction> }) {
  const [id, setId] = useState("")
  const [error, setError] = useState("")
  const toast = useToast()

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    action.run("manual", async () => {
      try {
        await desk.dispatch(Number(id))
        toast(`Dispatched to incident #${id}`)
        closeSheet("manual")
      } catch (err) {
        setError((err as Error).message)
      }
    })
  }

  return (
    <Sheet title="Manual dispatch" onClose={() => closeSheet("manual")}>
      <p>Enter an incident ID to assign that incident to your {desk.unit}.</p>
      <form className="form" onSubmit={submit}>
        <label>
          Incident ID
          <input type="number" min="1" required value={id} onChange={(e) => setId(e.target.value)} inputMode="numeric" />
        </label>
        <Alert>{error}</Alert>
        <button type="submit" className="btn btn-primary wide" disabled={action.busy !== null}>Dispatch</button>
      </form>
    </Sheet>
  )
}
