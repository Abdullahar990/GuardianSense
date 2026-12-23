import { test } from "node:test"
import assert from "node:assert/strict"
import { existsSync, readdirSync, readFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { pairs } from "./sync.mjs"

test("every portal has the same shared files as shared-ui", () => {
  const differ = pairs().filter(([from, to]) => !existsSync(to) || !readFileSync(from).equals(readFileSync(to)))
  assert.deepEqual(differ.map(([, to]) => to), [], "run: node Web-App/shared-ui/sync.mjs")
})

test("no portal has an extra file in src/shared", () => {
  const known = new Set(pairs().map(([, to]) => to))
  for (const dir of new Set([...known].map(dirname).filter((d) => d.endsWith(join("src", "shared"))))) {
    for (const name of readdirSync(dir)) assert.ok(known.has(join(dir, name)), join(dir, name))
  }
})
