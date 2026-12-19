// Portuguese text for the pair layout's components (task C7-2): the
// Portuguese counterparts of the English sentences in pilot-format.ts,
// history.ts and chart.ts. Pure — tested in ui-pt.test.ts. Every figure goes
// through format-pt.ts, rounded by the same English formatters.
//
// Figures carry the currency symbol in front, as Brazil writes them
// ("US$ 1 = R$ 5,7035", "R$ 570,35"); running text names the currencies
// ("o dólar", "o real").

import { CURRENCY_MAP } from "./currencies.ts"
import { formatFxRate, formatMoney } from "./format.ts"
import { pairSignificantDigits } from "./ecb.ts"
import { signedPercent } from "./chart.ts"
import type { ChartPeriod, ChartSampling } from "./history.ts"
import type { TwoDatesPoint } from "./pilot-format.ts"
import type { LinkDates, EarlyDates } from "./share-state.ts"
import { ptNumber, ptMoney, ptPercent, ptDateLong, ptMonthYear } from "./format-pt.ts"

// Saved values on screen because a check for newer data failed.
export const PT_SAVED_DATA = "Não foi possível obter dados novos; são mostrados os valores salvos."

// Names in running Portuguese text: "o dólar", "o euro", "o real".
const NAME_PT: Record<string, string> = { USD: "dólar", EUR: "euro", BRL: "real" }
export function ptCurrencyName(code: string): string {
  return NAME_PT[code] ?? code
}

// Chart tabs, written out: the tabs scroll sideways on narrow screens.
export const PT_PERIOD_SHORT: Record<string, string> = { "1m": "1 mês", "3m": "3 meses", "6m": "6 meses", "1y": "1 ano", "3y": "3 anos", "5y": "5 anos", "10y": "10 anos" }

const SAMPLING_PT: Record<ChartSampling, (n: string) => string> = {
  daily: (n) => `${n} observações diárias`,
  "every-2nd-business-day": (n) => `${n} observações, uma a cada dois dias úteis`,
  "every-3rd-business-day": (n) => `${n} observações, uma a cada três dias úteis`,
  weekly: (n) => `${n} observações semanais`,
  monthly: (n) => `${n} observações mensais`,
}

// Same facts as observationSentence (history.ts), from the period's own data.
export function ptObservationSentence(p: Pick<ChartPeriod, "sampling" | "observations">): string {
  return `A linha usa ${SAMPLING_PT[p.sampling](ptNumber(p.observations.toLocaleString("en-US")))}. A mínima e a máxima são os valores extremos das taxas de referência diárias do período, não níveis intradiários.`
}

const WEEKDAYS_PT = ["domingo", "segunda-feira", "terça-feira", "quarta-feira", "quinta-feira", "sexta-feira", "sábado"]

// Same rule as usedDayNote (pilot-format.ts): only when the provider's business
// day differs from the date asked for.
export function ptUsedDayNote(requested: string, used: string | null): string | null {
  if (!used || used === requested) return null
  const dow = new Date(`${requested}T00:00:00Z`).getUTCDay()
  const why = dow === 0 || dow === 6 ? `caiu em um ${WEEKDAYS_PT[dow]}` : "foi um dia sem publicação do BCE (feriado)"
  return `O dia ${ptDateLong(requested)} ${why}; por isso é usada a última publicação anterior, de ${ptDateLong(used)}.`
}

// "US$ 100 equivaliam a R$ 189,45 em 2 de janeiro de 2008 e a R$ 570,35 em
//  5 de dezembro de 2026 (taxas de referência do BCE)." Same rounding as
// twoDatesSentence: the target's own decimals, the amount up to the base's.
export function ptTwoDatesSentence(amount: number, base: string, target: string, first: TwoDatesPoint, second: TwoDatesPoint): string {
  const dec = CURRENCY_MAP[target]?.decimals ?? 2
  const amountText = ptMoney(amount.toLocaleString("en-US", { maximumFractionDigits: CURRENCY_MAP[base]?.decimals ?? 2 }), base)
  return `${amountText} equivaliam a ${ptMoney(formatMoney(first.value, dec), target)} em ${ptDateLong(first.date)} e a ${ptMoney(formatMoney(second.value, dec), target)} em ${ptDateLong(second.date)} (taxas de referência do BCE).`
}

// Same content as chartAriaLabel (chart.ts).
export function ptChartAriaLabel(base: string, target: string, p: Pick<ChartPeriod, "points" | "changePct" | "start" | "end">): string {
  const pair = `${base}/${target}`
  const first = p.points[0]
  const last = p.points.at(-1)
  if (!first || !last) return `${pair}: sem dados para este período`
  const from = p.start ?? first
  const to = p.end ?? last
  const sig = pairSignificantDigits(base, target)
  const verb = to.rate > from.rate ? "subiu" : to.rate < from.rate ? "caiu" : "não mudou"
  const change = p.changePct !== null ? `; variação de ${ptPercent(signedPercent(p.changePct))}` : ""
  return `${pair} ${verb} de ${ptNumber(formatFxRate(from.rate, sig))} para ${ptNumber(formatFxRate(to.rate, sig))} entre ${ptMonthYear(from.date)} e ${ptMonthYear(to.date)}${change}`
}

// "US$ 1 = R$ 5,7035" — the rate line, ECB significant digits.
export function ptRateLabel(base: string, target: string, rate: number): string {
  return `${ptMoney("1", base)} = ${ptMoney(formatFxRate(rate, pairSignificantDigits(base, target)), target)}`
}

// Same cases as sharedLinkNote (share-state.ts).
const SHARE_FIELD_PT: Record<string, string> = { amount: "valor", period: "período", from: "primeira data", to: "segunda data" }
// Why a Turkish lira date before 2005 is not offered (task D1-4).
export const PT_LIRA_DATA = "Os dados da lira turca cobrem o período posterior à troca de moeda de 1º de janeiro de 2005."
export function ptSharedLinkNote(dates: LinkDates, ignored: readonly string[], present: number, early: EarlyDates | null = null): string {
  const before = early && early.fields.length ? ` ${early.lira ? PT_LIRA_DATA : `Os dados deste par começam em ${ptDateLong(early.firstDay)}.`} A data anterior do link não foi usada.` : ""
  if (present > 0 && ignored.length + (early?.fields.length ?? 0) === present) return "As configurações deste link não eram válidas; a página foi aberta com as configurações padrão." + before
  const base =
    dates.from && dates.to
      ? "Aberto a partir de um link compartilhado: as duas datas são fixas; os dois valores são as taxas de referência do BCE desses dias e não mudam."
      : dates.from
        ? "Aberto a partir de um link compartilhado. O link não fixa a segunda data: ela é a padrão da página, a taxa de referência do BCE de hoje, então o segundo valor pode ser diferente do que viu quem enviou o link."
        : dates.to
          ? "Aberto a partir de um link compartilhado. O link não fixa a primeira data: ela é a padrão da página e muda com a data de hoje, então o primeiro valor pode ser diferente do que viu quem enviou o link."
          : "Aberto a partir de um link compartilhado sem datas: as duas datas são as padrão da página e mudam com a data de hoje, então os valores podem ser diferentes dos que viu quem enviou o link."
  return (ignored.length ? `${base} As partes inválidas do link foram ignoradas (${ignored.map((f) => SHARE_FIELD_PT[f] ?? f).join(", ")}).` : base) + before
}
