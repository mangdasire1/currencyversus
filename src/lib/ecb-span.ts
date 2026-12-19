// One span of the full ECB series, checked and asked again until it is whole
// (tasks D1b-3, D2-0). Pure apart from the fetches it is handed — tested in
// ecb-span.test.ts.
//
// A span is used only when its body parses completely as the ECB's euro
// series and covers the days it was asked for. In a build (D1b) one span came
// back cut short at byte 392,537 in 83 ms — most likely from Next's data
// cache, not the network. So a span that fails the check is asked again
// without that cache (`again`: a plain request outside Next's patched
// fetch). `cache: "no-store"` is not usable for that: with output: "export"
// it makes the page dynamic and the build fails. After the last attempt the
// build stops with the span and the reason.

import type { DailyEuroRates, SpanRange } from "./yearly.ts"

// The provider may answer from the business day before a span's start, and
// its newest day may be some days before the span's end (weekends, the
// TARGET holidays at the turn of the year, today's rate not yet published).
const START_SLACK_DAYS = 7
const END_SLACK_DAYS = 10

function shift(day: string, days: number): string {
  const d = new Date(`${day}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + days)
  return d.toISOString().slice(0, 10)
}

// One span's answer, checked: the ECB's euro series with at least one day.
// Throws on anything else, including a body cut short (invalid JSON).
export function parseEuroSpan(text: string, range: SpanRange): DailyEuroRates {
  const json = JSON.parse(text) as { base?: unknown; rates?: unknown }
  if (json.base !== "EUR" || !json.rates || typeof json.rates !== "object") throw new Error(`ECB series ${range.start}..${range.end}: expected euro reference rates`)
  if (Object.keys(json.rates as object).length === 0) throw new Error(`ECB series ${range.start}..${range.end}: no days`)
  return json.rates as DailyEuroRates
}

// null, or why the days do not cover the span: an answer for another range,
// or one that stops early (a stale or partial answer that still parses).
export function spanCoverageProblem(rates: DailyEuroRates, range: SpanRange): string | null {
  const days = Object.keys(rates).sort()
  const first = days[0]
  const last = days[days.length - 1]
  if (first < shift(range.start, -START_SLACK_DAYS) || first > shift(range.start, START_SLACK_DAYS)) return `first day ${first}, expected near ${range.start}`
  if (last < shift(range.end, -END_SLACK_DAYS) || last > range.end) return `last day ${last}, expected near ${range.end}`
  return null
}

export interface CheckedSpan {
  rates: DailyEuroRates
  text: string
  bytes: number
  attempt: number // 1: the first request; later ones went around Next's cache
}

// The span, checked; asked again (`again`) after a failed request, an error
// status, a body that does not parse, or days that do not cover the range.
// `first` may be Next's cached fetch; `again` must not be.
export async function fetchSpanChecked(
  url: string,
  range: SpanRange,
  { first, again, attempts = 3, delayMs = 2000, sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms)), onRetry }: {
    first: (url: string) => Promise<Response>
    again: (url: string) => Promise<Response>
    attempts?: number
    delayMs?: number
    sleep?: (ms: number) => Promise<void>
    onRetry?: (attempt: number, reason: string) => void
  }
): Promise<CheckedSpan> {
  let last = ""
  for (let attempt = 1; attempt <= attempts; attempt++) {
    try {
      const res = await (attempt === 1 ? first : again)(url)
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const text = await res.text()
      const rates = parseEuroSpan(text, range)
      const gap = spanCoverageProblem(rates, range)
      if (gap) throw new Error(gap)
      return { rates, text, bytes: text.length, attempt }
    } catch (err) {
      last = err instanceof Error ? err.message : String(err)
      if (attempt < attempts) {
        onRetry?.(attempt + 1, last)
        await sleep(delayMs)
      }
    }
  }
  throw new Error(`ECB series ${range.start}..${range.end}: ${attempts} attempts failed, last: ${last}`)
}
