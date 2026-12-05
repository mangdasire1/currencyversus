// Amount input in languages with a decimal comma (tasks C3-3, C7-1): Turkish,
// Spanish, … Pure — tested in amount-tr.test.ts and amount-es.test.ts. No
// words here: each language's module (amount-tr.ts, amount-es.ts) gives the
// error messages.
//
// The English policy (amount.ts) mirrored for comma writing:
// - "," is the decimal separator: "1,5" = 1.5.
// - "." is accepted only as a thousands separator in a well-formed group
//   pattern ("1.000", "12.345,67"). Any other dot ("1.5") is rejected with a
//   hint, because guessing whether it meant 1,5 or 15 could silently produce a
//   wrong result — the same reasoning as the English page's comma rule.
// - Everything else (empty, negative, too large) is decided by parseAmount, so
//   every language accepts exactly the same values.

import { parseAmount } from "./amount.ts"
import type { AmountParse } from "./amount.ts"

export type CommaAmountParse = { ok: true; value: number; canonical: string } | { ok: false; reason: Exclude<AmountParse, { ok: true }>["reason"] | "dot" }
export type CommaAmountError = Exclude<CommaAmountParse, { ok: true }>["reason"]

const PLAIN = /^[+-]?(\d+,?\d*|,\d+)$/
const GROUPED = /^[+-]?\d{1,3}(\.\d{3})+(,\d*)?$/

// canonical: the same amount written the English way ("1000.5"), for
// parseAmount, the converters and the share link.
export function parseCommaAmount(raw: string): CommaAmountParse {
  const s = raw.trim()
  let canonical: string
  if (s === "") canonical = s
  else if (PLAIN.test(s)) canonical = s.replace(",", ".")
  else if (GROUPED.test(s)) canonical = s.replace(/\./g, "").replace(",", ".")
  else return { ok: false, reason: s.includes(".") && !s.includes(",") && /^[+-]?[\d.]+$/.test(s) ? "dot" : "invalid" }
  if (canonical.endsWith(".")) canonical = canonical.slice(0, -1)
  const p = parseAmount(canonical)
  return p.ok ? { ok: true, value: p.value, canonical } : { ok: false, reason: p.reason }
}

// An amount carried in English form (share link, defaults) as a comma
// language's input shows it: "1000.5" → "1000,5". Not grouped, like a typed value.
export function commaAmountInput(canonical: string): string {
  return canonical.replace(".", ",")
}
