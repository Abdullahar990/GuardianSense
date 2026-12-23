// Master copies live here because each portal is built on its own (one Vercel project each).
// `node shared-ui/sync.mjs` copies them into the three apps; sync.test.mjs fails when a copy differs.
import { cpSync, mkdirSync, readdirSync, statSync } from "node:fs"
import { dirname, join, relative } from "node:path"
import { fileURLToPath } from "node:url"

const here = dirname(fileURLToPath(import.meta.url))
const APPS = ["hospital", "police", "admin"]

const files = (dir) => (statSync(dir).isDirectory() ? readdirSync(dir).flatMap((n) => files(join(dir, n))) : [dir])

/** [master, copy] for every shared file in every portal. */
export const pairs = () =>
  APPS.flatMap((app) =>
    [["src", "src/shared"], ["tests", "tests"], ["lighthouserc.json", "lighthouserc.json"]].flatMap(([from, to]) =>
      files(join(here, from)).map((file) => [file, join(here, "../apps", app, to, relative(join(here, from), file))]),
    ),
  )

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  for (const [from, to] of pairs()) {
    mkdirSync(dirname(to), { recursive: true })
    cpSync(from, to)
  }
}
