// Amount input on French pages (task C7-3). Pure — tested in ui-fr.test.ts.
// The policy of every comma language (amount-comma.ts: "1,5" is 1.5, "1.000"
// a thousand, "1.5" refused with a hint), and the groups French writes:
// "1 000,50", "1'000,50" (parseSpaceGroupedAmount). Here, the French messages.

import { MAX_AMOUNT } from "./amount.ts"
import type { CommaAmountError } from "./amount-comma.ts"
import { frNumber } from "./format-fr.ts"

export function frAmountErrorMessage(reason: CommaAmountError): string | null {
  switch (reason) {
    case "empty":
      return null // nothing to convert yet
    case "negative":
      return "Saisissez un montant positif."
    case "dot":
      return "Utilisez la virgule (,) pour les décimales, par exemple 1,5"
    case "comma":
    case "invalid":
      return "Saisissez un nombre, par exemple 100 ou 1,5"
    case "too-large":
      return `Le montant est trop élevé (maximum ${frNumber(MAX_AMOUNT.toLocaleString("en-US"))}).`
  }
}
