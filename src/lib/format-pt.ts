// Portuguese display formatting (task C7-2): the Portuguese spec of the shared
// locale formatter (locale-format.ts). Pure — tested in ui-pt.test.ts.
// Every figure on a Portuguese page passes through this module; nothing on an
// English page does.
//
// Brazilian Portuguese (the largest readership), one version for every
// reader; hreflang "pt" covers Portugal too:
// - Decimal comma, "." between thousands: "4,962.80" → "4.962,80".
// - Dates: running text "5 de dezembro de 2026"; tables and compact places
//   "05/12/2026"; chart ranges "dezembro de 2016".
// - Money with the currency symbol in front, as Brazil writes it:
//   "R$ 5,43", "US$ 1,00", "€ 1,00"; a no-break space keeps symbol and
//   figure on one line. Other currencies by ISO code ("12,34 GBP").
// - Percent right after the number, no space: "+1,23%", "-5,10%", "~0%".

import { makeLocaleFormat } from "./locale-format.ts"

const MONTHS_PT = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"]

export const PT_FORMAT = makeLocaleFormat({
  name: "pt",
  group: ".",
  decimal: ",",
  months: MONTHS_PT,
  percent: (sign, n) => `${sign}${n}%`,
  dateLong: (d, month, y) => `${d} de ${month} de ${y}`,
  dateShort: (dd, mm, yyyy) => `${dd}/${mm}/${yyyy}`,
  monthYear: (month, y) => `${month} de ${y}`,
  symbols: { BRL: "R$", USD: "US$", EUR: "€" },
  moneyBefore: ["BRL", "USD", "EUR"],
  space: " ",
})

// "4,962.80" → "4.962,80"
export const ptNumber = PT_FORMAT.number
// "R$", "US$", "€" or the ISO code
export const ptCurrency = PT_FORMAT.currency
// "5.43" + BRL → "R$ 5,43" (no-break space)
export const ptMoney = PT_FORMAT.money
// "+60.07%" → "+60,07%"
export const ptPercent = PT_FORMAT.percent
// "2026-12-05" → "5 de dezembro de 2026"
export const ptDateLong = PT_FORMAT.dateLong
// "2026-12-05" → "05/12/2026"
export const ptDateShort = PT_FORMAT.dateShort
// "2026-12-05T13:59:11Z" → "05/12/2026 13:59 UTC"
export const ptUtcTime = PT_FORMAT.utcTime
// "2016-11" → "novembro de 2016"
export const ptMonthYear = PT_FORMAT.monthYear
