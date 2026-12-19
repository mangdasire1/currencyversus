// Spanish text for the pair layout's components (task C7-1): the Spanish
// counterparts of the English sentences in pilot-format.ts, history.ts and
// chart.ts. Pure — tested in pilot-format-es.test.ts. Every figure goes
// through format-es.ts, rounded by the same English formatters.
//
// Figures carry the ISO code ("1 USD = 18,235 MXN", "935,70 MXN"); running
// text names the currencies ("el dólar", "el peso mexicano").

import { CURRENCY_MAP } from "./currencies.ts"
import { formatFxRate, formatMoney } from "./format.ts"
import { pairSignificantDigits } from "./ecb.ts"
import { signedPercent } from "./chart.ts"
import type { ChartPeriod, ChartSampling } from "./history.ts"
import type { TwoDatesPoint } from "./pilot-format.ts"
import type { LinkDates, EarlyDates } from "./share-state.ts"
import { ES_FORMAT, ES_MX_FORMAT, esPairFormat, esDateLong, esMonthYear } from "./format-es.ts"
import type { LocaleFormat } from "./locale-format.ts"

// Saved values on screen because a check for newer data failed.
export const ES_SAVED_DATA = "No se pudieron obtener datos nuevos; se muestran los valores guardados."

// Names in running Spanish text: "el euro", "el dólar", "el peso mexicano".
const NAME_ES: Record<string, string> = { USD: "dólar", EUR: "euro", MXN: "peso mexicano" }
export function esCurrencyName(code: string): string {
  return NAME_ES[code] ?? code
}

// Chart tabs, written out: the tabs scroll sideways on narrow screens.
export const ES_PERIOD_SHORT: Record<string, string> = { "1m": "1 mes", "3m": "3 meses", "6m": "6 meses", "1y": "1 año", "3y": "3 años", "5y": "5 años", "10y": "10 años" }

const SAMPLING_ES: Record<ChartSampling, (n: string) => string> = {
  daily: (n) => `${n} observaciones diarias`,
  "every-2nd-business-day": (n) => `${n} observaciones, una cada dos días hábiles`,
  "every-3rd-business-day": (n) => `${n} observaciones, una cada tres días hábiles`,
  weekly: (n) => `${n} observaciones semanales`,
  monthly: (n) => `${n} observaciones mensuales`,
}

// The sentences with figures, in a page's number format (task D1-2): Spain's
// 1.234,56 on every Spanish page but the Mexico page, which writes 1,234.56.
export function esPilotText(f: LocaleFormat) {
  // Same facts as observationSentence (history.ts), from the period's own data.
  const observationSentence = (p: Pick<ChartPeriod, "sampling" | "observations">): string =>
    `La línea usa ${SAMPLING_ES[p.sampling](f.number(p.observations.toLocaleString("en-US")))}. El mínimo y el máximo son los valores extremos de los tipos de referencia diarios del periodo, no niveles intradía.`

  // "100 USD equivalían a 935,70 MXN el 4 de enero de 1999 y a 1.823,45 MXN el
  //  5 de diciembre de 2026 (tipos de referencia del BCE)." Same rounding as
  // twoDatesSentence: the target's own decimals, the amount up to the base's.
  const twoDatesSentence = (amount: number, base: string, target: string, first: TwoDatesPoint, second: TwoDatesPoint): string => {
    const dec = CURRENCY_MAP[target]?.decimals ?? 2
    const amountText = f.number(amount.toLocaleString("en-US", { maximumFractionDigits: CURRENCY_MAP[base]?.decimals ?? 2 }))
    return `${amountText} ${base} equivalían a ${f.money(formatMoney(first.value, dec), target)} el ${esDateLong(first.date)} y a ${f.money(formatMoney(second.value, dec), target)} el ${esDateLong(second.date)} (tipos de referencia del BCE).`
  }

  // Same content as chartAriaLabel (chart.ts).
  const chartAriaLabel = (base: string, target: string, p: Pick<ChartPeriod, "points" | "changePct" | "start" | "end">): string => {
    const pair = `${base}/${target}`
    const first = p.points[0]
    const last = p.points.at(-1)
    if (!first || !last) return `${pair}: no hay datos para este periodo`
    const from = p.start ?? first
    const to = p.end ?? last
    const sig = pairSignificantDigits(base, target)
    const verb = to.rate > from.rate ? "subió" : to.rate < from.rate ? "bajó" : "no cambió"
    const change = p.changePct !== null ? `; variación ${f.percent(signedPercent(p.changePct))}` : ""
    return `${pair} ${verb} de ${f.number(formatFxRate(from.rate, sig))} a ${f.number(formatFxRate(to.rate, sig))} entre ${esMonthYear(from.date)} y ${esMonthYear(to.date)}${change}`
  }

  // "1 USD = 18,235 MXN" — the rate line, ECB significant digits.
  const rateLabel = (base: string, target: string, rate: number): string =>
    `1 ${base} = ${f.number(formatFxRate(rate, pairSignificantDigits(base, target)))} ${target}`

  return { observationSentence, twoDatesSentence, chartAriaLabel, rateLabel }
}

