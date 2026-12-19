// Portuguese text of the shared page components (task C7-2). Imported only by
// the Portuguese pages' own components, so English, Turkish and Spanish pages
// do not load it (scripts/verify-i18n.mjs). Pure — tested in ui-pt.test.ts.
//
// Brazilian Portuguese, "você" form; money with the symbol in front
// ("R$ 5,43", "US$ 1"); the decimal comma of format-pt.ts. Every text here is
// listed in the review packet (docs/review/pt.md).

import { GRAMS_PER_TROY_OUNCE, GRAMS_PER_AVOIRDUPOIS_OUNCE } from "./metal-units.ts"
import type { WeightUnit } from "./metal-units.ts"
import { PT_FORMAT, ptNumber, ptMoney, ptPercent, ptDateShort, ptDateLong } from "./format-pt.ts"
import { readAmount, amountInputText, groupedEnglish } from "./amount-input.ts"
import { ptAmountErrorMessage } from "./amount-pt.ts"
import {
  PT_PERIOD_SHORT, ptObservationSentence, ptUsedDayNote, ptChartAriaLabel, ptTwoDatesSentence,
  ptRateLabel, ptSharedLinkNote, PT_LIRA_DATA, PT_SAVED_DATA,
} from "./pilot-format-pt.ts"
import { ptHistoryTableText } from "./history-table-pt.ts"
import type { AmountReadText, ChartText, DirectionText, FxPageText, MetalConverterText, ParsedAmount, TwoDatesText } from "./ui-text.ts"

export const PT_DIRECTION: DirectionText = {
  percent: ptPercent,
  kind: { up: "alta", down: "queda", unchanged: "sem variação" },
}

const day = (iso: string) => ptDateShort(iso) ?? iso

// the page's number format (amount-input.ts, task D1-2): what was read, the
// other reading of "1,000" / "1.000", a suggestion for another format
function parse(raw: string): ParsedAmount {
  const p = readAmount(raw, "comma", ptNumber)
  return p.ok ? p : { ok: false, error: ptAmountErrorMessage(p.reason, p.suggestion) }
}

// under the amount field: what the page read (task D1-2)
const AMOUNT_READ: AmountReadText = {
  read: (canonical, code) => `= ${ptMoney(groupedEnglish(canonical), code)}`,
  which: "Qual valor você quis digitar?",
  option: (canonical, code) => ptMoney(groupedEnglish(canonical), code),
}

export const PT_CHART: ChartText = {
  number: ptNumber,
  day,
  heading: (base, target) => `Evolução da cotação ${base}/${target}`,
  periodsLabel: "Período do gráfico",
  tabsOneRow: "sm:@min-[37rem]:flex sm:@min-[37rem]:w-max sm:@min-[37rem]:gap-1.5", // the row: 579 px
  period: (key) => PT_PERIOD_SHORT[key],
  ariaLabel: ptChartAriaLabel,
  change: "Variação",
  low: "Mínima",
  high: "Máxima",
  coverage: (d) => `Dados disponíveis só a partir de ${d}`,
  observation: ptObservationSentence,
  usedDay: ptUsedDayNote,
  direction: PT_DIRECTION,
  lag: (end, rate) => `Gráfico até ${end} · Cotação atual: ${rate}`,
}

export const PT_TWO_DATES: TwoDatesText = {
  heading: "O mesmo valor em duas datas",
  amountLabel: (base) => `Valor (${base})`,
  parseAmount: parse,
  amountRead: AMOUNT_READ,
  loadError: "Não foi possível carregar a taxa desta data. Tente novamente.",
  money: ptMoney,
  day,
  firstDate: "Primeira data",
  secondDate: "Segunda data",
  range: (from, to) => `Escolha uma data entre ${ptDateLong(from)} e ${ptDateLong(to)}.`,
  todayHint: "Hoje: a taxa de referência do BCE mais recente.",
  backToToday: "Voltar para hoje",
  onDay: (d) => d,
  today: (ecbDay) => `Hoje${ecbDay ? ` (BCE ${ecbDay})` : ""}`,
  usedDay: ptUsedDayNote,
  sentence: ptTwoDatesSentence,
  copy: "Copiar a frase",
  copied: "Copiado.",
  copyFailed: "Não foi possível copiar; você pode selecionar a frase e copiá-la.",
  share: "Compartilhar esta comparação",
  linkCopiedToday: "Link copiado. Ele não leva datas: abrirá com as datas padrão da página, que mudam com a data de hoje.",
  linkCopiedFixed: "Link copiado. As duas datas ficam fixas no link.",
  defaultDate: "Padrão (muda com a data de hoje)",
  includeAmount: "Incluir o valor",
  liraData: PT_LIRA_DATA,
  shareFailed: "Não foi possível copiar; o link está na barra de endereço.",
  notAReturn: "Isto compara as taxas de câmbio de duas datas. Não é uma rentabilidade de investimento: não leva em conta a inflação, os juros nem qualquer custo.",
}

