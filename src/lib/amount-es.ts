// Amount input on Spanish pages (task C7-1). Pure — tested in amount-es.test.ts.
// Same policy as every comma language (amount-comma.ts): "1,5" is 1.5, "1.000"
// is a thousand, "1.5" is refused with a hint. Here, the Spanish messages.

import { MAX_AMOUNT } from "./amount.ts"
import type { CommaAmountError } from "./amount-comma.ts"
import { esNumber } from "./format-es.ts"

export function esAmountErrorMessage(reason: CommaAmountError): string | null {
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
  }
}
