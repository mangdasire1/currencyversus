// Text of the shared page components in a language other than English
// (task C7-0). Types only: no words live here.
//
// The components (PairChart, TwoDatesTool, PilotHistoryTable, Direction,
// MetalUnitConverter) are written in English and render exactly as before
// when no text is handed in. A page in another language hands in its own
// language's text (ui-tr.ts, ui-es.ts, …) from its own components, so a
// language's words reach only that language's pages: the English pages'
// JavaScript holds no other language (checked after every build by
// scripts/verify-i18n.mjs, and in src/lib/locale-bundles.test.ts).

import type { ChartPeriod } from "./history.ts"
import type { TwoDatesPoint } from "./pilot-format.ts"
import type { LinkDates, EarlyDates } from "./share-state.ts"
import type { WeightUnit } from "./metal-units.ts"

export type ChangeKind = "up" | "down" | "unchanged"

// Sign + arrow of a change (Direction.tsx): the percentage in the page's
// format, and the word read by screen readers.
export interface DirectionText {
  percent: (en: string) => string // "+60.07%" → "+%60,07"
  kind: Readonly<Record<ChangeKind, string>>
}

// Figures in the page's format, from the English formatters' text.
export interface FigureText {
  number: (en: string) => string // "4,962.80" → "4.962,80"
  day: (iso: string) => string // tables, compact places: "21.11.2026"
}

export interface ChartText extends FigureText {
  heading: (base: string, target: string) => string
  periodsLabel: string // the tab list's name
  // classes (written out for Tailwind): the seven tabs in one row from 640 px,
  // once the chart is wide enough for this language's labels; else four and
  // three (task D2-4: the chart is narrower in the pair page's right column)
  tabsOneRow: string
  period: (key: string) => string // tab text: "1 ay"
  ariaLabel: (base: string, target: string, p: Pick<ChartPeriod, "points" | "changePct" | "start" | "end">) => string
  change: string
  low: string
  high: string
  coverage: (day: string) => string // data starts later than the period
  observation: (p: Pick<ChartPeriod, "sampling" | "observations">) => string
  usedDay: (requested: string, used: string | null) => string | null
  direction: DirectionText
  // the chart ends before the current rate (task D1-1): days already formatted
  lag: (chartEnd: string, rateDate: string) => string
}

// A typed amount as the page read it (amount-input.ts, task D1-2). canonical:
// English form without groups ("1000.5"). alternative: the other reading of
// "1,000" / "1.000", which the page offers instead of choosing in silence.
export type ParsedAmount =
  | { ok: true; value: number; canonical: string; alternative?: { value: number; canonical: string } | null }
  | { ok: false; error: string | null }

// What the page read, under the amount field, in the page's number format.
export interface AmountReadText {
  read: (canonical: string, code: string) => string // "= 1.000 USD"
  which: string // "Which amount did you mean?"
  option: (canonical: string, code: string) => string // a choice's text: "1.000 USD"
}

export interface TwoDatesText {
  heading: string
  amountLabel: (base: string) => string
  parseAmount: (raw: string) => ParsedAmount // the page's number format (amount-input.ts)
  amountRead: AmountReadText
  loadError: string
  money: (en: string, code: string) => string
  day: (iso: string) => string
  firstDate: string
  secondDate: string
  range: (from: string, to: string) => string // ISO dates in, sentence out
  todayHint: string
  backToToday: string
  onDay: (day: string) => string // a card's label for a chosen date
  today: (ecbDay: string | null) => string // the second card's label for today
  usedDay: (requested: string, used: string | null) => string | null
  sentence: (amount: number, base: string, target: string, first: TwoDatesPoint, second: TwoDatesPoint) => string
  copy: string
  copied: string
  copyFailed: string
  share: string
  linkCopiedToday: string
  linkCopiedFixed: string
  // under a date a shared link did not fix (task D1-3)
  defaultDate: string
  // share card checkbox, off by default (task D1-5)
  includeAmount: string
  // under the first date when a TRY pair's date is before 2005 (task D1-4)
  liraData: string
  shareFailed: string
  notAReturn: string
}

export interface HistoryTableText {
  heading: string
  columns: readonly [period: string, then: string, usedDay: string, change: string]
  now: (label: string | null, date: string | null) => string
  period: (key: string) => string
  rate: (en: string) => string // from formatFxRate's text
  day: (iso: string) => string
  requested: (iso: string) => string // under the used day, when another was asked for
  coverage: (iso: string) => string
  direction: string
  footnote: string
  saved: string // the rows are saved ones: a check for newer ones failed
  change: DirectionText
}

export interface MetalConverterText {
  parseAmount: (raw: string) => ParsedAmount
  // under the field typed in (task D1b-2): the value side as money, the
  // weight side with its unit ("= 1.000 gram"); the same question for "1,000"
  amountRead: AmountReadText
  weightAmount: (canonical: string, unit: WeightUnit) => string // "1.000 gram", no "="
  number: (en: string) => string
  currency: (code: string) => string
  heading: (metal: string, quoteLabel: string) => string
  unitLegend: string
  unitLabel: (unit: WeightUnit) => string // control text
  weightLabel: (unit: WeightUnit) => string
  valueLabel: (quoteLabel: string) => string
  // "1 gram altın = 5.754,2 TL": the typed or computed weight and value, as shown
  sentence: (weight: string, weightValue: number, unit: WeightUnit, metal: string, value: string, code: string) => string
  troyNote: string
  avoirdupoisNote: string
  spotNote: string | null // the page says it elsewhere when null
}

// A one-pair currency page in another language (components/pilot/LocaleFxPage.tsx):
// converter, what the rate is, chart, two dates and history table.
export interface FxPageText {
  converter: string // the converter section's name
  amountLabel: (code: string) => string
  parseAmount: (raw: string) => ParsedAmount
  amountRead: AmountReadText
  amountInput: (canonical: string) => string // "1000.5" → "1000,5"
  swap: (to: string, from: string) => string // the swap button's name
  name: (code: string) => string // after the amount: "1 dolar =", "1 USD ="
  money: (en: string, code: string) => string
  rateLabel: (base: string, target: string, rate: number) => string
  aboutHeading: string
  rateDate: (day: string) => string // "Kur tarihi: 21.11.2026"
  // the one-line source under the result (task D2-4): "ECB günlük referans kuru · 18 Aralık 2026"
  sourceLine: (iso: string | null) => string
  compareLink: string // the link down to the two-dates tool: "İki tarihi karşılaştır"
  day: (iso: string | null) => string | null
  sharedLinkNote: (dates: LinkDates, ignored: readonly string[], present: number, early?: EarlyDates | null) => string
  saved: string
  chart: ChartText
  twoDates: TwoDatesText
  history: (base: string, target: string) => HistoryTableText
}
