// One span of the full ECB series, checked and asked again (task D2-0). In a
// D1b build one span came back cut short at byte 392,537 in 83 ms, most
// likely from Next's data cache; the by-year pages used it unchecked.
import { test } from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { fetchSpanChecked, spanCoverageProblem, parseEuroSpan } from "./ecb-span.ts"
import type { DailyEuroRates } from "./yearly.ts"

const SRC = path.join(path.dirname(fileURLToPath(import.meta.url)), "..")
const read = (...p: string[]) => fs.readFileSync(path.join(SRC, ...p), "utf8")

const RANGE = { start: "2009-01-01", end: "2018-12-31" }
function weekdays(from: string, to: string): DailyEuroRates {
  const out: DailyEuroRates = {}
  for (let d = new Date(`${from}T00:00:00Z`); d <= new Date(`${to}T00:00:00Z`); d.setUTCDate(d.getUTCDate() + 1)) {
    if (d.getUTCDay() !== 0 && d.getUTCDay() !== 6) out[d.toISOString().slice(0, 10)] = { USD: 1.2, TRY: 3.1 }
  }
  return out
}
const FULL = JSON.stringify({ base: "EUR", start_date: "2009-01-02", end_date: "2018-12-31", rates: weekdays("2009-01-02", "2018-12-31") })
const body = (s: string, status = 200) => new Response(s, { status })

// Who was asked: the cached path (Next's fetch) or the one around the cache.
function sources(first: Response[], again: Response[]) {
  const asked: string[] = []
  return {
    asked,
    first: async () => (asked.push("cache"), first.shift()!),
    again: async () => (asked.push("no-cache"), again.shift()!),
    sleep: async () => {},
  }
}

test("D2-0: a span cut short by the cache is asked again around the cache, and the whole one is used", async () => {
  const s = sources([body(FULL.slice(0, 392537 % FULL.length))], [body(FULL)])
  const r = await fetchSpanChecked("u", RANGE, s)
  assert.deepEqual(s.asked, ["cache", "no-cache"])
  assert.equal(r.attempt, 2)
  assert.equal(r.text, FULL) // the text the by-year rows are computed from
  assert.equal(Object.keys(r.rates).length, Object.keys(JSON.parse(FULL).rates).length)
})

test("D2-0: an answer that parses but does not cover the span — stops early, or another range — is asked again", async () => {
  const early = JSON.stringify({ base: "EUR", rates: weekdays("2009-01-02", "2015-06-30") })
  const other = JSON.stringify({ base: "EUR", rates: weekdays("1999-01-04", "2008-12-31") })
  assert.match(spanCoverageProblem(JSON.parse(early).rates, RANGE)!, /last day 2015-06-30, expected near 2018-12-31/)
  assert.match(spanCoverageProblem(JSON.parse(other).rates, RANGE)!, /first day 1999-01-04, expected near 2009-01-01/)
  assert.equal(spanCoverageProblem(JSON.parse(FULL).rates, RANGE), null)
  // the provider's step back to the business day before the start is fine; so is a newest day a few days old
  assert.equal(spanCoverageProblem(weekdays("2008-12-31", "2018-12-24"), RANGE), null)
  const s = sources([body(early)], [body(other), body(FULL)])
  const r = await fetchSpanChecked("u", RANGE, s)
  assert.deepEqual(s.asked, ["cache", "no-cache", "no-cache"])
  assert.equal(r.attempt, 3)
})

test("D2-0: after three failures the build stops with the span and the reason", async () => {
  const cut = FULL.slice(0, 1000)
  const s = sources([body(cut)], [body("", 503), body(cut)])
  await assert.rejects(fetchSpanChecked("u", RANGE, s), /ECB series 2009-01-01\.\.2018-12-31: 3 attempts failed, last: .*JSON/)
  assert.deepEqual(s.asked, ["cache", "no-cache", "no-cache"])
  const down = sources([body("", 503)], [body("", 503), body("", 503)])
  await assert.rejects(fetchSpanChecked("u", RANGE, down), /3 attempts failed, last: HTTP 503/)
  assert.throws(() => parseEuroSpan(JSON.stringify({ base: "USD", rates: {} }), RANGE), /expected euro reference rates/)
})

test("D2-0 wiring: the by-year pages' spans go through the check; the retry goes around Next's cache without making pages dynamic", () => {
  const data = read("lib", "build-data.ts")
  const full = data.slice(data.indexOf("function fetchUncached"), data.indexOf("// A pair's first publication day"))
  assert.match(full, /const span = await fetchSpanChecked\(`\$\{BASE_URL\}\/\$\{range\.start\}\.\.\$\{range\.end\}\?symbols=\$\{EUR_SYMBOLS\}`, range, \{\s*first: \(url\) => fetchWithRetry\(url\),\s*again: fetchUncached,/)
  assert.match(full, /return span\.text/)
  assert.match(full, /https\s*\.get\(url,/) // Node's https: not Next's patched fetch, so no data cache
  assert.doesNotMatch(full, /fetch\(url/)
  // no-store would make the export fail (handover §3): not anywhere in the app's code
  for (const f of ["build-data.ts", "ecb-span.ts", "first-days.ts"]) assert.doesNotMatch(read("lib", f).replace(/\/\/.*$/gm, ""), /no-store/, f)
  // nothing touches out/ before the pages are built: a failed build leaves the last good out/ whole
  const sitemap = fs.readFileSync(path.join(SRC, "..", "scripts", "generate-sitemap.js"), "utf8").replace(/\/\/.*$/gm, "")
  assert.doesNotMatch(sitemap, /"out"/)
  assert.match(sitemap, /fs\.writeFileSync\(path\.join\(root, "public", "sitemap\.xml"\), sitemap, "utf-8"\)/)
  // the first-days script checks the same way
  assert.match(fs.readFileSync(path.join(SRC, "..", "scripts", "currency-first-days.mjs"), "utf8"), /await fetchSpanChecked\(/)
})
