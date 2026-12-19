// Amount input on Spanish pages (task C7-1). Pure — tested in amount-es.test.ts.
// Same policy as every comma language (amount-comma.ts): "1,5" is 1.5, "1.000"
// is a thousand, "1.5" is refused with a hint. Here, the Spanish messages.

import { MAX_AMOUNT } from "./amount.ts"
import type { AmountFailure } from "./amount-input.ts"
import { esNumber, esMxNumber } from "./format-es.ts"

// suggestion: the same number written the page's way (amount-input.ts).
export function esAmountErrorMessage(reason: AmountFailure, suggestion: string | null = null): string | null {
  switch (reason) {
    case "empty":
      return null // nothing to convert yet
    case "negative":
      return "Introduzca una cantidad positiva."
    case "dot":
      return "Use la coma (,) para los decimales, p. ej. 1,5"
    case "comma":
    case "invalid":
      return "Introduzca un número, p. ej. 100 o 1,5"
    case "too-large":
      return `La cantidad es demasiado grande (máximo ${esNumber(MAX_AMOUNT.toLocaleString("en-US"))}).`
    case "other-format":
      return `En esta página, escríbalo así: ${suggestion}`
  }
}

// The Mexico page (task D1-2) writes 1,234.56: decimal point, comma between
// thousands, as Mexico does. Its input follows the English policy (amount.ts).
export function esMxAmountErrorMessage(reason: AmountFailure, suggestion: string | null = null): string | null {
  switch (reason) {
    case "empty":
      return null
    case "negative":
      return "Introduzca una cantidad positiva."
    case "comma":
      return "Use el punto (.) para los decimales, p. ej. 1.5"
    case "dot":
    case "invalid":
      return "Introduzca un número, p. ej. 100 o 1.5"
    case "too-large":
      return `La cantidad es demasiado grande (máximo ${esMxNumber(MAX_AMOUNT.toLocaleString("en-US"))}).`
    case "other-format":
      return `En esta página, escríbalo así: ${suggestion}`
  }
}
