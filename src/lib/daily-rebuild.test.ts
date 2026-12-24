// Task E1, Görev 1: the daily rebuild. The Worker is run whole, with made-up
// answers; every run also checks that the hook address is in no log or error.
import { test } from "node:test"
import assert from "node:assert/strict"
import { execFileSync, spawnSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { inspect } from "node:util"
import * as workerModule from "../../workers/daily-rebuild/worker.mjs"

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..")
const read = (...p: string[]) => fs.readFileSync(path.join(ROOT, ...p), "utf8").replace(/\r\n/g, "\n")
const HOOK = "https://api.cloudflare.com/client/v4/pages/webhooks/deploy_hooks/not-a-real-hook-5e1f"

type Answer = () => Response | Promise<Response>
const json = (body: unknown, status = 200): Answer => () => new Response(JSON.stringify(body), { status })
const rates = (date: unknown) => json({ amount: 1, base: "EUR", date, rates: { USD: 1.07 } })
const live = (date: unknown) => json({ buildTime: "2026-12-24T14:54:50Z", commit: "abc", fx: { pair: "USD/EUR", date }, metals: {} })
const down: Answer = () => Promise.reject(new TypeError("fetch failed"))

async function run(o: { rates?: Answer; live?: Answer; hook?: Answer; url?: string | null }) {
  const calls: { method: string; url: string }[] = []
  const lines: string[] = []
  const saved = { fetch: globalThis.fetch, log: console.log, error: console.error, warn: console.warn }
  const url = o.url === undefined ? HOOK : o.url
  globalThis.fetch = (async (u: string, init?: RequestInit) => {
    const method = init?.method ?? "GET"
    if (method !== "GET") { calls.push({ method, url: u }); return (o.hook ?? json({ result: { id: "deployment-id" } }))() }
    if (u.startsWith("https://api.frankfurter.dev/")) return (o.rates ?? rates("2026-12-24"))()
    if (u.startsWith("https://currencyversus.com/build-info.json")) return (o.live ?? live("2026-12-23"))()
    throw new Error(`unexpected request: ${u}`)
  }) as typeof fetch
  console.log = console.error = console.warn = (...a: unknown[]) => void lines.push(a.map((x) => (typeof x === "string" ? x : inspect(x, { depth: 9 }))).join(" "))
  let error: unknown = null
  try {
    await workerModule.default.scheduled({}, url === null ? {} : { DEPLOY_HOOK_URL: url })
  } catch (e) {
    error = e
  } finally {
    Object.assign(globalThis, { fetch: saved.fetch })
    Object.assign(console, { log: saved.log, error: saved.error, warn: saved.warn })
  }
  const said = `${lines.join("\n")}\n${error ? inspect(error, { depth: 9, showHidden: true }) : ""}`
  if (url?.trim()) for (const secret of [url.trim(), "not-a-real-hook", "deploy_hooks", "deployment-id"]) assert.ok(!said.includes(secret), `the log says "${secret}":\n${said}`)
  assert.equal(lines.length, 1, `one line per run:\n${said}`)
  return { calls, line: lines[0], failed: error !== null }
}

test("E1-1: a newer ECB day → the deploy hook is called once", async () => {
  const r = await run({ rates: rates("2026-12-24"), live: live("2026-12-23") })
  assert.deepEqual(r.calls, [{ method: "POST", url: HOOK }])
  assert.equal(r.failed, false)
  assert.match(r.line, /build started\. Latest ECB day 2026-12-24, live site 2026-12-23\./)
  // across a year's end, and with the space a paste can leave around the address
  assert.deepEqual((await run({ rates: rates("2027-01-04"), live: live("2026-12-31"), url: ` ${HOOK}\n` })).calls, [{ method: "POST", url: HOOK }])
})

test("E1-1: the same day, or a live site ahead of Frankfurter → no call, not a failure", async () => {
  for (const day of ["2026-12-24", "2026-12-28"]) {
    const r = await run({ rates: rates("2026-12-24"), live: live(day) })
    assert.deepEqual(r.calls, [], day)
    assert.equal(r.failed, false, day)
    assert.match(r.line, /nothing to do/, day)
  }
})

test("E1-1: a day that cannot be read, on either side → no call, a failed run, a log that names it", async () => {
  const bad: [string, Answer, RegExp][] = [
    ["down", down, /did not answer/],
    ["522", json({}, 522), /answered HTTP 522/],
    ["not JSON", () => new Response("<html>"), /gave no valid day/],
    ["no day", json({}), /gave no valid day/],
    ["null day", () => rates(null)(), /gave no valid day/],
    ["not a day", json({ date: "soon", fx: { date: "soon" } }), /gave no valid day/],
  ]
  for (const [what, answer, says] of bad) {
    for (const [side, name] of [["rates", "Frankfurter"], ["live", "build-info.json"]] as const) {
      const r = await run({ [side]: answer })
      assert.deepEqual(r.calls, [], `${side}: ${what}`)
      assert.equal(r.failed, true, `${side}: ${what}`)
      assert.match(r.line, new RegExp(`no build started: ${name.replace(".", "\\.")} `), `${side}: ${what}`)
      assert.match(r.line, says, `${side}: ${what}`)
    }
  }
})

test("E1-1: the hook address stays out of the log when the hook fails, too", async () => {
  // errors as the platforms write them: with the address in the text and the cause
  const leaky: Answer = () => Promise.reject(Object.assign(new TypeError(`Failed to parse URL from ${HOOK}`), { cause: new Error(HOOK), input: HOOK }))
  const r = await run({ hook: leaky })
  assert.equal(r.failed, true)
  assert.match(r.line, /no build started: the deploy hook did not answer/)
  const refused = await run({ hook: json({ errors: [{ message: `no such hook ${HOOK}` }] }, 404) })
  assert.equal(refused.failed, true)
  assert.match(refused.line, /the deploy hook answered HTTP 404/)
})

test("E1-1: a missing or mistaken secret → nothing is called, the log says which secret, not its value", async () => {
  for (const url of [null, "", "  "]) assert.match((await run({ url })).line, /DEPLOY_HOOK_URL is not set/)
  for (const url of [`curl -X POST "${HOOK}"`, `"${HOOK}"`, `${HOOK} -d ""`, "https://example.com/not-a-real-hook", HOOK.replace("https", "http")]) {
    const r = await run({ url })
    assert.deepEqual(r.calls, [])
    assert.match(r.line, /DEPLOY_HOOK_URL is not a Cloudflare deploy hook address/)
  }
})

test("E1-1: nothing outside can start the Worker; it runs four times on weekdays", () => {
  assert.deepEqual(Object.keys(workerModule), ["default"])
  assert.deepEqual(Object.keys(workerModule.default), ["scheduled"]) // no `fetch` handler
  const config = JSON.parse(read("workers", "daily-rebuild", "wrangler.jsonc").replace(/^\s*\/\/.*$/gm, ""))
  assert.equal(config.workers_dev, false)
  assert.equal(config.preview_urls, false)
  for (const key of ["route", "routes", "vars", "assets"]) assert.ok(!(key in config), key)
  assert.deepEqual(config.triggers.crons, ["20 14-17 * * MON-FRI"])
  assert.equal(config.main, "worker.mjs")
})

test("E1-1: the backup workflow makes the same check; started by hand it always calls the hook", () => {
  const yml = read(".github", "workflows", "daily-rebuild.yml")
  assert.match(yml, /^permissions: \{\}$/m)
  assert.deepEqual(yml.match(/^\s+(\w[\w-]*): (read|write)\b/gm)?.map((l) => l.trim()), ["contents: read"])
  assert.match(yml, /if: github\.event_name == 'schedule'\n        run: node scripts\/daily-rebuild\.mjs\n/)
  assert.match(yml, /if: github\.event_name == 'workflow_dispatch'\n        run: curl [^\n]*--output \/dev\/null[^\n]* -X POST "\$DEPLOY_HOOK_URL"\n/)
  assert.equal((yml.match(/curl /g) ?? []).length, 1)
  // the script: exit 1 with the reason when the run fails, before any request here
  const r = spawnSync(process.execPath, [path.join(ROOT, "scripts", "daily-rebuild.mjs")], { encoding: "utf8", env: { ...process.env, DEPLOY_HOOK_URL: "" } })
  assert.equal(r.status, 1)
  assert.match(r.stderr, /DEPLOY_HOOK_URL is not set/)
})

test("E1-1: no deploy hook address in any file of the repository", () => {
  const hits = spawnSync("git", ["grep", "-nIE", "deploy_hooks/[0-9a-f]{8}"], { cwd: ROOT, encoding: "utf8" })
  assert.equal(hits.stdout, "")
  assert.ok(execFileSync("git", ["ls-files"], { cwd: ROOT, encoding: "utf8" }).length > 0) // git answered
})
