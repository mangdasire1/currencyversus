// French display formatting (task C7-3): the French spec of the shared locale
// formatter (locale-format.ts). Pure — tested in ui-fr.test.ts. Every figure
// on a French page passes through this module; nothing on an English page does.
//
// One French for every reader (France, Belgium, Switzerland, Canada, Africa):
// - Decimal comma; thousands grouped with a no-break space: "4,962.80" →
//   "4 962,80". French typesetting uses the narrow no-break space U+202F
//   there, but none of the site's fonts has it (fonts.test.ts) and the share
//   image font neither, so U+00A0 is used everywhere: the same width as the
//   space the fonts draw, never a line break inside a number.
// - Percent after a no-break space: "+60,07 %", "-5,10 %", "~0 %".
// - The euro by its sign after the number, "1 234,56 €"; other currencies by
//   ISO code, "1,1634 USD", "0,9312 CHF" ("$" alone is not the US dollar
//   for every French reader).
// - Dates: running text "5 décembre 2026", "1er décembre 2026"; tables and
//   compact places "05/12/2026"; chart ranges "décembre 2016".

import { makeLocaleFormat } from "./locale-format.ts"

// U+00A0: between the groups of a number, before %, between a figure and its currency
export const NBSP = " "

const MONTHS_FR = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"]

export const FR_FORMAT = makeLocaleFormat({
  name: "fr",
  group: NBSP,
  decimal: ",",
  months: MONTHS_FR,
  percent: (sign, n) => `${sign}${n}${NBSP}%`,
  dateLong: (d, month, y) => `${d === 1 ? "1er" : d} ${month} ${y}`,
  dateShort: (dd, mm, yyyy) => `${dd}/${mm}/${yyyy}`,
  monthYear: (month, y) => `${month} ${y}`,
  symbols: { EUR: "€" },
  space: NBSP,
})

// "4,962.80" → "4 962,80" (no-break space)
export const frNumber = FR_FORMAT.number
// "€" or the ISO code
export const frCurrency = FR_FORMAT.currency
// "1234.56" + EUR → "1 234,56 €"; + USD → "1 234,56 USD"
export const frMoney = FR_FORMAT.money
// "+60.07%" → "+60,07 %"
export const frPercent = FR_FORMAT.percent
// "2026-12-05" → "5 décembre 2026"; "2026-12-01" → "1er décembre 2026"
export const frDateLong = FR_FORMAT.dateLong
// "2026-12-05" → "05/12/2026"
export const frDateShort = FR_FORMAT.dateShort
// "2026-12-05T13:59:11Z" → "05/12/2026 13:59 UTC"
export const frUtcTime = FR_FORMAT.utcTime
// "2016-11" → "novembre 2016"
export const frMonthYear = FR_FORMAT.monthYear
