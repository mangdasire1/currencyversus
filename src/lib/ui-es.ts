// Spanish text of the shared page components (task C7-1). Imported only by
// the Spanish pages' own components, so English and Turkish pages do not load
// it (scripts/verify-i18n.mjs). Pure — tested in ui-es.test.ts.
//
// Neutral Spanish for every country, "usted" form; figures with the ISO code
// ("18,23 MXN"); the decimal comma of format-es.ts. Every text here is listed
// in the review packet (docs/review/es.md).

import { GRAMS_PER_TROY_OUNCE, GRAMS_PER_AVOIRDUPOIS_OUNCE } from "./metal-units.ts"
import type { WeightUnit } from "./metal-units.ts"
import { ES_FORMAT, esNumber, esMoney, esPercent, esDateShort, esDateLong } from "./format-es.ts"
import { parseCommaAmount, commaAmountInput } from "./amount-comma.ts"
import { esAmountErrorMessage } from "./amount-es.ts"
import {
  ES_PERIOD_SHORT, esObservationSentence, esUsedDayNote, esChartAriaLabel, esTwoDatesSentence,
  esRateLabel, esSharedLinkNote, ES_SAVED_DATA,
} from "./pilot-format-es.ts"
import { esHistoryTableText } from "./history-table-es.ts"
import type { ChartText, DirectionText, FxPageText, MetalConverterText, ParsedAmount, TwoDatesText } from "./ui-text.ts"

export const ES_DIRECTION: DirectionText = {
  percent: esPercent,
  kind: { up: "subida", down: "bajada", unchanged: "sin cambios" },
}

const day = (iso: string) => esDateShort(iso) ?? iso

function parse(raw: string): ParsedAmount {
  const p = parseCommaAmount(raw)
  return p.ok ? p : { ok: false, error: esAmountErrorMessage(p.reason) }
}

export const ES_CHART: ChartText = {
  number: esNumber,
  day,
  heading: (base, target) => `Evolución del tipo ${base}/${target}`,
  periodsLabel: "Periodo del gráfico",
  period: (key) => ES_PERIOD_SHORT[key],
  ariaLabel: esChartAriaLabel,
  change: "Variación",
  low: "Mínimo",
  high: "Máximo",
  coverage: (d) => `Datos disponibles solo desde el ${d}`,
  observation: esObservationSentence,
  usedDay: esUsedDayNote,
  direction: ES_DIRECTION,
  lag: (end, rate) => `Gráfico hasta el ${end} · Tipo actual: ${rate}`,
}

export const ES_TWO_DATES: TwoDatesText = {
  heading: "La misma cantidad en dos fechas",
  amountLabel: (base) => `Cantidad (${base})`,
  parseAmount: parse,
  loadError: "No se pudo cargar el tipo de esta fecha. Inténtelo de nuevo.",
  money: esMoney,
  day,
  firstDate: "Primera fecha",
  secondDate: "Segunda fecha",
  range: (from, to) => `Elija una fecha entre el ${esDateLong(from)} y el ${esDateLong(to)}.`,
  todayHint: "Hoy: el tipo de referencia del BCE más reciente.",
  backToToday: "Volver a hoy",
  onDay: (d) => d,
  today: (ecbDay) => `Hoy${ecbDay ? ` (BCE ${ecbDay})` : ""}`,
  usedDay: esUsedDayNote,
  sentence: esTwoDatesSentence,
  copy: "Copiar la frase",
  copied: "Copiado.",
  copyFailed: "No se pudo copiar; puede seleccionar la frase y copiarla.",
  share: "Compartir esta comparación",
  linkCopiedToday: "Enlace copiado. Para la segunda fecha se usará el tipo del día en que se abra el enlace.",
  linkCopiedFixed: "Enlace copiado. Las dos fechas quedan fijas en el enlace.",
  shareFailed: "No se pudo copiar; el enlace está en la barra de direcciones.",
  notAReturn: "Esto compara los tipos de cambio de dos fechas. No es una rentabilidad de inversión: no tiene en cuenta la inflación, los intereses ni ningún coste.",
}

// Unit names: control label; in the sentence, singular for exactly 1.
const UNIT: Record<WeightUnit, string> = { ozt: "onza troy", g: "gramo", kg: "kg", oz: `onza (${esNumber(GRAMS_PER_AVOIRDUPOIS_OUNCE.toFixed(2))} g)` }
const UNIT_ONE: Record<WeightUnit, string> = { ozt: "onza troy", g: "gramo", kg: "kilogramo", oz: "onza avoirdupois" }
const UNIT_MANY: Record<WeightUnit, string> = { ozt: "onzas troy", g: "gramos", kg: "kilogramos", oz: "onzas avoirdupois" }

export const ES_METAL_CONVERTER: MetalConverterText = {
  parseAmount: parse,
  number: esNumber,
  currency: ES_FORMAT.currency,
  heading: (metal, quote) => `Valor del ${metal.toLowerCase()} según el peso (${quote})`,
  unitLegend: "Unidad",
  unitLabel: (u) => UNIT[u],
  weightLabel: (u) => `Peso (${UNIT[u]})`,
  valueLabel: (q) => `Valor (${q})`,
  sentence: (w, n, unit, metal, v, code) => `${w} ${n === 1 ? UNIT_ONE[unit] : UNIT_MANY[unit]} de ${metal.toLowerCase()} = ${v} ${code}`,
  troyNote: `La onza troy (${esNumber(GRAMS_PER_TROY_OUNCE.toFixed(4))} g) es la unidad estándar de los metales preciosos; no es la onza de ${esNumber(GRAMS_PER_AVOIRDUPOIS_OUNCE.toFixed(2))} g que se usa para los alimentos.`,
  avoirdupoisNote: `Ha elegido la onza avoirdupois (${esNumber(GRAMS_PER_AVOIRDUPOIS_OUNCE.toFixed(4))} g), la que se usa para los alimentos.`,
  spotNote: null, // the Spanish gold page puts its own note right under the result
}

// The Spanish one-pair currency pages (EsFxPage → LocaleFxPage).
export const ES_FX: FxPageText = {
  converter: "Conversor",
  amountLabel: (code) => `Cantidad (${code})`,
  parseAmount: parse,
  amountInput: commaAmountInput,
  swap: (to, from) => `Invertir la dirección: ${to} → ${from}`,
  name: (code) => code,
  money: esMoney,
  rateLabel: esRateLabel,
  aboutHeading: "¿Qué es este tipo de cambio?",
  rateDate: (d) => `Fecha del tipo: ${d}`,
  day: esDateShort,
  sharedLinkNote: esSharedLinkNote,
  saved: ES_SAVED_DATA,
  chart: ES_CHART,
  twoDates: ES_TWO_DATES,
  history: esHistoryTableText,
}
