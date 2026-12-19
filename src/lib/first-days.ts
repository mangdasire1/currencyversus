// Each currency's first ECB publication day, computed once per build (task
// D1b-3) and shared with every build worker. Pure apart from the fetch it is
// handed — tested in first-days.test.ts.
//
// Task D1-4 gave every pair page its first selectable day from the data
// (yearly.ts pairFirstDay). It read that day from the full ECB series since
// 1999, so every build worker rendering a pair page downloaded the whole
// series (three spans of ~0.4–0.5 MB): 30 downloads in a cold build, where
// the by-year pages alone needed it before. A pair's first day only needs
// each currency's first day: the later of its two currencies' (pairFloor's
// rule, applied per currency). scripts/currency-first-days.mjs computes them
// once, at the start of `next build` (next.config.ts), from the oldest spans
// only, stopping as soon as every currency has its day; the build workers
// read them from CV_CURRENCY_FIRST_DAYS. If they cannot be computed, or do
// not reach a worker, the build stops: a pair page is never published with
// an open or guessed date range.
//
// The value is stamped with the process that computed it
// (CV_FIRST_DAYS_OWNER: its pid; task D2-0). A worker accepts it only from
// its parent — every build worker is a direct child of `next build` — or
// from itself, so a value already set in the shell (an earlier build's, or a
// wrong one that looks valid) is never used: next.config.ts computes it
// again, and a worker that sees one is stopped.

import { ECB_FIRST_DAY, CURRENCY_FIRST_DAY, pairFirstDay, seriesSpans } from "./yearly.ts"
import type { DailyEuroRates, SpanRange } from "./yearly.ts"

export type FirstDays = Record<string, string>

// The environment variable the build workers read (next.config.ts sets it).
export const FIRST_DAYS_ENV = "CV_CURRENCY_FIRST_DAYS"
export const FIRST_DAYS_OWNER_ENV = "CV_FIRST_DAYS_OWNER"

// Was the value in this environment computed by this build: by this process
// (the build's main process, or `next dev`) or by its parent (a build worker)?
export function firstDaysFromThisBuild(owner: string | undefined, pid: number, ppid: number): boolean {
  return owner !== undefined && owner !== "" && (owner === String(pid) || owner === String(ppid))
}

const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/

// A currency's first day in the series: the first day it has a rate, never
// before its own first ECB day (CURRENCY_FIRST_DAY: TRY's new lira) or the
// euro's launch. EUR has a rate every publication day (the series' base).
export function currencyFirstDays(euro: DailyEuroRates, codes: readonly string[]): Partial<FirstDays> {
  const out: Partial<FirstDays> = {}
  for (const date of Object.keys(euro).sort()) {
    for (const code of codes) {
      if (out[code] || date < (CURRENCY_FIRST_DAY[code] ?? ECB_FIRST_DAY)) continue
      const rate = euro[date][code]
      if (code === "EUR" || (Number.isFinite(rate) && rate > 0)) out[code] = date
    }
  }
  return out
}

// A pair's first publication day: the later of its two currencies' first days.
export function pairFirstDayOf(days: FirstDays, base: string, target: string): string | null {
  const a = days[base]
  const b = days[target]
  if (!a || !b) return null
  return a > b ? a : b
}

// Every pair whose first day by the rule above is not the first day the
// series actually has both rates (yearly.ts pairFirstDay): a currency with a
// gap on that day, say. The build stops on any.
export function firstDayMismatches(euro: DailyEuroRates, days: FirstDays, codes: readonly string[]): string[] {
  const out: string[] = []
  for (const base of codes) {
    for (const target of codes) {
      if (base === target) continue
      const fromData = pairFirstDay(euro, base, target)
      const fromDays = pairFirstDayOf(days, base, target)
      if (fromData !== fromDays) out.push(`${base}/${target}: ${fromDays} by first days, ${fromData} in the series`)
    }
  }
  return out
}

// The spans from 1999 on, one after the other, until every currency has its
// first day: usually the first span only. Throws if a span fails, if a
// currency has no day in the whole series, or on any mismatch.
export async function loadCurrencyFirstDays(
  today: Date,
  fetchSpan: (range: SpanRange) => Promise<DailyEuroRates>,
  codes: readonly string[]
): Promise<{ days: FirstDays; spans: SpanRange[] }> {
  const merged: DailyEuroRates = {}
  const used: SpanRange[] = []
  let days: Partial<FirstDays> = {}
  for (const range of seriesSpans(today)) {
    const part = await fetchSpan(range)
    used.push(range)
    for (const [date, rates] of Object.entries(part)) merged[date] = { ...merged[date], ...rates }
    days = currencyFirstDays(merged, codes)
    if (codes.every((c) => days[c])) break
  }
  const missing = codes.filter((c) => !days[c])
  if (missing.length) throw new Error(`ECB first days: no rate at all for ${missing.join(", ")}`)
  const complete = days as FirstDays
  const mismatches = firstDayMismatches(merged, complete, codes)
  if (mismatches.length) throw new Error(`ECB first days: ${mismatches.length} pair(s) differ from the series — ${mismatches.slice(0, 5).join("; ")}`)
  return { days: complete, spans: used }
}

// What a build worker reads: this build's days for every currency, or the build stops.
export function readFirstDays(raw: string | undefined, codes: readonly string[], owner: string | undefined, pid: number, ppid: number): FirstDays {
  if (raw && !firstDaysFromThisBuild(owner, pid, ppid)) throw new Error(`${FIRST_DAYS_ENV} was not computed by this build (owner ${owner ?? "none"}, this process ${pid}, its parent ${ppid}): a value set outside the build is never used`)
  if (!raw) throw new Error(`${FIRST_DAYS_ENV} is not set: the ECB first days were not computed for this build (next.config.ts runs scripts/currency-first-days.mjs)`)
  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    throw new Error(`${FIRST_DAYS_ENV} is not JSON: ${raw.slice(0, 80)}`)
  }
  const days = parsed as Record<string, unknown>
  const bad = codes.filter((c) => typeof days?.[c] !== "string" || !ISO_DAY.test(days[c] as string) || (days[c] as string) < ECB_FIRST_DAY)
  if (bad.length) throw new Error(`${FIRST_DAYS_ENV}: no valid first day for ${bad.join(", ")}`)
  return Object.fromEntries(codes.map((c) => [c, days[c] as string]))
}
