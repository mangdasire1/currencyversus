// Amount input on Portuguese pages (task C7-2). Pure — tested in ui-pt.test.ts.
// Same policy as every comma language (amount-comma.ts): "1,5" is 1.5, "1.000"
// is a thousand, "1.5" is refused with a hint. Here, the Portuguese messages.

import { MAX_AMOUNT } from "./amount.ts"
import type { AmountFailure } from "./amount-input.ts"
import { ptNumber } from "./format-pt.ts"

// suggestion: the same number written the page's way (amount-input.ts)
export function ptAmountErrorMessage(reason: AmountFailure, suggestion: string | null = null): string | null {
  switch (reason) {
    case "other-format":
      return `Nesta página, escreva assim: ${suggestion}`
    case "empty":
      return null // nothing to convert yet
    case "negative":
      return "Digite um valor positivo."
    case "dot":
      return "Use a vírgula (,) para os decimais, por exemplo 1,5"
    case "comma":
    case "invalid":
      return "Digite um número, por exemplo 100 ou 1,5"
    case "too-large":
      return `O valor é grande demais (máximo ${ptNumber(MAX_AMOUNT.toLocaleString("en-US"))}).`
  }
}
