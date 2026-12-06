// Portuguese text of the history table (task C7-2). Pure — tested in
// ui-pt.test.ts. The table itself is the English pages' component
// (components/pilot/PilotHistoryTable.tsx), so rows, rates and changes are
// computed once; the Portuguese page hands this in.

import { ptNumber, ptDateShort } from "./format-pt.ts"
import { PT_PERIOD_SHORT, PT_SAVED_DATA } from "./pilot-format-pt.ts"
import { PT_DIRECTION } from "./ui-pt.ts"
import type { HistoryTableText } from "./ui-text.ts"

const day = (iso: string) => ptDateShort(iso) ?? "—"

export function ptHistoryTableText(base: string, target: string): HistoryTableText {
  return {
    heading: `${base}/${target}: comparação com datas anteriores`,
    columns: ["Período", "Na época", "Dia usado", "Variação"],
    now: (label, date) => `Agora: ${label ?? "—"}${date ? ` (taxa de referência do BCE, ${day(date)})` : ""}`,
    period: (key) => PT_PERIOD_SHORT[key],
    rate: ptNumber,
    day,
    requested: (iso) => `pedido: ${day(iso)}`,
    coverage: (iso) => `dados só a partir de ${day(iso)}`,
    // directionNote (pilot-format.ts): no value judgement, only whom it helps
    direction: `Se o número sobe, 1 ${base} vale mais ${target}: isso favorece quem tem ${base}, não quem recebe em ${target}.`,
    saved: PT_SAVED_DATA,
    change: PT_DIRECTION,
    footnote:
      "“Na época” é a taxa de referência diária do BCE publicada no dia em que o período começa ou no último dia útil anterior (não é um nível intradiário). " +
      "“pedido” indica a data solicitada quando ela caiu em fim de semana ou feriado e não teve taxa.",
  }
}
