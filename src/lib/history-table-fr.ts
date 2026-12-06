// French text of the history table (task C7-3). Pure — tested in
// ui-fr.test.ts. The table itself is the English pages' component
// (components/pilot/PilotHistoryTable.tsx), so rows, rates and changes are
// computed once; the French page hands this in.

import { frNumber, frDateShort } from "./format-fr.ts"
import { FR_PERIOD_SHORT, FR_SAVED_DATA } from "./pilot-format-fr.ts"
import { FR_DIRECTION } from "./ui-fr.ts"
import type { HistoryTableText } from "./ui-text.ts"

const day = (iso: string) => frDateShort(iso) ?? "—"

export function frHistoryTableText(base: string, target: string): HistoryTableText {
  return {
    heading: `${base}/${target} : comparaison avec des dates antérieures`,
    columns: ["Période", "À l’époque", "Jour retenu", "Variation"],
    now: (label, date) => `Aujourd’hui : ${label ?? "—"}${date ? ` (cours de référence de la BCE, ${day(date)})` : ""}`,
    period: (key) => FR_PERIOD_SHORT[key],
    rate: frNumber,
    day,
    requested: (iso) => `demandé : ${day(iso)}`,
    coverage: (iso) => `données disponibles seulement depuis le ${day(iso)}`,
    // directionNote (pilot-format.ts): no value judgement, only whom it helps
    direction: `Quand le chiffre monte, 1 ${base} s’échange contre davantage de ${target} : cela avantage qui détient des ${base}, pas qui est payé en ${target}.`,
    saved: FR_SAVED_DATA,
    change: FR_DIRECTION,
    footnote:
      "« À l’époque » est le cours de référence quotidien de la BCE publié le jour où la période commence ou le dernier jour ouvré précédent (ce n’est pas un niveau atteint en cours de séance). " +
      "« demandé » indique la date choisie quand elle tombait un week-end ou un jour férié, sans cours publié.",
  }
}
