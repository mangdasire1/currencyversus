// The home page's chart and table, one day (task D1b-1). The home page used
// to run two hooks of its own: the chart counted its periods back from the
// reader's clock, the table kept rows of its own (saved for 12 h) and
// measured their change against the converter's newest rate. With the real
// ECB series (USD/EUR) that gave, on one page, "1 month" +2.40 % in the
// chart and +2.47 % in the table (18 Dec, after the publication), or +2.69 %
// against +2.47 % (19 Dec, rows saved the evening before) — and +2.69 % on
// the home page against +2.47 % on /usd-vs-eur/. Now the home page uses the
// pair pages' view (usePairView → pair-view.ts pageView).
import { test } from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { buildPairData, pageView, tableComparisons } from "./pair-view.ts"
import type { PageView } from "./pair-view.ts"
import { isEcbPublicationDay } from "./freshness.ts"
import { formatPercentChange } from "./format.ts"
import type { HistoricalPoint } from "./types.ts"

const SRC = path.join(path.dirname(fileURLToPath(import.meta.url)), "..")
const read = (...p: string[]) => fs.readFileSync(path.join(SRC, ...p), "utf8")

// USD/EUR on every ECB publication day, 2015 – 18 Dec 2026 (made-up rates)
const iso = (d: Date) => d.toISOString().slice(0, 10)
const SERIES: HistoricalPoint[] = []
{
  const d = new Date("2015-01-01T00:00:00Z")
  let i = 0
  while (iso(d) <= "2026-12-18") {
    if (isEcbPublicationDay(iso(d))) SERIES.push({ date: iso(d), rate: +(0.88 + 0.06 * Math.sin(++i / 23)).toFixed(5) })
    d.setUTCDate(d.getUTCDate() + 1)
  }
}
const upTo = (day: string) => SERIES.filter((p) => p.date <= day)
const at = (day: string) => SERIES.find((p) => p.date === day)!
const NO_BUILD = buildPairData(null, null) // the home page, any pair but the default one

// What the home page shows for the selected pair.
function home(build: ReturnType<typeof buildPairData>, client: HistoricalPoint[] | null, latest: HistoricalPoint | null, failed = false): PageView {
  return pageView({ build, client: client ? { series: client, stale: false, ageMs: null } : null, latest, settled: true, failed })
}

// Chart and table: the same first day, last day and change in every period.
function assertOneDay(v: PageView, label: string) {
  assert.ok(v.chart && v.rows && v.now, label)
  const table = tableComparisons(v.rows, v.now)
  for (const c of v.chart) {
    const r = table.find((x) => x.period.key === c.key)!
    assert.equal(c.start?.date ?? null, r.historicalDate, `${label} ${c.key} start`)
    assert.equal(c.end?.date, v.now.date, `${label} ${c.key} end`)
    assert.equal(formatPercentChange(c.changePct!), formatPercentChange(r.percentChange!), `${label} ${c.key} change`)
  }
}

test("D1b-1 (A): page opened before the publication, the converter later moves to the new day — chart and table move with it", () => {
  // the series ends on 17 Dec, the converter's rate is 18 Dec: the next
  // publication day, so it joins the series; chart and table end on it together
  const v = home(NO_BUILD, upTo("2026-12-17"), at("2026-12-18"))
  assert.equal(v.lag, null)
  assert.equal(v.asOf, "2026-12-18")
  assert.deepEqual(v.current, v.now) // the table's "Now" is the converter's rate
  assertOneDay(v, "A")
  // a day missing in between (series to 16 Dec): the chart says so, the table stays with the chart
  const gap = home(NO_BUILD, upTo("2026-12-16"), at("2026-12-18"))
  assert.deepEqual(gap.lag, { chartEnd: "2026-12-16", rateDate: "2026-12-18" })
  assert.equal(gap.current?.date, "2026-12-18") // the converter's rate, named under the chart
  assert.equal(gap.now?.date, "2026-12-16") // the table's "Now" is the chart's last day
  assertOneDay(gap, "A gap")
})

test("D1b-1 (B, C): the reader's clock plays no part — Friday's series gives the same periods on Saturday, on the home page and on /usd-vs-eur/", () => {
  const pairPage = home(buildPairData(upTo("2026-12-18"), at("2026-12-18")), null, null) // the pair page's build view
  const homeDefault = home(buildPairData(upTo("2026-12-18"), at("2026-12-18")), upTo("2026-12-18"), at("2026-12-18"))
  const homeOther = home(NO_BUILD, upTo("2026-12-18"), at("2026-12-18")) // e.g. switched back to USD/EUR from another pair
  for (const [label, v] of [["home default", homeDefault], ["home other", homeOther]] as const) {
    assert.deepEqual(v.chart, pairPage.chart, label)
    assert.deepEqual(v.rows, pairPage.rows, label)
    assertOneDay(v, label)
  }
  const m1 = homeOther.chart!.find((p) => p.key === "1m")!
  assert.equal(m1.requestedStart, "2026-11-18") // counted from 18 Dec, the last publication day; not from 19 Dec
})

test("D1b-1: nothing for the pair and its series request failed — the page says unavailable, not loading", () => {
  const v = home(NO_BUILD, null, null, true)
  assert.equal(v.chart, null)
  assert.equal(v.rows, null)
  const client = read("app", "(en)", "HomeClient.tsx")
  assert.match(client, /const unavailable = view\.chart === null && view\.settled && view\.failed/)
  assert.match(client, /\{unavailable \? "Chart unavailable right now" : "Loading chart…"\}/)
  assert.match(client, /unavailable=\{unavailable\}/)
  assert.match(read("components", "HomeHistoryTable.tsx"), /const loading = rows === null && !unavailable/)
})

test("D1b-1 wiring: the home page's chart and table come from usePairView only; no clock and no request of their own", () => {
  const client = read("app", "(en)", "HomeClient.tsx")
  const table = read("components", "HomeHistoryTable.tsx")
  assert.match(client, /const view = usePairView\(fxPair \? base : "", fxPair \? target : "", isDefaultPair \? initialView : NO_BUILD_VIEW, latest\)/)
  assert.match(client, /const latest = fxPair && forPair && conv\.rate !== null && conv\.fxDate \? \{ date: conv\.fxDate, rate: conv\.rate \} : null/)
  assert.match(client, /<PairChart base=\{base\} target=\{target\} periods=\{view\.chart\} selected=\{chartPeriod\} onSelect=\{setChartPeriod\} lag=\{view\.lag\} keepDates \/>/)
  assert.match(client, /rows=\{view\.rows\}\s*now=\{view\.now\}\s*currentLabel=\{view\.now \? computeConversion\(\{ base, quote: target, fx: \{ base, quote: target, rate: view\.now\.rate, date: view\.now\.date \} \}\)\.rateLabel : null\}/)
  assert.doesNotMatch(client, /usePairChart|useHistoricalRates|initialHistory|initialChart|conv\.rateLabel/)
  // the table derives nothing: the view's rows against the view's last day
  assert.match(table, /const comparisons = tableComparisons\(rows, now\)/)
  assert.match(table, /\(ECB reference rate of <span className="whitespace-nowrap">\{now\.date\}<\/span>\)/)
  assert.doesNotMatch(table, /use[A-Z]\w*\(|new Date\(|fetch/)
  // the build embeds the one view (build-data.ts getBuildTimePairData)
  const page = read("app", "(en)", "page.tsx")
  assert.match(page, /getBuildTimePairData\(DEFAULT_BASE, DEFAULT_TARGET\)/)
  assert.match(page, /initialView=\{view\}/)
})
