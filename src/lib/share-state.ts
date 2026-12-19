// The share link of a pair page (package B4). Pure — tested in
// share-state.test.ts.
//
// What it carries, in the query string of the pair page's own address:
//   amount  the two-dates tool's amount          (default 100)
//   period  the chart period                     (default 10y)
//   from    the two-dates tool's first date      (default: ten years ago)
//   to      its second date                      (default: today)
// Amount and period are left out at their defaults, so an unchanged page
// keeps its plain address. The dates travel together (task D1-3): once
// either date was changed, the link carries both — a default first date
// moves with every build, so a link without it would not be the view its
// sender saw. "Today" is then written as the publication day of the rate
// the sender saw. A link that carries one date only (older links) promises
// nothing for the other end: it is the page's default and moves with today.
//
// - The static HTML never depends on it: the page renders its defaults and
//   applies the address after hydration. The canonical stays the plain page
//   address; the sitemap lists only plain addresses.
// - The query string, not the fragment: Cloudflare Web Analytics (the only
//   analytics on the site) states "Cloudflare Web Analytics do not log query
//   strings to avoid collecting potentially sensitive data" (FAQ, read
//   2026-11-21); its docs say nothing about fragments. The page itself sends
//   the amount nowhere.
// - Anything invalid is ignored, never guessed: a bad amount, an unknown
//   period, a date outside the pair's first publication day … today. A real
//   date before that first day (2005-01-03 for TRY pairs, task D1-4) is
//   reported apart, so the page can say why it was not used.

import { parseAmount } from "./amount.ts"

export const SHARE_DEFAULT_AMOUNT = "100"
const ISO = /^\d{4}-\d{2}-\d{2}$/

export interface ShareState {
  amount: string
  period: string
  from: string
  to: string | null // null = today
}

export interface ShareDefaults {
  period: string
  from: string
  periods: readonly string[] // valid period keys
  today: string // YYYY-MM-DD
  earliest: string // the pair's first publication day (yearly.ts pairFirstDay)
}

// A link's dates from before the pair's data, and what to say about them.
export interface EarlyDates {
  fields: readonly string[] // "from", "to"
  firstDay: string
  lira: boolean // a TRY pair: its data begins with the new lira, 1 January 2005
}

// Which dates a link fixed (valid and present). Both, or the opened page
// says which end is its default.
export interface LinkDates {
  from: boolean
  to: boolean
}

// A real calendar day: JavaScript would silently turn 2026-02-30 into 2026-03-02.
const isCalendarDay = (d: string) => {
  const t = Date.parse(`${d}T00:00:00Z`)
  return !Number.isNaN(t) && new Date(t).toISOString().slice(0, 10) === d
}
const realDay = (d: string, today: string) => ISO.test(d) && isCalendarDay(d) && d <= today

// Reads what the address asks for. Returns only the valid fields; `found`
// says whether the address carried any share field at all, `ignored` which
// of them were not valid.
export function readShareState(search: string, d: ShareDefaults): { state: ShareState; found: boolean; ignored: string[]; dates: LinkDates; early: string[] } {
  const q = new URLSearchParams(search)
  const state: ShareState = { amount: SHARE_DEFAULT_AMOUNT, period: d.period, from: d.from, to: null }
  const ignored: string[] = []
  const dates: LinkDates = { from: false, to: false }
  const early: string[] = []
  const date = (field: "from" | "to", value: string) => {
    if (!realDay(value, d.today)) ignored.push(field)
    else if (value < d.earliest) early.push(field)
    else return true
    return false
  }
  let found = false
  const amount = q.get("amount")
  if (amount !== null) {
    found = true
    // A link's amount is always written the English way (task D1-2): "1,000"
    // is a thousand, "1.000" one. Kept in one canonical form ("1000"), which
    // each page then shows in its own format.
    const p = parseAmount(amount)
    if (p.ok) state.amount = String(p.value)
    else ignored.push("amount")
  }
  const period = q.get("period")
  if (period !== null) {
    found = true
    if (d.periods.includes(period)) state.period = period
    else ignored.push("period")
  }
  const from = q.get("from")
  if (from !== null) {
    found = true
    if (date("from", from)) {
      state.from = from
      dates.from = true
    }
  }
  const to = q.get("to")
  if (to !== null) {
    found = true
    // kept as the date it is, even when it is today: the link fixed it
    if (date("to", to)) {
      state.to = to
      dates.to = true
    }
  }
  return { state, found, ignored, dates, early }
}

// The query string for a state ("" when everything is at its default).
// `latest` is the publication day of the rate "today" stands for on the
// sender's page: written as the second date when only the first one changed.
export function shareQuery(s: ShareState, d: Pick<ShareDefaults, "period" | "from"> & { latest: string }): string {
  const q = new URLSearchParams()
  if (s.amount !== SHARE_DEFAULT_AMOUNT) q.set("amount", s.amount)
  if (s.period !== d.period) q.set("period", s.period)
  if (s.from !== d.from || s.to !== null) {
    q.set("from", s.from)
    q.set("to", s.to ?? d.latest)
  }
  const text = q.toString()
  return text ? `?${text}` : ""
}

// Why a TRY pair has no date before 2005-01-03 (task D1-4): the ECB's TRY
// rate starts with the new lira; the provider's older "TRY" is the old lira
// divided by 1,000,000 (yearly.ts CURRENCY_FIRST_DAY).
export const EN_LIRA_DATA = "Turkish lira data covers the period after the currency change of 1 January 2005."

// Whether a share query fixes both dates (what "Link copied" may promise).
export const shareFixesDates = (query: string) => {
  const q = new URLSearchParams(query)
  return q.has("from") && q.has("to")
}

// What a page opened from a shared link says about its numbers: "fixed" only
// when the link fixed both dates; otherwise which end is the page's default,
// and whether any part of the link was ignored. Only what was applied is
// claimed.
export function sharedLinkNote(dates: LinkDates, ignored: readonly string[], present: number, early: EarlyDates | null = null): string {
  const before = early && early.fields.length
    ? ` ${early.lira ? EN_LIRA_DATA : `This pair's data starts on ${early.firstDay}.`} The link's earlier date was not used.`
    : ""
  if (present > 0 && ignored.length + (early?.fields.length ?? 0) === present) return `This link's settings were not valid, so the page shows its defaults.${before}`
  const base =
    dates.from && dates.to
      ? "Opened from a shared link: both dates are fixed, so both values are the ECB reference rates of those days and do not change."
      : dates.from
        ? "Opened from a shared link. The link does not fix the second date: it is the page's default, today's ECB reference rate, so the second value can differ from what the sender saw."
        : dates.to
          ? "Opened from a shared link. The link does not fix the first date: it is the page's default, which moves with today, so the first value can differ from what the sender saw."
          : "Opened from a shared link without dates: both dates are the page's defaults, which move with today, so the values can differ from what the sender saw."
  return (ignored.length ? `${base} Parts of the link that were not valid were ignored (${ignored.join(", ")}).` : base) + before
}

// Number of share fields an address carries (valid or not).
export function shareFieldCount(search: string): number {
  const q = new URLSearchParams(search)
  return ["amount", "period", "from", "to"].filter((k) => q.has(k)).length
}