// Unit names: control label; in the sentence, singular for exactly 1.
const UNIT: Record<WeightUnit, string> = { ozt: "onça troy", g: "grama", kg: "kg", oz: `onça (${ptNumber(GRAMS_PER_AVOIRDUPOIS_OUNCE.toFixed(2))} g)` }
const UNIT_ONE: Record<WeightUnit, string> = { ozt: "onça troy", g: "grama", kg: "quilograma", oz: "onça avoirdupois" }
const UNIT_MANY: Record<WeightUnit, string> = { ozt: "onças troy", g: "gramas", kg: "quilogramas", oz: "onças avoirdupois" }

export const PT_METAL_CONVERTER: MetalConverterText = {
  parseAmount: parse,
  amountRead: AMOUNT_READ,
  weightAmount: (c, unit) => `${ptNumber(groupedEnglish(c))} ${Number(c) === 1 ? UNIT_ONE[unit] : UNIT_MANY[unit]}`,
  number: ptNumber,
  currency: PT_FORMAT.currency,
  heading: (metal, quote) => `Valor do ${metal.toLowerCase()} pelo peso (${quote})`,
  unitLegend: "Unidade",
  unitLabel: (u) => UNIT[u],
  weightLabel: (u) => `Peso (${UNIT[u]})`,
  valueLabel: (q) => `Valor (${q})`,
  // "1 grama de ouro = R$ 695,93": the value with its symbol in front
  sentence: (w, n, unit, metal, v, code) => `${w} ${n === 1 ? UNIT_ONE[unit] : UNIT_MANY[unit]} de ${metal.toLowerCase()} = ${PT_FORMAT.currency(code)} ${v}`,
  troyNote: `A onça troy (${ptNumber(GRAMS_PER_TROY_OUNCE.toFixed(4))} g) é a unidade padrão dos metais preciosos; não é a onça de ${ptNumber(GRAMS_PER_AVOIRDUPOIS_OUNCE.toFixed(2))} g usada para alimentos.`,
  avoirdupoisNote: `Você escolheu a onça avoirdupois (${ptNumber(GRAMS_PER_AVOIRDUPOIS_OUNCE.toFixed(4))} g), a usada para alimentos.`,
  spotNote: null, // the Portuguese gold page puts its own note right under the result
}

// The Portuguese one-pair currency pages (PtFxPage → LocaleFxPage).
export const PT_FX: FxPageText = {
  converter: "Conversor",
  amountLabel: (code) => `Valor (${code})`,
  parseAmount: parse,
  amountRead: AMOUNT_READ,
  amountInput: (canonical) => amountInputText(canonical, "comma"),
  swap: (to, from) => `Inverter a direção: ${to} → ${from}`,
  name: (code) => code,
  money: ptMoney,
  rateLabel: ptRateLabel,
  aboutHeading: "O que é esta cotação?",
  rateDate: (d) => `Data da cotação: ${d}`,
  sourceLine: (iso) => `Referência diária do BCE · ${iso ? ptDateLong(iso) : "—"}`,
  compareLink: "Comparar duas datas",
  day: ptDateShort,
  sharedLinkNote: ptSharedLinkNote,
  saved: PT_SAVED_DATA,
  chart: PT_CHART,
  twoDates: PT_TWO_DATES,
  history: ptHistoryTableText,
}