const ES = esPilotText(ES_FORMAT)
export const esObservationSentence = ES.observationSentence

const WEEKDAYS_ES = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"]

// Same rule as usedDayNote (pilot-format.ts): only when the provider's business
// day differs from the date asked for.
export function esUsedDayNote(requested: string, used: string | null): string | null {
  if (!used || used === requested) return null
  const dow = new Date(`${requested}T00:00:00Z`).getUTCDay()
  const why = dow === 0 || dow === 6 ? `fue ${WEEKDAYS_ES[dow]}` : "fue un día sin publicación del BCE (festivo)"
  return `El ${esDateLong(requested)} ${why}; por eso se usa la última publicación anterior, del ${esDateLong(used)}.`
}

export const esTwoDatesSentence = ES.twoDatesSentence
export const esChartAriaLabel = ES.chartAriaLabel
export const esRateLabel = ES.rateLabel
// "1 USD = 19.989 MXN", "1 EUR = 1,0704 USD": the pair's format (task D2-5),
// where pairs of both formats share a page (/es/)
const ES_MX = esPilotText(ES_MX_FORMAT)
export const esPairRateLabel = (base: string, target: string, rate: number): string =>
  (esPairFormat(base, target) === ES_MX_FORMAT ? ES_MX : ES).rateLabel(base, target, rate)

// Same cases as sharedLinkNote (share-state.ts).
const SHARE_FIELD_ES: Record<string, string> = { amount: "cantidad", period: "periodo", from: "primera fecha", to: "segunda fecha" }
// Why a Turkish lira date before 2005 is not offered (task D1-4).
export const ES_LIRA_DATA = "Los datos de la lira turca cubren el periodo posterior al cambio de moneda del 1 de enero de 2005."
export function esSharedLinkNote(dates: LinkDates, ignored: readonly string[], present: number, early: EarlyDates | null = null): string {
  const before = early && early.fields.length ? ` ${early.lira ? ES_LIRA_DATA : `Los datos de este par empiezan el ${esDateLong(early.firstDay)}.`} No se usó la fecha anterior del enlace.` : ""
  if (present > 0 && ignored.length + (early?.fields.length ?? 0) === present) return "Los ajustes de este enlace no eran válidos; la página se abrió con sus ajustes predeterminados." + before
  const base =
    dates.from && dates.to
      ? "Abierto desde un enlace compartido: las dos fechas son fijas; los dos valores son los tipos de referencia del BCE de esos días y no cambian."
      : dates.from
        ? "Abierto desde un enlace compartido. El enlace no fija la segunda fecha: es la predeterminada de la página, el tipo de referencia del BCE de hoy, así que el segundo valor puede diferir del que vio quien lo envió."
        : dates.to
          ? "Abierto desde un enlace compartido. El enlace no fija la primera fecha: es la predeterminada de la página y cambia con la fecha de hoy, así que el primer valor puede diferir del que vio quien lo envió."
          : "Abierto desde un enlace compartido sin fechas: las dos fechas son las predeterminadas de la página y cambian con la fecha de hoy, así que los valores pueden diferir de los que vio quien lo envió."
  return (ignored.length ? `${base} Se ignoraron las partes no válidas del enlace (${ignored.map((f) => SHARE_FIELD_ES[f] ?? f).join(", ")}).` : base) + before
}
