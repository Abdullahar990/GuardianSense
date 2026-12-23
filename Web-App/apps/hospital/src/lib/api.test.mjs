import { test, beforeEach } from "node:test"
import assert from "node:assert/strict"

const store = new Map()
let went = null
let sent = null
globalThis.localStorage = {
  getItem: (k) => store.get(k) ?? null,
  setItem: (k, v) => store.set(k, v),
  removeItem: (k) => store.delete(k),
}
globalThis.window = { location: { assign: (u) => (went = u) }, dispatchEvent() {} }

const { api, login, saveSession, readSession, UNREACHABLE } = await import("./api.ts")

const reply = (status, body) => {
  globalThis.fetch = async (url, init) => {
    sent = { url, init }
    return new Response(typeof body === "string" ? body : JSON.stringify(body), { status })
  }
}

beforeEach(() => {
  store.clear()
  went = null
  sent = null
})

test("sends the token and a timeout, returns data", async () => {
  saveSession({ token: "t1", account: {} })
  reply(200, { success: true, data: [1] })
  assert.deepEqual(await api("/api/x"), [1])
  assert.equal(sent.init.headers.Authorization, "Bearer t1")
  assert.ok(sent.init.signal instanceof AbortSignal)
})

test("401 ends the session and goes to the login page", async () => {
  saveSession({ token: "t1", account: {} })
  reply(401, { success: false, message: "expired" })
  await assert.rejects(api("/api/x"), /Your session has ended/)
  assert.equal(readSession(), null)
  assert.equal(went, "/login?ended=1")
})

test("403 and 409 show the server message and keep the session", async () => {
  saveSession({ token: "t1", account: {} })
  for (const status of [403, 409]) {
    reply(status, { success: false, message: "Nope " + status })
    await assert.rejects(api("/api/x", "POST", {}), { message: "Nope " + status, status })
  }
  assert.ok(readSession())
})

test("server errors, bad bodies and network failures read the same", async () => {
  reply(500, { success: false, message: "stack trace" })
  await assert.rejects(api("/api/x"), { message: UNREACHABLE })
  reply(200, "<html>")
  await assert.rejects(api("/api/x"), { message: UNREACHABLE })
  globalThis.fetch = async () => {
    throw new TypeError("fetch failed")
  }
  await assert.rejects(api("/api/x"), { message: UNREACHABLE })
})

const answer = (data) => reply(200, { success: true, data: { user: {}, hospital: null, station: null, session: { access_token: "t2" }, ...data } })

test("wrong password shows the message without a redirect", async () => {
  reply(401, { success: false, message: "Invalid email or password" })
  await assert.rejects(login("a@b.c", "x"), /Invalid email or password/)
  assert.equal(went, null)
  assert.equal(readSession(), null)
})

test("the other portal's account is refused and nothing is stored", async () => {
  answer({ station: { name: "Other" } })
  await assert.rejects(login("a@b.c", "x"), /not a hospital account/)
  assert.equal(readSession(), null)
})

test("login stores the token and the account", async () => {
  answer({ hospital: { name: "Mine" } })
  await login("a@b.c", "x")
  assert.deepEqual(JSON.parse(readSession()), { token: "t2", account: { name: "Mine" } })
})

test("field messages from the server are shown", async () => {
  reply(400, { success: false, message: "Validation failed", error: "phone is required, city is required" })
  await assert.rejects(api("/api/x", "POST", {}), { message: "Validation failed: phone is required, city is required" })
})

test("a dispatch moves one step at a time", async () => {
  const { advanceDispatch } = await import("./api.ts")
  const steps = []
  globalThis.fetch = async (url, init) => {
    steps.push(JSON.parse(init.body).dispatch_status)
    return new Response(JSON.stringify({ success: true }))
  }
  await advanceDispatch({ dispatch_id: 1, dispatch_status: "Pending" })
  await advanceDispatch({ dispatch_id: 1, dispatch_status: "En Route" })
  assert.deepEqual(steps, ["En Route", "Resolved"])
})
