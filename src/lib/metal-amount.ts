// The metal converters' typed amount (task D1b-2), as on the currency pages
// (amount-input.ts, task D1-2): read in the page's number format, "1,000" and
// "1.000" read the page's way with the other reading offered, and what was
// read shown under the field. Pure — tested in metal-amount.test.ts; the
// component (MetalUnitConverter.tsx) only holds the text and the choice.

import { solveConverter } from "./metal-units.ts"
import type { ConverterSide, ConverterSolution, WeightUnit } from "./metal-units.ts"
import { enParseAmount, enWeightAmount, EN_AMOUNT_READ } from "./amount-en.ts"
import type { AmountReadText, MetalConverterText, ParsedAmount } from "./ui-text.ts"

// The right-hand side: money in a currency (metal pages), or a weight of the
// other metal of equal value (gold/silver page; same unit on both sides).
export type ConverterQuote = { kind: "money"; code: string } | { kind: "weight"; code: string; name: string }

// The page's reading of the typed text (English pages: amount-en.ts).
export function parseMetalAmount(t: MetalConverterText | undefined, raw: string): ParsedAmount {
  return (t ? t.parseAmount : enParseAmount)(raw)
}

// Weight and value from the amount as read (after the reader's choice).
export function solveMetalAmount(parsed: ParsedAmount, side: ConverterSide, unit: WeightUnit, quote: ConverterQuote, pricePerTroyOunce: number | null): ConverterSolution {
  // same unit on both sides of the gold/silver page: the ratio applies as is
  return parsed.ok ? solveConverter(parsed.canonical, side, quote.kind === "weight" ? "ozt" : unit, pricePerTroyOunce) : { weight: null, value: null, error: parsed.error }
}

// Under the field typed in: money on the value side ("= 1.000 TL"), a weight
// on the weight side ("= 1.000 gram"), the other metal's weight on the
// gold/silver page ("= 1,000 grams of silver", English only).
export function metalReadText(t: MetalConverterText | undefined, side: ConverterSide, unit: WeightUnit, quote: ConverterQuote): AmountReadText {
  if (side === "value" && quote.kind === "money") return t ? t.amountRead : EN_AMOUNT_READ
  const weight = t ? t.weightAmount : enWeightAmount
  const of = side === "value" && quote.kind === "weight" ? ` of ${quote.name.toLowerCase()}` : ""
  return {
    read: (c) => `= ${weight(c, unit)}${of}`,
    which: t ? t.amountRead.which : EN_AMOUNT_READ.which,
    option: (c) => `${weight(c, unit)}${of}`,
  }
}
