// Task D1-6: the year turns at the ECB's first January publication. Fake
// clocks 2027-01-02 (no 2027 publication yet) and 2027-01-05 (one: 4 January)
// run through the build's own series loader, a fake provider answering with
// what had been published by then (16:00 CET, 15:00 UTC).
import { test } from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { loadFullEuroSeries, yearlyRows, yearLabelEn, yearLabelTr } from "./yearly.ts"
import type { DailyEuroRates, SpanRange, YearRow } from "./yearly.ts"
import { yearlyCsv, yearSpan, yearEndPoints, yearCells, newestFirst } from "./by-year.ts"
import { yearLabelEs, yearLabelPt, yearLabelFr } from "./by-year-text.ts"
import { isEcbPublicationDay } from "./freshness.ts"
import { fingerprint, nextManifest } from "./lastmod.ts"

const SRC = path.join(path.dirname(fileURLToPath(import.meta.url)), "..")

// Every ECB publication day from the euro's launch to the end of January 2027,
// with rates that move every day (no two year-ends alike).
const ALL: DailyEuroRates = {}
for (let d = new Date("1999-01-04T00:00:00Z"), i = 0; d <= new Date("2027-01-29T00:00:00Z"); d.setUTCDate(d.getUTCDate() + 1)) {
  const day = d.toISOString().slice(0, 10)
  if (!isEcbPublicationDay(day)) continue
  i++
  ALL[day] = { USD: 1 + (i % 97) / 1000, TRY: 1.5 + i / 100 }
}

// The provider at a given moment: days published by then, within the span.
const provider = (clock: Date, lastPublished?: string) => async (range: SpanRange) => {
  const rates: DailyEuroRates = {}
  for (const [day, r] of Object.entries(ALL)) {
    const out = new Date(`${day}T15:00:00Z`) <= clock && (!lastPublished || day <= lastPublished)
    if (out && day >= range.start && day <= range.end) rates[day] = r
  }
  return JSON.stringify({ base: "EUR", rates })
}
const buildAt = async (iso: string, lastPublished?: string) => {
  const clock = new Date(iso)
  const euro = await loadFullEuroSeries(clock, provider(clock, lastPublished), () => {})
  return yearlyRows(euro, "USD", "TRY")
}
const cross = (day: string) => ALL[day].TRY / ALL[day].USD
const year = (rows: YearRow[], y: number) => rows.find((r) => r.year === y)!

test("D1-6 2027-01-02 (no 2027 publication yet): 2026 runs to its last publication day, 31 December, and is not yet final", async () => {
  assert.equal(isEcbPublicationDay("2026-12-31"), true)
  assert.equal(isEcbPublicationDay("2027-01-01"), false) // TARGET holiday; 2 and 3 January: weekend
  const rows = await buildAt("2027-01-02T10:00:00Z")
  const y2026 = rows.at(-1)!
  assert.equal(y2026.year, 2026) // no 2027 row: nothing to show yet
  assert.equal(y2026.end.date, "2026-12-31")
  assert.equal(y2026.current, true) // final only at the first January publication
  assert.equal(yearLabelEn(y2026), "2026 (year to 31 Dec 2026)")
  assert.equal(yearSpan(rows), "2005–2026")
  assert.match(yearlyCsv(rows).split("\n")[1], /^2026,year_to_date,2026-01-02,2026-12-31,/)
})

