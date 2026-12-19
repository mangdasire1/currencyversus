// Spanish display formatting (task C7-1): the Spanish spec of the shared
// locale formatter (locale-format.ts). Pure — tested in format-es.test.ts.
// Every figure on a Spanish page passes through this module; nothing on an
// English page does.
//
// One Spanish for every Spanish-speaking reader (no per-country copies):
// - Decimal comma, "." between thousands: "4,962.80" → "4.962,80". Not for
//   the peso: since task D1-2 its page writes and reads Mexico's 1,234.56
//   (ES_MX_FORMAT below); since task D2-5 every USD/MXN figure does
//   (esPairFormat).
// - Dates: running text "5 de diciembre de 2026"; tables and compact places
//   "05/12/2026"; chart ranges "diciembre de 2016".
// - Currencies by ISO code after the number: "18,23 MXN", "1.234,56 USD",
//   "1,16 EUR". "$" means pesos in Mexico and dollars elsewhere, so no symbol
//   is used.
// - Percent after the number, with a no-break space (RAE): "+60,07 %";
//   the sign of a change stays in front: "-5,10 %", "~0 %".

import { makeLocaleFormat } from "./locale-format.ts"

const MONTHS_ES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"]

export const ES_FORMAT = makeLocaleFormat({
  name: "es",
  group: ".",
  decimal: ",",
  months: MONTHS_ES,
  percent: (sign, n) => `${sign}${n}\u00a0%`,
  dateLong: (d, month, y) => `${d} de ${month} de ${y}`,
  dateShort: (dd, mm, yyyy) => `${dd}/${mm}/${yyyy}`,
  monthYear: (month, y) => `${month} de ${y}`,
  symbols: {},
  space: " ",
})

// The Mexico page (/es/dolar-peso-mexicano/, task D1-2): the same Spanish,
// with Mexico's number format — decimal point, comma between thousands:
// "4,962.80" stays "4,962.80", "18.235" stays "18.235". The number format
// belongs to the page, not to the language (Astra review, 18 Dec 2026: on
// this page "1,000" was read as one dollar). Dates and words are unchanged.
export const ES_MX_FORMAT = makeLocaleFormat({
  name: "es-MX",
  group: ",",
  decimal: ".",
  months: MONTHS_ES,
  percent: (sign, n) => `${sign}${n}\u00a0%`,
  dateLong: (d, month, y) => `${d} de ${month} de ${y}`,
  dateShort: (dd, mm, yyyy) => `${dd}/${mm}/${yyyy}`,
  monthYear: (month, y) => `${month} de ${y}`,
  symbols: {},
  space: " ",
})
export const esMxNumber = ES_MX_FORMAT.number

// The format of a figure on a Spanish page belongs to its pair, not to the
// page (task D2-5): a pair with the Mexican peso in Mexico's 1,234.56 wherever
// it appears (its page, the /es/ home card, its share image), every other pair
// in Spain's 1.234,56. One page can show both: /es/ lists "1 EUR = 1,0704 USD"
// and "1 USD = 19.989 MXN".
export function esPairFormat(base: string, target: string): typeof ES_FORMAT {
  return base === "MXN" || target === "MXN" ? ES_MX_FORMAT : ES_FORMAT
}

// "4,962.80" → "4.962,80"
export const esNumber = ES_FORMAT.number
// "4,962.80" + MXN → "4.962,80 MXN"
export const esMoney = ES_FORMAT.money
// "+60.07%" → "+60,07 %" (no-break space)
export const esPercent = ES_FORMAT.percent
// "2026-12-05" → "5 de diciembre de 2026"
export const esDateLong = ES_FORMAT.dateLong
// "2026-12-05" → "05/12/2026"
export const esDateShort = ES_FORMAT.dateShort
// "2026-12-05T13:59:11Z" → "05/12/2026 13:59 UTC"
export const esUtcTime = ES_FORMAT.utcTime
// "2016-11" → "noviembre de 2016"
export const esMonthYear = ES_FORMAT.monthYear
