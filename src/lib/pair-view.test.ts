// One pair page, one day (task D1-1, Astra review 18 Dec 2026): yesterday's
// build HTML combined with today's provider answers (a fake fetch), and every
// part of the page — chart, table, converter — on one day.
import { test, afterEach } from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { buildPairData, pageView, seriesView, mergeLatest, followsWithoutGap, tableComparisons } from "./pair-view.ts"
import type { BuildPairData, PageView } from "./pair-view.ts"
import { fetchPairSeries } from "./pair-series.ts"
import { fetchLatestRates } from "./api.ts"
import { resetBackoff } from "./backoff.ts"
import { seriesRange } from "./history.ts"
import { TIME_PERIODS } from "./currencies.ts"
import { isEcbPublicationDay } from "./freshness.ts"
import { formatPercentChange } from "./format.ts"
import { trPercent } from "./format-tr.ts"
import { esPercent } from "./format-es.ts"
import { ptPercent } from "./format-pt.ts"
import { frPercent } from "./format-fr.ts"
import type { HistoricalPoint } from "./types.ts"

const SRC = path.join(path.dirname(fileURLToPath(import.meta.url)), "..")
const read = (...p: string[]) => fs.readFileSync(path.join(SRC, ...p), "utf8")

// --- a fake provider: ECB euro rates on every publication day, 2015–2027 ---
const iso = (d: Date) => d.toISOString().slice(0, 10)
const EURO: Record<string, Record<string, number>> = {}
{
  const d = new Date("2015-01-01T00:00:00Z")
  let i = 0
  while (iso(d) <= "2027-01-31") {
    if (isEcbPublicationDay(iso(d))) {
      i++
      EURO[iso(d)] = {
        USD: +(1.1 + 0.08 * Math.sin(i / 40)).toFixed(4),
        TRY: +(3 + i * 0.017 + 0.6 * Math.sin(i / 9)).toFixed(4),
      }
    }
    d.setUTCDate(d.getUTCDate() + 1)
  }
}

// What the provider has published: its latest endpoint and its series endpoint
// can be a day apart (a late series), or fail (HTTP 522).
interface Provider { latestDay: string; seriesDay: string; seriesDown?: boolean; latestDown?: boolean }
const realFetch = globalThis.fetch
function serve(p: Provider) {
  globalThis.fetch = (async (input: string | URL | Request) => {
    const url = new URL(String(input))
    const json = (body: unknown) => new Response(JSON.stringify(body), { status: 200, headers: { "content-type": "application/json" } })
    const down = () => new Response("", { status: 522 })
    const last = (day: string) => Object.keys(EURO).filter((d) => d <= day).at(-1)!
    if (url.pathname.endsWith("/latest")) {
      if (p.latestDown) return down()
      const d = last(p.latestDay)
      return json({ base: "EUR", date: d, rates: EURO[d] })
    }
    const range = /\/(\d{4}-\d{2}-\d{2})\.\.(\d{4}-\d{2}-\d{2})$/.exec(url.pathname)
    if (range) {
      if (p.seriesDown) return down()
      const rates = Object.fromEntries(Object.entries(EURO).filter(([d]) => d >= range[1] && d <= range[2] && d <= p.seriesDay))
      return json({ base: "EUR", start_date: range[1], end_date: range[2], rates })
    }
    throw new Error(`unexpected request ${url}`)
  }) as typeof fetch
}
afterEach(() => {
  globalThis.fetch = realFetch
  resetBackoff()
})

async function latest(base: string, target: string): Promise<HistoricalPoint | null> {
  try {
    const r = await fetchLatestRates(base, [target])
    return { date: r.date, rate: r.rates[target] }
  } catch {
    return null
  }
}
async function series(base: string, target: string, clock: string): Promise<HistoricalPoint[] | null> {
  const { start, end } = seriesRange(new Date(clock), TIME_PERIODS)
  try {
    return await fetchPairSeries(base, target, start, end)
  } catch {
    return null
  } finally {
    resetBackoff()
  }
}

// The build: the same requests at build time (build-data.ts getBuildTimePairData).
async function buildAt(clock: string, provider: Provider, base = "USD", target = "TRY"): Promise<BuildPairData> {
  serve(provider)
  return buildPairData(await series(base, target, clock), await latest(base, target))
}

// The browser, some time later, opening yesterday's HTML.
async function openAt(clock: string, build: BuildPairData, provider: Provider, base = "USD", target = "TRY"): Promise<PageView> {
  serve(provider)
  const l = await latest(base, target)
  const s = await series(base, target, clock)
  return pageView({ build, client: s ? { series: s, stale: false, ageMs: null } : null, latest: l, settled: true, failed: s === null })
}

