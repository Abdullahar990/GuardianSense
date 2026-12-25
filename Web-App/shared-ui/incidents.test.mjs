import { test } from "node:test"
import assert from "node:assert/strict"
import { ago, count, gridLines, queueRows, sortIncidents, totals } from "./src/incidents.ts"

const at = (min) => new Date(Date.UTC(2027, 0, 15, 12, -min)).toISOString()
const incident = (id, min, taken) => ({ incident_id: id, latitude: 31.5, longitude: 74.3, detected_at: at(min), is_active: true, taken })
const dispatch = (id, incidentId, status, min = 1) => ({ dispatch_id: id, incident_id: incidentId, dispatch_status: status, dispatched_at: at(min), incidents: incident(incidentId, 90) })

test("what still needs action comes first, then newest; the rest newest first", () => {
  const rows = queueRows(
    [incident(1, 6), incident(2, 18, true), incident(3, 41, true), incident(4, 55), incident(5, 2, true)],
    [dispatch(1, 2, "Pending"), dispatch(2, 9, "Resolved")],
  )
  assert.deepEqual(rows.map((r) => [r.id, r.state]), [[1, "Unassigned"], [2, "Pending"], [4, "Unassigned"], [5, "Assigned elsewhere"], [3, "Assigned elsewhere"]])
})

const order = (items) => sortIncidents(items, (i) => i.open, (i) => i.at, (i) => i.id).map((i) => i.id)

test("equal times are ordered by id, the same however the server sends them", () => {
  const items = [1, 2, 3].map((id) => ({ id, open: true, at: at(5) }))
  assert.deepEqual(order(items), [3, 2, 1])
  assert.deepEqual(order([...items].reverse()), [3, 2, 1])
})

test("a missing or unreadable time goes last in its group, not last overall", () => {
  assert.deepEqual(order([{ id: 1, open: true }, { id: 2, open: false, at: at(1) }, { id: 3, open: true, at: at(90) }, { id: 4, open: true, at: "?" }]), [3, 4, 1, 2])
})

test("dispatching does not move a row", () => {
  const incidents = [incident(1, 6), incident(2, 18), incident(3, 41)]
  const before = queueRows(incidents, []).map((r) => r.id)
  assert.deepEqual(queueRows(incidents, [dispatch(1, 2, "Pending")]).map((r) => r.id), before)
})

test("counts in words", () => {
  assert.equal(count(1, "incident"), "1 incident")
  assert.equal(count(0, "dispatch", "dispatches"), "0 dispatches")
  assert.equal(count(1, "facility", "facilities"), "1 facility")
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