test("D1-6 2027-01-05 (one publication, 4 January): 2026 final, 2027 a one-day partial row, changes from the right year-ends", async () => {
  const rows = await buildAt("2027-01-05T10:00:00Z")
  const [y2025, y2026, y2027] = [year(rows, 2025), year(rows, 2026), year(rows, 2027)]
  // 2026: final, ends on 31 December, change from the 2025 year-end
  assert.equal(y2026.current, false)
  assert.equal(y2026.end.date, "2026-12-31")
  assert.equal(y2026.end.rate, cross("2026-12-31"))
  assert.equal(y2025.end.date, "2025-12-31")
  assert.equal(y2026.changePct, (cross("2026-12-31") / cross("2025-12-31") - 1) * 100)
  assert.equal(y2026.days, Object.keys(ALL).filter((d) => d.startsWith("2026-")).length)
  // 2027: one day, every figure that day's rate, change from the 2026 year-end
  assert.equal(y2027.current, true)
  assert.equal(y2027.days, 1)
  for (const p of [y2027.end, y2027.low, y2027.high]) assert.deepEqual([p.date, p.rate], ["2027-01-04", cross("2027-01-04")])
  assert.equal(y2027.first, "2027-01-04")
  assert.equal(y2027.average, cross("2027-01-04"))
  assert.equal(y2027.changePct, (cross("2027-01-04") / cross("2026-12-31") - 1) * 100)
  assert.equal(y2027.partialStart, false) // the year's own first publication day
  // labels in five languages: 2026 plain, 2027 to 4 January
  assert.deepEqual([yearLabelEn, yearLabelTr, yearLabelEs, yearLabelPt, yearLabelFr].map((f) => f(y2026)), ["2026", "2026", "2026", "2026", "2026"])
  assert.equal(yearLabelEn(y2027), "2027 (year to 4 Jan 2027)")
  assert.equal(yearLabelTr(y2027), "2027 (yıl başından 04.01.2027'ye)")
  for (const f of [yearLabelEs, yearLabelPt, yearLabelFr]) assert.match(f(y2027), /^2027 \(.+04\/01\/2027\)$/)
  // CSV, title, chart follow
  const csv = yearlyCsv(rows).split("\n")
  assert.match(csv[1], /^2027,year_to_date,2027-01-04,2027-01-04,[^,]+,[^,]+,[^,]+,2027-01-04,[^,]+,2027-01-04,[^,]+,1$/)
  assert.match(csv[2], /^2026,full,2026-01-02,2026-12-31,/)
  assert.equal(yearSpan(rows), "2005–2027")
  assert.deepEqual(yearEndPoints(rows).at(-1), { date: "2027-01-04", rate: cross("2027-01-04") })
})

test("D1-6: a late provider (nothing after 30 December) never makes 2026 look complete", async () => {
  const rows = await buildAt("2027-01-05T10:00:00Z", "2026-12-30")
  const last = rows.at(-1)!
  assert.equal(last.year, 2026)
  assert.equal(last.current, true)
  assert.equal(yearLabelEn(last), "2026 (year to 30 Dec 2026)")
})

test("D1-6: the sitemap date moves with the rollover — and only then", async () => {
  // the by-year table as the page shows it: label and figures per row
  const page = (rows: YearRow[]) => `<html><body><table>${newestFirst(rows).map((r) => {
    const c = yearCells(r)
    return `<tr><td>${yearLabelEn(r)}</td><td>${c.end}</td><td>${c.endDate}</td><td>${c.average}</td><td>${c.change}</td></tr>`
  }).join("")}</table></body></html>`
  const jan2 = page(await buildAt("2027-01-02T10:00:00Z"))
  const jan2Later = page(await buildAt("2027-01-03T20:00:00Z")) // a weekend rebuild: same data
  const jan5 = page(await buildAt("2027-01-05T10:00:00Z"))
  const url = "/usd-vs-try/by-year/"
  const prev = { [url]: { fingerprint: fingerprint(jan2), lastmod: "2027-01-02" } }
  assert.equal(nextManifest(prev, { [url]: fingerprint(jan2Later) }, "2027-01-03").manifest[url].lastmod, "2027-01-02")
  assert.equal(nextManifest(prev, { [url]: fingerprint(jan5) }, "2027-01-05").manifest[url].lastmod, "2027-01-05")
})

test("D1-6: no clock in the yearly rows, and verify-by-year takes its years from the ECB series too", () => {
  const yearly = fs.readFileSync(path.join(SRC, "lib", "yearly.ts"), "utf8")
  assert.match(yearly, /export function yearlyRows\(euro: DailyEuroRates, base: string, target: string\): YearRow\[\]/)
  assert.doesNotMatch(yearly.replace(/\/\/[^\n]*/g, ""), /getUTCFullYear\(\)|new Date\(\)/)
  const verify = fs.readFileSync(path.join(SRC, "..", "scripts", "verify-by-year.mjs"), "utf8")
  assert.match(verify, /const latestYear = rates \? Math\.max\(\.\.\.Object\.keys\(rates\)\.map\(\(d\) => Number\(d\.slice\(0, 4\)\)\)\) : thisYear/)
  assert.match(verify, /const Y = latestYear - 1/)
  assert.match(verify, /const want = Array\.from\(\{ length: latestYear - p\.first \+ 1 \}, \(_, i\) => latestYear - i\)/)
  assert.match(verify, /\$\{p\.first\}–\$\{latestYear\}/)
  assert.match(verify, /v1\/\$\{thisYear - 3\}-12-01\.\.\?symbols=/) // open-ended: up to the latest publication
  assert.doesNotMatch(verify, /thisYear - 1\b/)
})