const PERCENT: Record<string, (en: string) => string> = { en: (x) => x, tr: trPercent, es: esPercent, pt: ptPercent, fr: frPercent }

// Chart and table: same first day, same last day, same rounded change, in
// every language, for every period.
function assertOneDay(v: PageView, label: string) {
  assert.ok(v.chart && v.rows && v.now, label)
  const table = tableComparisons(v.rows, v.now)
  assert.equal(v.chart.length, 7)
  for (const c of v.chart) {
    const r = table.find((x) => x.period.key === c.key)!
    const where = `${label} ${c.key}`
    assert.equal(c.requestedStart, r.requestedDate, where)
    assert.equal(c.start?.date ?? null, r.historicalDate, where)
    assert.equal(c.end?.date, v.now.date, where)
    assert.equal(c.end?.date, v.asOf, where)
    for (const [lang, pct] of Object.entries(PERCENT)) {
      assert.equal(pct(formatPercentChange(c.changePct!)), pct(formatPercentChange(r.percentChange!)), `${where} ${lang}`)
    }
  }
}

test("D1-1 reproduced: the build's chart (17 Dec) against a table counted from the browser's clock (18 Dec) — no longer possible", async () => {
  const build = await buildAt("2026-12-17T20:43:00Z", { latestDay: "2026-12-17", seriesDay: "2026-12-17" })
  assert.equal(build.asOf, "2026-12-17")
  assertOneDay({ ...build, current: build.rate, stale: false, staleAgeMs: null }, "build")
  const v = await openAt("2026-12-18T19:30:00Z", build, { latestDay: "2026-12-18", seriesDay: "2026-12-18" })
  assert.equal(v.asOf, "2026-12-18")
  assert.equal(v.lag, null)
  assert.deepEqual(v.current, v.now) // converter, result line and "today" on the same day
  assertOneDay(v, "next day")
  // the window's start moved too, not only its end
  const m1 = v.chart!.find((p) => p.key === "1m")!
  assert.equal(m1.requestedStart, "2026-11-18")
  assert.notEqual(m1.start!.date, build.chart!.find((p) => p.key === "1m")!.start!.date)
})

test("D1-1 weekend: a browser on Saturday and Sunday shows exactly the build's Friday view", async () => {
  const build = await buildAt("2026-12-18T20:43:00Z", { latestDay: "2026-12-18", seriesDay: "2026-12-18" })
  for (const clock of ["2026-12-19T10:00:00Z", "2026-12-20T23:00:00Z"]) {
    const v = await openAt(clock, build, { latestDay: "2026-12-20", seriesDay: "2026-12-20" })
    assert.equal(v.asOf, "2026-12-18", clock)
    assert.deepEqual(v.chart, build.chart, clock) // not counted from the reader's clock
    assertOneDay(v, clock)
  }
})

test("D1-1 holiday: 24 Dec → 28 Dec follows without a gap (25, 26 Dec), so a late series still gets the new day", async () => {
  assert.equal(followsWithoutGap("2026-12-24", "2026-12-28"), true)
  assert.equal(followsWithoutGap("2026-12-16", "2026-12-18"), false) // 17 Dec missing
  const build = await buildAt("2026-12-24T20:43:00Z", { latestDay: "2026-12-24", seriesDay: "2026-12-24" })
  // Monday morning, before the publication: the same view
  const morning = await openAt("2026-12-28T08:00:00Z", build, { latestDay: "2026-12-24", seriesDay: "2026-12-24" })
  assert.equal(morning.asOf, "2026-12-24")
  // afternoon: the latest endpoint has 28 Dec, the series still ends on 24 Dec
  const v = await openAt("2026-12-28T16:00:00Z", build, { latestDay: "2026-12-28", seriesDay: "2026-12-24" })
  assert.equal(v.asOf, "2026-12-28")
  assert.equal(v.lag, null)
  assertOneDay(v, "holiday")
})

test("D1-1 late series: a newer rate that cannot be added is named under the chart; chart and table stay together", async () => {
  const build = await buildAt("2026-12-16T20:43:00Z", { latestDay: "2026-12-16", seriesDay: "2026-12-16" })
  const v = await openAt("2026-12-18T19:30:00Z", build, { latestDay: "2026-12-18", seriesDay: "2026-12-16" })
  assert.deepEqual(v.lag, { chartEnd: "2026-12-16", rateDate: "2026-12-18" })
  assert.equal(v.current?.date, "2026-12-18") // the converter shows the newer rate, the note says so
  assertOneDay(v, "late") // and the table did not take it either
  // while the browser's series request is still on its way, nothing moves yet
  const held = pageView({ build, client: null, latest: v.current, settled: false, failed: false })
  assert.equal(held.lag, null)
  assert.equal(held.current?.date, "2026-12-16")
  assertOneDay(held, "pending")
})

