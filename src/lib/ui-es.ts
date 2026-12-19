// Spanish text of the shared page components (task C7-1). Imported only by
// the Spanish pages' own components, so English and Turkish pages do not load
// it (scripts/verify-i18n.mjs). Pure — tested in ui-es.test.ts.
//
// Neutral Spanish for every country, "usted" form; figures with the ISO code
// ("18,23 MXN"); the decimal comma of format-es.ts. Every text here is listed
// in the review packet (docs/review/es.md).

import { GRAMS_PER_TROY_OUNCE, GRAMS_PER_AVOIRDUPOIS_OUNCE } from "./metal-units.ts"
import type { WeightUnit } from "./metal-units.ts"
import { ES_FORMAT, ES_MX_FORMAT, esPairFormat, esNumber, esDateShort, esDateLong } from "./format-es.ts"
import type { LocaleFormat } from "./locale-format.ts"
import { readAmount, amountInputText, groupedEnglish } from "./amount-input.ts"
import type { AmountStyle } from "./amount-input.ts"
import { esAmountErrorMessage, esMxAmountErrorMessage } from "./amount-es.ts"
import { ES_PERIOD_SHORT, esPilotText, esUsedDayNote, esSharedLinkNote, ES_LIRA_DATA, ES_SAVED_DATA } from "./pilot-format-es.ts"
import { esHistoryTableText } from "./history-table-es.ts"
import type { AmountReadText, ChartText, DirectionText, FxPageText, MetalConverterText, ParsedAmount, TwoDatesText } from "./ui-text.ts"

export const ES_DIRECTION: DirectionText = {
  percent: ES_FORMAT.percent,
  kind: { up: "subida", down: "bajada", unchanged: "sin cambios" },
}

const day = (iso: string) => esDateShort(iso) ?? iso

// The page's number format (task D1-2): Spain's 1.234,56 on every Spanish
// page, Mexico's 1,234.56 on /es/dolar-peso-mexicano/ — in what the page
// shows and in what it reads.
interface EsNumbers {
  f: LocaleFormat
  style: AmountStyle
  message: typeof esAmountErrorMessage
}
const SPAIN: EsNumbers = { f: ES_FORMAT, style: "comma", message: esAmountErrorMessage }
const MEXICO: EsNumbers = { f: ES_MX_FORMAT, style: "dot", message: esMxAmountErrorMessage }

function parser({ f, style, message }: EsNumbers) {
  return (raw: string): ParsedAmount => {
    const p = readAmount(raw, style, f.number)
    return p.ok ? p : { ok: false, error: message(p.reason, p.suggestion) }
  }
}
const parse = parser(SPAIN)

function amountRead(f: LocaleFormat): AmountReadText {
  return {
    read: (c, code) => `= ${f.money(groupedEnglish(c), code)}`,
    which: "¿Qué cantidad quiso escribir?",
    option: (c, code) => f.money(groupedEnglish(c), code),
  }
}

function chartText(n: EsNumbers): ChartText {
  const pilot = esPilotText(n.f)
  return {
    number: n.f.number,
    day,
    heading: (base, target) => `Evolución del tipo ${base}/${target}`,
    periodsLabel: "Periodo del gráfico",
    tabsOneRow: "sm:@min-[37rem]:flex sm:@min-[37rem]:w-max sm:@min-[37rem]:gap-1.5", // the row: 579 px
    period: (key) => ES_PERIOD_SHORT[key],
    ariaLabel: pilot.chartAriaLabel,
    change: "Variación",
    low: "Mínimo",
    high: "Máximo",
    coverage: (d) => `Datos disponibles solo desde el ${d}`,
    observation: pilot.observationSentence,
    usedDay: esUsedDayNote,
    direction: n === SPAIN ? ES_DIRECTION : { ...ES_DIRECTION, percent: n.f.percent },
    lag: (end, rate) => `Gráfico hasta el ${end} · Tipo actual: ${rate}`,
  }
}

