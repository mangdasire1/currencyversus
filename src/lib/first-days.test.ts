// Each currency's first ECB day, once per build (task D1b-3): the pair pages'
// first selectable day without the full series in every build worker.
import { test } from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import {
  currencyFirstDays, pairFirstDayOf, firstDayMismatches, loadCurrencyFirstDays, readFirstDays, firstDaysFromThisBuild, FIRST_DAYS_ENV,
} from "./first-days.ts"
import type { FirstDays } from "./first-days.ts"
import { pairFirstDay } from "./yearly.ts"
import type { DailyEuroRates, SpanRange } from "./yearly.ts"

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..")
const read = (...p: string[]) => fs.readFileSync(path.join(ROOT, ...p), "utf8")

const CODES = ["EUR", "USD", "TRY", "BRL"]

// What the provider returns: every weekday from the euro's launch; "TRY" from
// 1999 too (the old lira / 1,000,000, not an ECB TRY rate), BRL only from 13
// January 2000. `extra` adds a currency from a later day.
function providerSeries(to = "2026-12-18", extra: Record<string, string> = {}): DailyEuroRates {
  const out: DailyEuroRates = {}
  for (let d = new Date("1999-01-04T00:00:00Z"); d <= new Date(`${to}T00:00:00Z`); d.setUTCDate(d.getUTCDate() + 1)) {
    if (d.getUTCDay() === 0 || d.getUTCDay() === 6) continue
    const day = d.toISOString().slice(0, 10)
    out[day] = { USD: 1.17, TRY: day < "2005-01-01" ? 1.7 : 1.8 }
    if (day >= "2000-01-13") out[day].BRL = 2.1
    for (const [code, from] of Object.entries(extra)) if (day >= from) out[day][code] = 3.3
  }
  return out
}
const inSpan = (euro: DailyEuroRates, r: SpanRange) => Object.fromEntries(Object.entries(euro).filter(([d]) => d >= r.start && d <= r.end))
const TODAY = new Date("2026-12-19T10:00:00Z")

test("D1b-3: the first days give every pair the same first day as the full series (task D1-4) — TRY 2005-01-03, BRL 2000-01-13", () => {
  const euro = providerSeries()
  const days = currencyFirstDays(euro, CODES) as FirstDays
  assert.deepEqual(days, { EUR: "1999-01-04", USD: "1999-01-04", TRY: "2005-01-03", BRL: "2000-01-13" })
  for (const base of CODES) for (const target of CODES) {
    if (base !== target) assert.equal(pairFirstDayOf(days, base, target), pairFirstDay(euro, base, target), `${base}/${target}`)
  }
  assert.deepEqual(firstDayMismatches(euro, days, CODES), [])
  assert.equal(pairFirstDayOf(days, "USD", "XYZ"), null)
})

test("D1b-3: one span is downloaded when every currency starts in it; the next only when one starts later", async () => {
  const euro = providerSeries()
  const asked: string[] = []
  const fetchSpan = async (r: SpanRange) => (asked.push(`${r.start}..${r.end}`), inSpan(euro, r))
  const r = await loadCurrencyFirstDays(TODAY, fetchSpan, CODES)
  assert.deepEqual(asked, ["1999-01-04..2008-12-31"])
  assert.equal(r.days.TRY, "2005-01-03")
  // a currency first published in 2010: the second span is needed, the third is not
  const later = providerSeries("2026-12-18", { KRW: "2010-03-01" })
  asked.length = 0
  const r2 = await loadCurrencyFirstDays(TODAY, async (s) => (asked.push(s.start), inSpan(later, s)), [...CODES, "KRW"])
  assert.deepEqual(asked, ["1999-01-04", "2009-01-01"])
  assert.equal(r2.days.KRW, "2010-03-01")
})

test("D1b-3: the build stops on a currency with no rate, and on a pair whose first day the rule would get wrong", async () => {
  const euro = providerSeries()
  await assert.rejects(loadCurrencyFirstDays(TODAY, async (r) => inSpan(euro, r), [...CODES, "XYZ"]), /no rate at all for XYZ/)
  // BRL missing on 2005-01-03, TRY's first day: BRL/TRY would start a day later in the data
  const gap = providerSeries()
  delete gap["2005-01-03"].BRL
  await assert.rejects(loadCurrencyFirstDays(TODAY, async (r) => inSpan(gap, r), CODES), /BRL\/TRY: 2005-01-03 by first days, 2005-01-04 in the series/)
  // a span that fails stops it too
  await assert.rejects(loadCurrencyFirstDays(TODAY, async () => { throw new Error("HTTP 522") }, CODES), /HTTP 522/)
})