test("D1-1 provider outage: the build's view stays whole; a newer rate is shown only with the note", async () => {
  const build = await buildAt("2026-12-17T20:43:00Z", { latestDay: "2026-12-17", seriesDay: "2026-12-17" })
  const v = await openAt("2026-12-18T19:30:00Z", build, { latestDay: "2026-12-18", seriesDay: "2026-12-18", seriesDown: true })
  assert.deepEqual(v.lag, { chartEnd: "2026-12-17", rateDate: "2026-12-18" })
  assert.equal(v.stale, true)
  assertOneDay(v, "series down")
  const both = await openAt("2026-12-18T19:30:00Z", build, { latestDay: "2026-12-18", seriesDay: "2026-12-18", seriesDown: true, latestDown: true })
  assert.equal(both.lag, null)
  assert.deepEqual(both.current, build.now)
  assertOneDay(both, "all down")
  // a saved series older than the build is never shown
  const old = await openAt("2026-12-01T19:30:00Z", build, { latestDay: "2026-12-01", seriesDay: "2026-12-01" })
  assert.equal(old.asOf, "2026-12-17")
})

test("D1-1 build: a latest rate newer than the build's series is added (no gap) or named (gap)", () => {
  const s: HistoricalPoint[] = Object.entries(EURO).filter(([d]) => d >= "2016-01-01" && d <= "2026-12-16").map(([date, r]) => ({ date, rate: r.TRY / r.USD }))
  const next = { date: "2026-12-17", rate: EURO["2026-12-17"].TRY / EURO["2026-12-17"].USD }
  assert.equal(buildPairData(s, next).asOf, "2026-12-17")
  const gap = buildPairData(s, { date: "2026-12-18", rate: 50 })
  assert.deepEqual(gap.lag, { chartEnd: "2026-12-16", rateDate: "2026-12-18" })
  assert.equal(gap.rate?.date, "2026-12-18")
  assert.deepEqual(mergeLatest(s, null).series.at(-1), s.at(-1))
  assert.equal(seriesView([], null).asOf, null)
})

test("D1-1 every language and template: one hook, the view's chart, rows and today on every pair page", () => {
  const locale = read("components", "pilot", "LocaleFxPage.tsx")
  const en = read("app", "(en)", "[pair]", "PilotPairPageClient.tsx")
  for (const [name, page] of [["locale", locale], ["en", en]] as const) {
    assert.match(page, /const view = usePairView\(base, target, data, latest\)/, name)
    assert.match(page, /<PairChart [^>]*periods=\{chart\}[^>]*lag=\{view\.lag\}/, name)
    assert.match(page, /const chart = view\.chart/, name)
    assert.match(page, /rows=\{view\.rows\}\s*now=\{view\.now\}/, name)
    assert.doesNotMatch(page, /initialHistory|initialRows/, name)
  }
  // the table derives nothing of its own: no fetch, no clock
  const table = read("components", "pilot", "PilotHistoryTable.tsx")
  assert.doesNotMatch(table, /useHistoricalRates|new Date\(/)
  // every currency page in every language hands in the one build view
  const pages = [
    ["(tr)", "tr", "dolar-tl"], ["(tr)", "tr", "euro-tl"], ["(es)", "es", "euro-dolar"], ["(es)", "es", "dolar-peso-mexicano"],
    ["(pt)", "pt", "dolar-real"], ["(pt)", "pt", "euro-real"], ["(fr)", "fr", "euro-dollar"], ["(fr)", "fr", "euro-franc-suisse"],
  ]
  for (const p of pages) {
    const src = read("app", ...p, "page.tsx")
    assert.match(src, /const data = await getBuildTimePairData\(/, p.join("/"))
    assert.match(src, /data=\{data\}/, p.join("/"))
  }
  assert.match(read("app", "(en)", "[pair]", "page.tsx"), /const data = await getBuildTimePairData\(base, target\)/)
  // the note under the chart, in every language
  for (const lang of ["tr", "es", "pt", "fr"]) assert.match(read("lib", `ui-${lang}.ts`), /lag: \(end, rate\) => `/, lang)
  assert.match(read("components", "pilot", "PairChart.tsx"), /Chart to \$\{lag\.chartEnd\} · Current rate \$\{lag\.rateDate\}/)
})
