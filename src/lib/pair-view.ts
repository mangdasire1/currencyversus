// One pair page, one day (task D1-1). Pure — tested in pair-view.test.ts.
//
// A pair page shows the same ECB series in several places: the converter and
// its result line, the chart with its change, low and high, the history
// table, and the "today" side of the two-dates tool. They used to come from
// different moments: the chart from the build, the table and the converter
// from the browser's newer answer, each counting its periods back from its
// own clock. Under the same "1 month" the reader could see +1.77 % in the
// chart and +1.94 % in the table (Astra review, 18 December 2026).
//
// Now one day decides: the last publication day of the series the page
// shows (`asOf`). Every period is counted back from that day, so its start,
// its end, its change, low and high are the same wherever the period is
// shown, whatever the reader's clock says. A newer rate is added to the
// series only when no publication day is missing in between; then every
// period is derived again (its start moves too, not only its end). When it
// cannot be added, the page says so under the chart ("Chart to 17 December ·
// Current rate 18 December") and the table stays with the chart.

import type { HistoricalComparison, HistoricalPoint, TimePeriod } from "./types.ts"
import { deriveChartPeriods, derivePeriodHistory } from "./history.ts"
import type { ChartPeriod, PeriodHistory } from "./history.ts"
import { TIME_PERIODS } from "./currencies.ts"
import { isEcbPublicationDay } from "./freshness.ts"

// The day the periods are counted back from, as the derivations take it.
export function dayStart(day: string): Date {
  return new Date(`${day}T00:00:00Z`)
}

const iso = (d: Date) => d.toISOString().slice(0, 10)

// True when `next` comes after `last` with no ECB publication day in
// between (weekends and TARGET holidays do not count as missing).
export function followsWithoutGap(last: string, next: string): boolean {
  if (next <= last) return false
  const d = dayStart(last)
  d.setUTCDate(d.getUTCDate() + 1)
  while (iso(d) < next) {
    if (isEcbPublicationDay(iso(d))) return false
    d.setUTCDate(d.getUTCDate() + 1)
  }
  return true
}

// The chart ends before the current rate: said under the chart.
export interface Lag {
  chartEnd: string
  rateDate: string
}

function clean(series: readonly HistoricalPoint[]): HistoricalPoint[] {
  return series.filter((p) => Number.isFinite(p.rate) && p.rate > 0).sort((a, b) => a.date.localeCompare(b.date))
}

// The series with the newer rate added when it follows without a gap.
export function mergeLatest(series: readonly HistoricalPoint[], latest: HistoricalPoint | null): { series: HistoricalPoint[]; lag: Lag | null } {
  const sorted = clean(series)
  const end = sorted.at(-1)
  if (!latest || !end || latest.date <= end.date) return { series: sorted, lag: null }
  if (followsWithoutGap(end.date, latest.date)) return { series: [...sorted, latest], lag: null }
  return { series: sorted, lag: { chartEnd: end.date, rateDate: latest.date } }
}

// What the chart and the table show, all from one series and one day.
export interface SeriesView {
  asOf: string | null // last publication day in the series
  now: HistoricalPoint | null // its rate: the end of every period
  chart: ChartPeriod[] | null
  rows: PeriodHistory<TimePeriod>[] | null
  lag: Lag | null
}

export function seriesView(series: readonly HistoricalPoint[], latest: HistoricalPoint | null): SeriesView {
  const merged = mergeLatest(series, latest)
  const now = merged.series.at(-1) ?? null
  if (!now) return { asOf: null, now: null, chart: null, rows: null, lag: null }
  const day = dayStart(now.date)
  return {
    asOf: now.date,
    now,
    chart: deriveChartPeriods(merged.series, day),
    rows: derivePeriodHistory(merged.series, day, TIME_PERIODS),
    lag: merged.lag,
  }
}

// What a page embeds at build time: the series view, plus the build's
// latest rate (the converter's value in the static HTML).
export interface BuildPairData extends SeriesView {
  rate: HistoricalPoint | null
}

// What a pair page receives at build time: the series view and rate, and the
// pair's first publication day (yearly.ts pairFirstDay, task D1-4).
export interface PairPageData extends BuildPairData {
  firstDay: string
}

export function buildPairData(series: readonly HistoricalPoint[] | null, latest: HistoricalPoint | null): BuildPairData {
  const view = series && series.length > 0 ? seriesView(series, latest) : { asOf: null, now: null, chart: null, rows: null, lag: null }
  return { ...view, rate: latest ?? view.now }
}

// The browser's side: its own series (fresh or saved) and its newest rate.
export interface PageViewInput {
  build: BuildPairData
  client: { series: HistoricalPoint[]; stale: boolean; ageMs: number | null } | null
  latest: HistoricalPoint | null // the browser's newest rate for the pair
  settled: boolean // the browser's first series check has finished
  failed: boolean // the last series check failed and nothing saved could stand in
}

export interface PageView extends SeriesView {
  // The rate the converter, the result line and the "today" side of the
  // two-dates tool use: the end of every period, or — only with `lag` set —
  // the newer rate the chart could not take.
  current: HistoricalPoint | null
  stale: boolean // the series shown are saved ones: the check for newer failed
  staleAgeMs: number | null
}

// Decides which day the page shows. Never goes back in time: a saved series
// older than the build's is not used.
export function pageView({ build, client, latest, settled, failed }: PageViewInput): PageView {
  const fromClient = client && client.series.length > 0 ? seriesView(client.series, latest) : null
  const useClient = fromClient !== null && fromClient.asOf !== null && (build.asOf === null || fromClient.asOf >= build.asOf)
  if (useClient) {
    const current = fromClient.lag && latest ? latest : fromClient.now
    return { ...fromClient, current, stale: client!.stale, staleAgeMs: client!.stale ? client!.ageMs : null }
  }
  // The build's view. Until the browser's first series check has finished
  // (usually a second), a newer rate waits with it, so the page does not
  // flash a note it is about to remove.
  const newer = latest && build.asOf !== null && latest.date > build.asOf ? latest : null
  if (newer && settled) {
    return { ...build, lag: { chartEnd: build.asOf!, rateDate: newer.date }, current: newer, stale: failed || !!client?.stale, staleAgeMs: null }
  }
  const held = build.rate && build.now && build.rate.date > build.now.date ? build.rate : build.now
  return { ...build, current: held ?? (latest && build.asOf === null ? latest : null), stale: settled && (failed || !!client?.stale), staleAgeMs: null }
}

// The history table's rows: "Then" against the end of the same series.
export function tableComparisons(rows: readonly PeriodHistory<TimePeriod>[] | null, now: HistoricalPoint | null): HistoricalComparison[] {
  return (rows ?? []).map((r) => ({
    period: r.period,
    requestedDate: r.requestedDate,
    historicalDate: r.historicalDate,
    historicalRate: r.historicalRate,
    currentRate: now?.rate ?? null,
    percentChange: now && r.historicalRate !== null && r.historicalRate !== 0 ? ((now.rate - r.historicalRate) / r.historicalRate) * 100 : null,
    low: r.low,
    high: r.high,
    coverageStart: r.coverageStart,
    sparklineData: r.sparklineData,
  }))
}