// a build worker: pid 5064, its parent (`next build`) 11992, which stamped the value
const WORKER = ["11992", 5064, 11992] as const

test("D1b-3: a build worker without valid first days stops the build", () => {
  const ok = JSON.stringify({ EUR: "1999-01-04", USD: "1999-01-04", TRY: "2005-01-03", BRL: "2000-01-13" })
  assert.deepEqual(readFirstDays(ok, CODES, ...WORKER).TRY, "2005-01-03")
  assert.throws(() => readFirstDays(undefined, CODES, ...WORKER), new RegExp(`${FIRST_DAYS_ENV} is not set`))
  assert.throws(() => readFirstDays("{\"EUR\":\"1999", CODES, ...WORKER), /is not JSON/)
  assert.throws(() => readFirstDays(JSON.stringify({ EUR: "1999-01-04", USD: "1999-01-04" }), CODES, ...WORKER), /no valid first day for TRY, BRL/)
  assert.throws(() => readFirstDays(JSON.stringify({ EUR: "1999-01-04", USD: "1998-12-31", TRY: "2005-01-03", BRL: "2000-01-13" }), CODES, ...WORKER), /for USD/)
})

test("D2-0: a value not computed by this build — set in the shell, valid-looking but wrong — is never used", () => {
  // TRY a day too early: looks valid, would open the lira's old-lira days
  const wrong = JSON.stringify({ EUR: "1999-01-04", USD: "1999-01-04", TRY: "2004-12-31", BRL: "2000-01-13" })
  assert.throws(() => readFirstDays(wrong, CODES, undefined, 5064, 11992), /was not computed by this build/) // no stamp
  assert.throws(() => readFirstDays(wrong, CODES, "777", 5064, 11992), /was not computed by this build/) // an earlier build's stamp
  // the main process (and next dev) accepts its own stamp, a worker its parent's
  assert.equal(firstDaysFromThisBuild("11992", 11992, 41588), true)
  assert.equal(firstDaysFromThisBuild("11992", 5064, 11992), true)
  assert.equal(firstDaysFromThisBuild("777", 11992, 41588), false)
  assert.equal(firstDaysFromThisBuild("", 11992, 41588), false)
  assert.equal(firstDaysFromThisBuild(undefined, 11992, 41588), false)
})

test("D1b-3 wiring: computed once in next.config.ts before any page; pair pages read it, only the by-year pages load the full series", () => {
  const config = read("next.config.ts")
  // computed unless this process or its parent stamped it; a shell value is dropped first
  assert.match(config, /const fromThisBuild = !!owner && \(owner === String\(process\.pid\) \|\| owner === String\(process\.ppid\)\)/)
  assert.match(config, /if \(\(phase === PHASE_PRODUCTION_BUILD \|\| phase === PHASE_DEVELOPMENT_SERVER\) && !fromThisBuild\) \{\s*delete process\.env\.CV_CURRENCY_FIRST_DAYS;\s*delete process\.env\.CV_FIRST_DAYS_OWNER;/)
  assert.match(config, /\.trim\(\);\s*process\.env\.CV_FIRST_DAYS_OWNER = String\(process\.pid\);/)
  assert.match(config, /process\.env\.CV_CURRENCY_FIRST_DAYS = execFileSync\(process\.execPath, \[\.\.\.flags, script\]/)
  assert.match(config, /"scripts", "currency-first-days\.mjs"/)
  assert.match(config, /if \(phase === PHASE_PRODUCTION_BUILD\) throw new Error\(/)
  const script = read("scripts", "currency-first-days.mjs")
  assert.match(script, /process\.stdout\.write\(JSON\.stringify\(days\)\)/)
  assert.match(script, /process\.exit\(1\)/)
  assert.equal((script.match(/console\.log/g) ?? []).length, 0) // stdout carries the JSON only
  const data = read("src", "lib", "build-data.ts")
  assert.match(data, /firstDaysMemo \?\?= readFirstDays\(process\.env\.CV_CURRENCY_FIRST_DAYS, ALL_CODES, process\.env\.CV_FIRST_DAYS_OWNER, process\.pid, process\.ppid\)/)
  // the full series: its loader, and the by-year rows — nothing else
  assert.deepEqual(data.match(/fullEuroSeries\(\)/g), ["fullEuroSeries()", "fullEuroSeries()"])
  assert.match(data, /yearlyRows\(await fullEuroSeries\(\), base, target\)/)
  const firstDay = data.slice(data.indexOf("export async function getBuildTimeFirstDay"), data.indexOf("export async function getBuildTimeYearly"))
  assert.doesNotMatch(firstDay, /fullEuroSeries|fetch/)
})
