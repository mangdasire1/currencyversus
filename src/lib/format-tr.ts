// Turkish display formatting (task C3-2): the Turkish spec of the shared
// locale formatter (locale-format.ts, task C7-0). Pure — tested in
// format-tr.test.ts. Every figure on a Turkish page passes through this
// module; nothing on an English page does (scripts/verify-locale.mjs checks
// the built pages, and src/lib/locale-bundles.test.ts the browser code).
//
// Numbers keep the English formatters' rounding; only the separators change:
//   "4,962.80" → "4.962,80"    "49.6280" → "49,6280"    "<0.0001" → "<0,0001"
//
// Dates — one rule for each kind of place:
//   running text (sentences, notes, captions)  → trDateLong:  "21 Kasım 2026"
//   tables, chart axes, compact labels, badges → trDateShort: "21.11.2026"
//
// Currency after the number, as written in Turkish: "4.962,80 TL",
// "3.842,27 $", "1.234,56 €"; other currencies by ISO code ("12,34 GBP").
// TRY is shown as "TL" (the method page explains the ISO code TRY).
//
// Percent sign before the number, as in Turkish ("%5"); the sign of a change
// stays in front: "+60.07%" → "+%60,07", "-5.10%" → "-%5,10", "~0%" → "~%0",
// grouped: "+1403.57%" → "+%1.403,57".

import { makeLocaleFormat } from "./locale-format.ts"

const MONTHS_TR = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"]

export const TR_FORMAT = makeLocaleFormat({
  name: "tr",
  group: ".",
  decimal: ",",
  months: MONTHS_TR,
  percent: (sign, n) => `${sign}%${n}`,
  dateLong: (d, month, y) => `${d} ${month} ${y}`,
  dateShort: (dd, mm, yyyy) => `${dd}.${mm}.${yyyy}`,
  monthYear: (month, y) => `${month} ${y}`,
  symbols: { TRY: "TL", USD: "$", EUR: "€" },
  space: " ",
})

// "4,962.80" → "4.962,80"
export const trNumber = TR_FORMAT.number
// Currency label used after a Turkish figure: "TL", "$", "€" or the ISO code.
export const trCurrency = TR_FORMAT.currency
// "4,962.80" + TRY → "4.962,80 TL"
export const trMoney = TR_FORMAT.money
// "+60.07%" → "+%60,07"
export const trPercent = TR_FORMAT.percent
// Running text: "2026-11-21" → "21 Kasım 2026"
export const trDateLong = TR_FORMAT.dateLong
// Tables and compact places: "2026-11-21" → "21.11.2026"
export const trDateShort = TR_FORMAT.dateShort
// Provider time (compact): "2026-11-21T13:59:11Z" → "21.11.2026 13:59 UTC"
export const trUtcTime = TR_FORMAT.utcTime
// Month and year (chart ranges): "2016-11" or "2016-11-21" → "Kasım 2016"
export const trMonthYear = TR_FORMAT.monthYear
