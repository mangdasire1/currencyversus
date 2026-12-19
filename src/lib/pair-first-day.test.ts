// Task D1-4: no Turkish lira date before the new lira (2005-01-03), and every
// pair's first selectable day comes from the data, not one fixed date.
import { test } from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { pairFirstDay, pairFloor, yearlyRows } from "./yearly.ts"
import type { DailyEuroRates } from "./yearly.ts"
import { readShareState, sharedLinkNote, shareFieldCount, EN_LIRA_DATA } from "./share-state.ts"
import { trSharedLinkNote, TR_LIRA_DATA } from "./pilot-format-tr.ts"
import { ptSharedLinkNote } from "./pilot-format-pt.ts"
import { TR_TWO_DATES } from "./ui-tr.ts"

const SRC = path.join(path.dirname(fileURLToPath(import.meta.url)), "..")
const read = (...p: string[]) => fs.readFileSync(path.join(SRC, ...p), "utf8")

// What the provider returns: every weekday from the euro's launch; "TRY"
// from 1999 too (the old lira / 1,000,000), BRL only from 13 January 2000.
function providerSeries(): DailyEuroRates {
  const out: DailyEuroRates = {}
  for (let d = new Date("1999-01-04T00:00:00Z"); d <= new Date("2006-01-31T00:00:00Z"); d.setUTCDate(d.getUTCDate() + 1)) {
    if (d.getUTCDay() === 0 || d.getUTCDay() === 6) continue
    const day = d.toISOString().slice(0, 10)
    out[day] = { USD: 1.17, TRY: day < "2005-01-01" ? 1.7 : 1.8 }
    if (day >= "2000-01-13") out[day].BRL = 2.1
  }
  return out
}

test("D1-4: a pair's first day comes from its data — TRY pairs 2005-01-03, BRL pairs 2000-01-13, others the euro's first day", () => {
  const euro = providerSeries()
  assert.equal(pairFirstDay(euro, "USD", "TRY"), "2005-01-03")
  assert.equal(pairFirstDay(euro, "TRY", "EUR"), "2005-01-03")
  assert.equal(pairFirstDay(euro, "BRL", "TRY"), "2005-01-03")
  assert.equal(pairFirstDay(euro, "USD", "BRL"), "2000-01-13")
  assert.equal(pairFirstDay(euro, "EUR", "BRL"), "2000-01-13")
  assert.equal(pairFirstDay(euro, "EUR", "USD"), "1999-01-04")
  assert.equal(pairFirstDay(euro, "USD", "XYZ"), null) // no common day: the build stops (build-data.ts)
  // the same rule as the by-year pages: their first row starts on the same day
  assert.equal(pairFloor("USD", "TRY"), "2005-01-03")
  assert.equal(yearlyRows(euro, "USD", "TRY", new Date("2026-12-19T00:00:00Z"))[0].first, pairFirstDay(euro, "USD", "TRY"))
  assert.equal(yearlyRows(euro, "USD", "BRL", new Date("2026-12-19T00:00:00Z"))[0].first, "2000-01-13")
})

const TRY_PAGE = { period: "10y", from: "2016-12-19", periods: ["10y"], today: "2026-12-19", earliest: "2005-01-03" }
const BRL_PAGE = { ...TRY_PAGE, earliest: "2000-01-13" }

test("D1-4: a TRY link with 2004-12-31 is not applied, and the page says why", () => {
  const q = "?from=2004-12-31&to=2025-01-02"
  const r = readShareState(q, TRY_PAGE)
  assert.equal(r.state.from, TRY_PAGE.from) // the page's default, never 2004-12-31
  assert.deepEqual(r.dates, { from: false, to: true })
  assert.deepEqual(r.early, ["from"])
  assert.deepEqual(r.ignored, []) // a real day: explained, not called invalid
  const early = { fields: r.early, firstDay: TRY_PAGE.earliest, lira: true }
  assert.equal(TR_LIRA_DATA, "Türk lirası verisi 1 Ocak 2005 para birimi değişiminden sonrasını kapsar.")
  assert.ok(trSharedLinkNote(r.dates, r.ignored, shareFieldCount(q), early).includes(TR_LIRA_DATA))
  assert.ok(sharedLinkNote(r.dates, r.ignored, shareFieldCount(q), early).includes(EN_LIRA_DATA))
  assert.equal(TR_TWO_DATES.liraData, TR_LIRA_DATA) // the same words under the date field
  // only old dates in the link: the defaults, and still the reason
  const only = readShareState("?from=2003-01-03", TRY_PAGE)
  assert.match(trSharedLinkNote(only.dates, only.ignored, 1, { fields: only.early, firstDay: "2005-01-03", lira: true }), /^Bu bağlantının ayarları geçerli değildi.* Türk lirası verisi 1 Ocak 2005/)
  // the first day itself is accepted
  assert.equal(readShareState("?from=2005-01-03&to=2025-01-02", TRY_PAGE).state.from, "2005-01-03")
})

test("D1-4: a BRL link before 2000-01-13 is not applied; the note gives the pair's first day", () => {
  const r = readShareState("?from=2000-01-12&to=2025-01-02", BRL_PAGE)
  assert.deepEqual(r.early, ["from"])
  assert.match(ptSharedLinkNote(r.dates, r.ignored, 2, { fields: r.early, firstDay: "2000-01-13", lira: false }), /Os dados deste par começam em 13 de janeiro de 2000\. A data anterior do link não foi usada\.$/)
  assert.equal(readShareState("?from=2000-01-13&to=2025-01-02", BRL_PAGE).state.from, "2000-01-13")
})

test("D1-4 wiring: the date fields stop at the pair's first day; the build carries it; the chart is untouched", () => {
  const tool = read("components", "pilot", "TwoDatesTool.tsx")
  assert.doesNotMatch(tool, /1999-01-04/) // no single fixed date left
  assert.match(tool, /const inRange = \(d: string\) => ISO\.test\(d\) && d >= earliest && d <= today/)
  assert.equal(tool.match(/min=\{earliest\}/g)?.length, 2)
  assert.match(tool, /\{earliestNote && ISO\.test\(date\) && date < earliest && <> \{earliestNote\}<\/>\}/)
  for (const file of [["app", "(en)", "[pair]", "PilotPairPageClient.tsx"], ["components", "pilot", "LocaleFxPage.tsx"]]) {
    const page = read(...file)
    assert.match(page, /earliest: data\.firstDay \}/, file.at(-1))
    assert.match(page, /earliest=\{data\.firstDay\}/, file.at(-1))
    assert.match(page, /const lira = base === "TRY" \|\| target === "TRY"/, file.at(-1))
    assert.match(page, /shared\.early\.length \? \{ fields: shared\.early, firstDay: data\.firstDay, lira \} : null/, file.at(-1))
  }
  const build = read("lib", "build-data.ts")
  assert.match(build, /getBuildTimeFirstDay\(base, target\)\]\)\.then\(\(\[rates, latest, firstDay\]\)/)
  assert.match(build, /if \(!day\) throw new Error/)
  // chart periods (at most 10 years) never read the first day
  assert.doesNotMatch(read("lib", "pair-view.ts").replace(/\/\/[^\n]*/g, ""), /firstDay(?!: string)/)
})
