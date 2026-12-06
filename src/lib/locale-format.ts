// Display formatting by page language (task C7-0). Pure — tested in
// locale-format.test.ts. One helper for numbers, money, percentages and dates;
// each language module (format-tr.ts, format-es.ts, …) gives it that
// language's spec, so a page loads only its own language's words.
//
// Numbers: the site's English formatters decide the rounding (format.ts,
// metal-units.ts: raw precision kept, decimals by the same rules); this
// module only rewrites separators, so a figure has exactly the decimals of
// the English page in every language:
//   "4,962.80" → "4.962,80" (tr, es)   "49.6280" → "49,6280"   "<0.0001" → "<0,0001"
// English pages do not pass through here (format.ts is their formatter).

export interface LocaleFormatSpec {
  name: string // "tr": named in error messages
  group: string // thousands separator: "." (tr, es, pt); U+00A0 (fr: the fonts have no U+202F, fonts.test.ts)
  decimal: string // ","
  months: readonly string[] // month names as written inside a date (lower or upper case)
  // "+60.07%" pieces → the language's percentage: sign, grouped number
  percent: (sign: string, number: string) => string
  dateLong: (day: number, month: string, year: number) => string // running text
  dateShort: (dd: string, mm: string, yyyy: string) => string // tables, compact places
  monthYear: (month: string, year: string) => string // chart ranges
  // currency label and where it goes: "4.962,80 TL", "R$ 5,43"
  symbols: Readonly<Record<string, string>>
  moneyBefore?: readonly string[] // codes written before the number
  space: string // between number and currency label
}

export interface LocaleFormat {
  number: (en: string) => string
  currency: (code: string) => string
  money: (en: string, code: string) => string
  percent: (en: string) => string
  dateLong: (iso: string | null | undefined) => string | null
  dateShort: (iso: string | null | undefined) => string | null
  utcTime: (iso: string | null | undefined) => string | null
  monthYear: (iso: string | null | undefined) => string | null
}

// A number as the English formatters print it: optional sign or "<"/">",
// digits with "," thousands and "." decimals. "—" (no value) passes through.
const EN_NUMBER = /^[<>+\-−~]*\d{1,3}(,\d{3})*(\.\d+)?$|^[<>+\-−~]*\d+(\.\d+)?$/

function parts(iso: string | null | undefined): [number, number, number] | null {
  if (!iso || !/^\d{4}-\d{2}-\d{2}/.test(iso)) return null
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number)
  if (m < 1 || m > 12 || d < 1 || d > 31) return null
  return [y, m, d]
}

export function makeLocaleFormat(spec: LocaleFormatSpec): LocaleFormat {
  const number = (en: string): string => {
    if (en === "—") return en
    if (!EN_NUMBER.test(en)) throw new Error(`${spec.name}Number: not an English-formatted number: ${JSON.stringify(en)}`)
    return en.replace(/[.,]/g, (c) => (c === "," ? spec.group : spec.decimal))
  }
  const currency = (code: string) => spec.symbols[code] ?? code
  const money = (en: string, code: string) => {
    if (en === "—") return en
    return spec.moneyBefore?.includes(code) ? `${currency(code)}${spec.space}${number(en)}` : `${number(en)}${spec.space}${currency(code)}`
  }
  // Takes the text of formatPercentChange (format.ts): same rounding, same
  // "~0%" threshold as the English pages. Grouped like every number of the
  // language, although the English text is not (toFixed): "1403.57" → "1.403,57".
  const percent = (en: string) => {
    if (en === "—") return en
    const m = /^([+\-−~]?)(\d+(?:\.\d+)?)%$/.exec(en)
    if (!m) throw new Error(`${spec.name}Percent: not an English percentage: ${JSON.stringify(en)}`)
    return spec.percent(m[1], number(m[2].replace(/^\d+/, (int) => int.replace(/\B(?=(\d{3})+$)/g, ","))))
  }
  const dateLong = (iso: string | null | undefined) => {
    const p = parts(iso)
    return p ? spec.dateLong(p[2], spec.months[p[1] - 1], p[0]) : null
  }
  const dateShort = (iso: string | null | undefined) => {
    const p = parts(iso)
    return p ? spec.dateShort(String(p[2]).padStart(2, "0"), String(p[1]).padStart(2, "0"), String(p[0])) : null
  }
  // Provider time (compact): "2026-11-21T13:59:11Z" → "21.11.2026 13:59 UTC".
  // Kept in UTC, as on the English pages.
  const utcTime = (iso: string | null | undefined) => {
    if (!iso) return null
    const ms = Date.parse(iso)
    if (!Number.isFinite(ms)) return null
    const s = new Date(ms).toISOString()
    return `${dateShort(s)} ${s.slice(11, 16)} UTC`
  }
  const monthYear = (iso: string | null | undefined) => {
    if (!iso || !/^\d{4}-\d{2}/.test(iso)) return null
    const m = Number(iso.slice(5, 7))
    return m >= 1 && m <= 12 ? spec.monthYear(spec.months[m - 1], iso.slice(0, 4)) : null
  }
  return { number, currency, money, percent, dateLong, dateShort, utcTime, monthYear }
}
