// Amount input on English pages, in the shared reader (amount-input.ts, task
// D1-2): the English policy of amount.ts, plus what was read, the other
// reading of "1,000" / "1.000" and a suggestion for numbers written in
// another format. Pure — tested in amount-input.test.ts.

import { amountErrorMessage } from "./amount.ts"
import { readAmount, groupedEnglish } from "./amount-input.ts"
import type { AmountReadText, ParsedAmount } from "./ui-text.ts"
import { unitInfo } from "./metal-units.ts"
import type { WeightUnit } from "./metal-units.ts"

export function enParseAmount(raw: string): ParsedAmount {
  const p = readAmount(raw, "dot", (en) => en)
  return p.ok ? p : { ok: false, error: amountErrorMessage(p.reason, p.suggestion) }
}

export const EN_AMOUNT_READ: AmountReadText = {
  read: (canonical, code) => `= ${groupedEnglish(canonical)} ${code}`,
  which: "Which amount did you mean?",
  option: (canonical, code) => `${groupedEnglish(canonical)} ${code}`,
}

// A typed weight on the English metal converters (task D1b-2): "1,000 grams", "1 troy ounce".
export function enWeightAmount(canonical: string, unit: WeightUnit): string {
  const u = unitInfo(unit)
  return `${groupedEnglish(canonical)} ${Number(canonical) === 1 ? u.one : u.name}`
}
