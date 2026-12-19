// Reading a typed amount in the page's number format (task D1-2). Pure —
// tested in amount-input.test.ts. No words here: each language gives its
// messages (amount.ts, amount-tr.ts, amount-es.ts, …).
//
// The number format belongs to the page, not to its language: the Spanish
// Mexico page writes 1,234.56 like the English pages, the other Spanish pages
// 1.234,56 (Astra review, 18 Dec 2026: "1,000" was read there as one dollar).
//
//   dot          1,234.56   English pages, /es/dolar-peso-mexicano/   (amount.ts)
//   comma        1.234,56   Turkish, Spanish, Portuguese              (amount-comma.ts)
//   comma-space  1 234,56   French; also 1.234,56 and 1'234,56        (amount-comma.ts)
//
// On top of each format's own policy:
// - One separator followed by exactly three digits ("1,000", "1.000",
//   "12.345") means a thousand in one format and a decimal in the other. It
//   is read the page's way, and the other reading is returned with it so the
//   page asks "1 or 1,000?" instead of choosing in silence.
// - A number written whole in another format ("1,234.56" on a comma page,
//   "1'000.50" on a French page) is refused, with the same number written the
//   page's way as the suggestion. Never read: the page cannot know which
//   format the reader had in mind for every such input.
// - The page shows what it read, formatted ("= 1.000 USD").

import { parseAmount } from "./amount.ts"
import type { AmountParse } from "./amount.ts"
import { parseCommaAmount, parseSpaceGroupedAmount } from "./amount-comma.ts"
import type { CommaAmountError } from "./amount-comma.ts"

export type AmountStyle = "dot" | "comma" | "comma-space"

export type AmountFailure = CommaAmountError | Exclude<AmountParse, { ok: true }>["reason"] | "other-format"

export type AmountRead =
  | {
      ok: true
      value: number
      canonical: string // English form, no groups: "1000.5" (share link, converters)
      // the other reading of "1,000" / "1.000", when there is one
      alternative: { value: number; canonical: string } | null
    }
  | { ok: false; reason: AmountFailure; suggestion: string | null }

function canonicalOf(value: number): string {
  return String(value)
}

// One format's own policy: "1,000" is a thousand on an English page, one on a Turkish one.
function own(raw: string, style: AmountStyle): { ok: true; value: number; canonical: string } | { ok: false; reason: AmountFailure } {
  const p = style === "dot" ? parseAmount(raw) : style === "comma" ? parseCommaAmount(raw) : parseSpaceGroupedAmount(raw)
  // one canonical text per value: "1,000" on a comma page is "1", not "1.000"
  return p.ok ? { ok: true, value: p.value, canonical: canonicalOf(p.value) } : p
}

const AMBIGUOUS = /^(\d{1,3})([.,])(\d{3})$/
// Swiss writing: apostrophe groups, decimal point ("1'000.50")
const SWISS = /^\d{1,3}(['\u2019]\d{3})+(\.\d+)?$/

// Read as a whole number written in another format: groups AND a decimal
// mark, or apostrophe groups. A single mark ("1.5", "1,5") is not one: each
// format's own hint covers it.
function otherFormat(s: string, style: AmountStyle): number | null {
  const candidates: AmountStyle[] = (["dot", "comma", "comma-space"] as const).filter((x) => x !== style)
  const marks = (s.match(/[.,\s\u00a0\u202f'\u2019]/g) ?? []).length
  if (SWISS.test(s)) {
    const v = Number(s.replace(/['\u2019]/g, ""))
    return Number.isFinite(v) ? v : null
  }
  if (marks < 2 && !/[\s\u00a0\u202f]/.test(s)) return null
  for (const c of candidates) {
    const p = own(s, c)
    if (p.ok) return p.value
  }
  return null
}

// "1234.5" → "1,234.5": the English text the page's number formatter takes.
export function groupedEnglish(canonical: string): string {
  const [int, frac] = canonical.split(".")
  const grouped = int.replace(/\B(?=(\d{3})+$)/g, ",")
  return frac !== undefined ? `${grouped}.${frac}` : grouped
}

export function readAmount(raw: string, style: AmountStyle, number: (en: string) => string): AmountRead {
  const s = raw.trim()
  const mine = own(raw, style)
  if (mine.ok) {
    const m = AMBIGUOUS.exec(s)
    let alternative: { value: number; canonical: string } | null = null
    if (m) {
      const asThousands = Number(m[1] + m[3])
      const asDecimal = Number(`${m[1]}.${m[3]}`)
      const other = mine.value === asThousands ? asDecimal : asThousands
      alternative = { value: other, canonical: canonicalOf(other) }
    }
    return { ok: true, value: mine.value, canonical: mine.canonical, alternative }
  }
  if (mine.reason === "empty" || mine.reason === "negative" || mine.reason === "too-large") return { ok: false, reason: mine.reason, suggestion: null }
  const v = otherFormat(s, style)
  if (v !== null && v >= 0) return { ok: false, reason: "other-format", suggestion: number(groupedEnglish(canonicalOf(v))) }
  return { ok: false, reason: mine.reason, suggestion: null }
}

// An amount carried in English form (share link, defaults) as the page's
// input shows it: "1000.5" → "1000,5" on a comma page. Not grouped, and
// without trailing zeros, so it never looks like "1,000".
export function amountInputText(canonical: string, style: AmountStyle): string {
  const n = Number(canonical)
  const text = Number.isFinite(n) ? canonicalOf(n) : canonical
  return style === "dot" ? text : text.replace(".", ",")
}

// The reader's pick between the two readings of "1,000" / "1.000". A pick
// holds for exactly the text it was made for; until then the page's reading
// is used and `ask` is set (AmountRead.tsx shows the question).
export interface AmountChoice {
  raw: string
  canonical: string
}
type Read = { ok: true; value: number; canonical: string; alternative?: { value: number; canonical: string } | null } | { ok: false; error: string | null }

export function applyAmountChoice<P extends Read>(raw: string, parsed: P, choice: AmountChoice | null): { parsed: P; ask: boolean } {
  const alt = parsed.ok ? (parsed.alternative ?? null) : null
  if (!parsed.ok || !alt) return { parsed, ask: false }
  if (choice?.raw !== raw) return { parsed, ask: true }
  const picked = choice.canonical === alt.canonical ? { ...parsed, value: alt.value, canonical: alt.canonical } : parsed
  return { parsed: { ...picked, alternative: { value: parsed.value, canonical: parsed.canonical } }, ask: false }
}
