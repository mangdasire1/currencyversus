// Spanish text of the history table (task C7-1). Pure — tested in
// ui-es.test.ts. The table itself is the English pages' component
// (components/pilot/PilotHistoryTable.tsx), so rows, rates and changes are
// computed once; the Spanish page hands this in.

import { ES_FORMAT, esDateShort } from "./format-es.ts"
import type { LocaleFormat } from "./locale-format.ts"
import { ES_PERIOD_SHORT, ES_SAVED_DATA } from "./pilot-format-es.ts"
import { ES_DIRECTION } from "./ui-es.ts"
import type { HistoryTableText } from "./ui-text.ts"

const day = (iso: string) => esDateShort(iso) ?? "—"

// f: the page's number format (ES_MX_FORMAT on the Mexico page, task D1-2)
export function esHistoryTableText(base: string, target: string, f: LocaleFormat = ES_FORMAT): HistoryTableText {
  return {
    heading: `${base}/${target}: comparación con fechas anteriores`,
    columns: ["Periodo", "Entonces", "Día usado", "Variación"],
    now: (label, date) => `Ahora: ${label ?? "—"}${date ? ` (tipo de referencia del BCE, ${day(date)})` : ""}`,
    period: (key) => ES_PERIOD_SHORT[key],
    rate: f.number,
    day,
    requested: (iso) => `solicitado: ${day(iso)}`,
    coverage: (iso) => `datos solo desde el ${day(iso)}`,
    // directionNote (pilot-format.ts): no value judgement, only whom it helps
    direction: `Si la cifra sube, 1 ${base} equivale a más ${target}: favorece a quien tiene ${base}, no a quien cobra en ${target}.`,
    saved: ES_SAVED_DATA,
    change: f === ES_FORMAT ? ES_DIRECTION : { ...ES_DIRECTION, percent: f.percent },
    footnote:
      "«Entonces» es el tipo de referencia diario del BCE publicado el día en que empieza el periodo o el último día hábil anterior (no es un nivel intradía). " +
      "«solicitado» indica la fecha pedida cuando cayó en fin de semana o festivo y no tuvo tipo.",
  }
}