function twoDatesText(n: EsNumbers): TwoDatesText {
  return {
    heading: "La misma cantidad en dos fechas",
    amountLabel: (base) => `Cantidad (${base})`,
    parseAmount: parser(n),
    amountRead: amountRead(n.f),
    loadError: "No se pudo cargar el tipo de esta fecha. Inténtelo de nuevo.",
    money: n.f.money,
    day,
    firstDate: "Primera fecha",
    secondDate: "Segunda fecha",
    range: (from, to) => `Elija una fecha entre el ${esDateLong(from)} y el ${esDateLong(to)}.`,
    todayHint: "Hoy: el tipo de referencia del BCE más reciente.",
    backToToday: "Volver a hoy",
    onDay: (d) => d,
    today: (ecbDay) => `Hoy${ecbDay ? ` (BCE ${ecbDay})` : ""}`,
    usedDay: esUsedDayNote,
    sentence: esPilotText(n.f).twoDatesSentence,
    copy: "Copiar la frase",
    copied: "Copiado.",
    copyFailed: "No se pudo copiar; puede seleccionar la frase y copiarla.",
    share: "Compartir esta comparación",
    linkCopiedToday: "Enlace copiado. No lleva fechas: se abrirá con las fechas predeterminadas de la página, que cambian con la fecha de hoy.",
    linkCopiedFixed: "Enlace copiado. Las dos fechas quedan fijas en el enlace.",
    defaultDate: "Predeterminada (cambia con la fecha de hoy)",
    includeAmount: "Incluir la cantidad",
    liraData: ES_LIRA_DATA,
    shareFailed: "No se pudo copiar; el enlace está en la barra de direcciones.",
    notAReturn: "Esto compara los tipos de cambio de dos fechas. No es una rentabilidad de inversión: no tiene en cuenta la inflación, los intereses ni ningún coste.",
  }
}

export const ES_CHART: ChartText = chartText(SPAIN)
export const ES_TWO_DATES: TwoDatesText = twoDatesText(SPAIN)

// Unit names: control label; in the sentence, singular for exactly 1.
const UNIT: Record<WeightUnit, string> = { ozt: "onza troy", g: "gramo", kg: "kg", oz: `onza (${esNumber(GRAMS_PER_AVOIRDUPOIS_OUNCE.toFixed(2))} g)` }
const UNIT_ONE: Record<WeightUnit, string> = { ozt: "onza troy", g: "gramo", kg: "kilogramo", oz: "onza avoirdupois" }
const UNIT_MANY: Record<WeightUnit, string> = { ozt: "onzas troy", g: "gramos", kg: "kilogramos", oz: "onzas avoirdupois" }

export const ES_METAL_CONVERTER: MetalConverterText = {
  parseAmount: parse,
  amountRead: amountRead(SPAIN.f),
  weightAmount: (c, unit) => `${esNumber(groupedEnglish(c))} ${Number(c) === 1 ? UNIT_ONE[unit] : UNIT_MANY[unit]}`,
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
function fxText(n: EsNumbers): FxPageText {
  return {
    converter: "Conversor",
    amountLabel: (code) => `Cantidad (${code})`,
    parseAmount: parser(n),
    amountRead: amountRead(n.f),
    amountInput: (c) => amountInputText(c, n.style),
    swap: (to, from) => `Invertir la dirección: ${to} → ${from}`,
    name: (code) => code,
    money: n.f.money,
    rateLabel: esPilotText(n.f).rateLabel,
    aboutHeading: "¿Qué es este tipo de cambio?",
    rateDate: (d) => `Fecha del tipo: ${d}`,
    sourceLine: (iso) => `Referencia diaria del BCE · ${iso ? esDateLong(iso) : "—"}`,
    compareLink: "Comparar dos fechas",
    day: esDateShort,
    sharedLinkNote: esSharedLinkNote,
    saved: ES_SAVED_DATA,
    chart: n === SPAIN ? ES_CHART : chartText(n),
    twoDates: n === SPAIN ? ES_TWO_DATES : twoDatesText(n),
    history: (base, target) => esHistoryTableText(base, target, n.f),
  }
}

export const ES_FX: FxPageText = fxText(SPAIN)
// /es/dolar-peso-mexicano/ (task D1-2): the same Spanish with Mexico's 1,234.56
export const ES_MX_FX: FxPageText = fxText(MEXICO)
// A Spanish pair page's text: its pair's number format (esPairFormat, task D2-5)
export const esFxTextFor = (base: string, target: string): FxPageText => (esPairFormat(base, target) === ES_MX_FORMAT ? ES_MX_FX : ES_FX)
