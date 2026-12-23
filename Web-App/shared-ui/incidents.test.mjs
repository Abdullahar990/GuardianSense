import { test } from "node:test"
import assert from "node:assert/strict"
import { ago, gridLines, queueRows, totals } from "./src/incidents.ts"

const at = (min) => new Date(Date.UTC(2027, 0, 15, 12, -min)).toISOString()
const incident = (id, min, taken) => ({ incident_id: id, latitude: 31.5, longitude: 74.3, detected_at: at(min), is_active: true, taken })
const dispatch = (id, incidentId, status, min = 1) => ({ dispatch_id: id, incident_id: incidentId, dispatch_status: status, dispatched_at: at(min), incidents: incident(incidentId, 90) })

test("unassigned come first, then the oldest", () => {
  const rows = queueRows(
    [incident(1, 6), incident(2, 18, true), incident(3, 41, true), incident(4, 55)],
    [dispatch(1, 2, "Pending"), dispatch(2, 9, "Resolved")],
  )
  assert.deepEqual(rows.map((r) => [r.id, r.state]), [[4, "Unassigned"], [1, "Unassigned"], [3, "Assigned elsewhere"], [2, "Pending"]])
})

test("an open dispatch stays in the queue even if the incident list has not got it", () => {
  const rows = queueRows([], [dispatch(1, 7, "En Route")])
  assert.equal(rows[0].state, "En Route")
  assert.equal(rows[0].latitude, 31.5)
})

test("our resolved part of a still open incident reads Resolved, not Assigned elsewhere", () => {
  assert.equal(queueRows([incident(1, 6, true)], [dispatch(1, 1, "Resolved")])[0].state, "Resolved")
})

test("time in words", () => {
  const now = Date.parse(at(0))
  assert.equal(ago(at(0), now), "just now")
  assert.equal(ago(at(1), now), "1 minute ago")
  assert.equal(ago(at(59), now), "59 minutes ago")
  assert.equal(ago(at(150), now), "2 hours ago")
  assert.equal(ago(at(60 * 24 * 3), now), "3 days ago")
})

test("totals in words", () => {
  assert.equal(totals([], "hospital"), "No open incidents.")
  const rows = queueRows([incident(1, 6), incident(2, 7, true)], [dispatch(1, 3, "Pending"), dispatch(2, 4, "En Route")])
  assert.equal(totals(rows, "station"), "4 open incidents: 1 waiting for a station, 1 pending, 1 en route, 1 assigned elsewhere.")
  assert.equal(totals(rows.slice(0, 1), "hospital"), "1 open incident: 1 waiting for a hospital.")
})

test("grid lines around a coordinate are on round hundredths", () => {
  const lines = gridLines(31.5034)
  assert.deepEqual(lines.map((l) => l.label), ["31.49", "31.50", "31.51"])
  assert.ok(lines.every((l) => l.at >= 0 && l.at <= 1))
})
