// Amount input on Turkish pages (task C3-3). Pure — tested in amount-tr.test.ts.
// The policy (decimal comma, dot only as a thousands separator) is shared by
// every comma language: amount-comma.ts. Here, the Turkish messages.

import { MAX_AMOUNT } from "./amount.ts"
import { parseCommaAmount, commaAmountInput } from "./amount-comma.ts"
import type { CommaAmountParse } from "./amount-comma.ts"
import type { AmountFailure } from "./amount-input.ts"
import { trNumber } from "./format-tr.ts"

export type TrAmountParse = CommaAmountParse

export const trParseAmount = parseCommaAmount

// suggestion: the same number written the page's way (amount-input.ts)
export function trAmountErrorMessage(reason: AmountFailure, suggestion: string | null = null): string | null {
  switch (reason) {
    case "other-format":
      return `Bu sayfada şöyle yazın: ${suggestion}`
    case "empty":
      return null // nothing to convert yet
    case "negative":
      return "Pozitif bir tutar girin."
    case "dot":
      return "Ondalık için virgül (,) kullanın, ör. 1,5"
    case "comma":
      return "Bir sayı girin, ör. 100 veya 1,5"
    case "too-large":
      return `Tutar çok büyük (en fazla ${trNumber(MAX_AMOUNT.toLocaleString("en-US"))}).`
    case "invalid":
      return "Bir sayı girin, ör. 100 veya 1,5"
  }
}

// An amount carried in English form (share link, defaults) as the Turkish
// input shows it: "1000.5" → "1000,5". Not grouped, like a typed value.
export const trAmountInput = commaAmountInput
