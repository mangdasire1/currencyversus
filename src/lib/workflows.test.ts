// Task D1-7: every GitHub Actions step runs a fixed commit, and the dependency
// audit runs on every pull request that changes the dependencies.
import { test } from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..", ".github", "workflows")
const workflows = fs.readdirSync(DIR).filter((f) => /\.ya?ml$/.test(f)).map((f) => ({ f, text: fs.readFileSync(path.join(DIR, f), "utf8") }))

test("D1-7: every `uses:` is pinned to a full commit SHA, its version in a comment", () => {
  assert.ok(workflows.length >= 4)
  const uses = workflows.flatMap(({ f, text }) => text.split(/\r?\n/).filter((l) => /^\s*(-\s+)?uses:/.test(l)).map((l) => ({ f, l: l.trim() })))
  assert.ok(uses.length >= 5)
  for (const { f, l } of uses) assert.match(l, /^(- )?uses: [\w.-]+\/[\w.-]+(\/[\w./-]+)?@[0-9a-f]{40} # v\d+\.\d+\.\d+$/, `${f}: ${l}`)
  // one version per action across the files
  const byAction = new Map<string, Set<string>>()
  for (const { l } of uses) {
    const [, action, sha] = l.match(/uses: ([^@]+)@([0-9a-f]{40})/)!
    byAction.set(action, (byAction.get(action) ?? new Set()).add(sha))
  }
  for (const [action, shas] of byAction) assert.equal(shas.size, 1, `${action}: ${[...shas].join(", ")}`)
})

test("D1-7: the dependency audit also runs on pull requests that change package.json or the lockfile", () => {
  const audit = workflows.find((w) => w.f === "dependency-audit.yml")!.text.replace(/\r\n/g, "\n")
  assert.match(audit, /\non:\n(?:  .*\n|    .*\n|      .*\n)*?  pull_request:\n    paths:\n      - package\.json\n      - package-lock\.json\n/)
  assert.match(audit, /  schedule:\n    - cron: /) // still weekly
  assert.match(audit, /run: npm audit --audit-level=high/)
  assert.match(audit, /permissions:\n  contents: read/)
})
