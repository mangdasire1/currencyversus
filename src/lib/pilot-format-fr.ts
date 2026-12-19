// French text for the pair layout's components (task C7-3): the French
// counterparts of the English sentences in pilot-format.ts, history.ts and
// chart.ts. Pure — tested in ui-fr.test.ts. Every figure goes through
// format-fr.ts, rounded by the same English formatters.
//
// Figures: the euro by its sign after the number, other currencies by ISO
// code ("1 € = 1,1634 USD", "116,34 USD"). French spacing: a no-break space
// (U+00A0) before ":", ";", "?" and "!" (verify-i18n checks the French
// pages for it), and the typographic apostrophe "’".

import { CURRENCY_MAP } from "./currencies.ts"
import { formatFxRate, formatMoney } from "./format.ts"
import { pairSignificantDigits } from "./ecb.ts"
import { signedPercent } from "./chart.ts"
import type { ChartPeriod, ChartSampling } from "./history.ts"
import type { TwoDatesPoint } from "./pilot-format.ts"
import type { LinkDates, EarlyDates } from "./share-state.ts"
import { frNumber, frMoney, frPercent, frDateLong, frMonthYear } from "./format-fr.ts"

// Saved values on screen because a check for newer data failed.
export const FR_SAVED_DATA = "Impossible d’obtenir des données récentes ; les valeurs enregistrées sont affichées."

// Chart tabs, written out: the tabs scroll sideways on narrow screens.
export const FR_PERIOD_SHORT: Record<string, string> = { "1m": "1 mois", "3m": "3 mois", "6m": "6 mois", "1y": "1 an", "3y": "3 ans", "5y": "5 ans", "10y": "10 ans" }

const SAMPLING_FR: Record<ChartSampling, (n: string) => string> = {
  daily: (n) => `${n} observations quotidiennes`,
  "every-2nd-business-day": (n) => `${n} observations, une tous les deux jours ouvrés`,
  "every-3rd-business-day": (n) => `${n} observations, une tous les trois jours ouvrés`,
  weekly: (n) => `${n} observations hebdomadaires`,
  monthly: (n) => `${n} observations mensuelles`,
}

// Same facts as observationSentence (history.ts), from the period's own data.
export function frObservationSentence(p: Pick<ChartPeriod, "sampling" | "observations">): string {
  return `La courbe utilise ${SAMPLING_FR[p.sampling](frNumber(p.observations.toLocaleString("en-US")))}. Le plus bas et le plus haut sont les extrêmes des cours de référence quotidiens de la période, pas des niveaux atteints en cours de séance.`
}

const WEEKDAYS_FR = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"]

// Same rule as usedDayNote (pilot-format.ts): only when the provider's business
// day differs from the date asked for.
export function frUsedDayNote(requested: string, used: string | null): string | null {
  if (!used || used === requested) return null
  const dow = new Date(`${requested}T00:00:00Z`).getUTCDay()
  const why = dow === 0 || dow === 6 ? `tombait un ${WEEKDAYS_FR[dow]}` : "était un jour sans publication de la BCE (jour férié)"
  return `Le ${frDateLong(requested)} ${why} ; c’est donc la dernière publication antérieure, celle du ${frDateLong(used)}, qui est utilisée.`
}

// "100 € valaient 108,45 USD le 2 janvier 2008 et 116,34 USD le 5 décembre
//  2026 (cours de référence de la BCE)." Same rounding as twoDatesSentence:
// the target's own decimals, the amount up to the base's.
export function frTwoDatesSentence(amount: number, base: string, target: string, first: TwoDatesPoint, second: TwoDatesPoint): string {
  const dec = CURRENCY_MAP[target]?.decimals ?? 2
  const amountText = frMoney(amount.toLocaleString("en-US", { maximumFractionDigits: CURRENCY_MAP[base]?.decimals ?? 2 }), base)
  return `${amountText} valaient ${frMoney(formatMoney(first.value, dec), target)} le ${frDateLong(first.date)} et ${frMoney(formatMoney(second.value, dec), target)} le ${frDateLong(second.date)} (cours de référence de la BCE).`
}

// Same content as chartAriaLabel (chart.ts).
export function frChartAriaLabel(base: string, target: string, p: Pick<ChartPeriod, "points" | "changePct" | "start" | "end">): string {
  const pair = `${base}/${target}`
  const first = p.points[0]
  const last = p.points.at(-1)
  if (!first || !last) return `${pair} : pas de données pour cette période`
  const from = p.start ?? first
  const to = p.end ?? last
  const sig = pairSignificantDigits(base, target)
  const a = frNumber(formatFxRate(from.rate, sig))
  const b = frNumber(formatFxRate(to.rate, sig))
  const moved = to.rate > from.rate ? `est monté de ${a} à ${b}` : to.rate < from.rate ? `est descendu de ${a} à ${b}` : `est resté à ${a}`
  const change = p.changePct !== null ? ` ; variation de ${frPercent(signedPercent(p.changePct))}` : ""
  return `${pair} ${moved} entre ${frMonthYear(from.date)} et ${frMonthYear(to.date)}${change}`
}

// "1 € = 1,1634 USD" — the rate line, ECB significant digits.
export function frRateLabel(base: string, target: string, rate: number): string {
  return `${frMoney("1", base)} = ${frMoney(formatFxRate(rate, pairSignificantDigits(base, target)), target)}`
}

// Same cases as sharedLinkNote (share-state.ts).
const SHARE_FIELD_FR: Record<string, string> = { amount: "montant", period: "période", from: "première date", to: "deuxième date" }
// Why a Turkish lira date before 2005 is not offered (task D1-4).
export const FR_LIRA_DATA = "Les données de la livre turque couvrent la période qui suit le changement de monnaie du 1er janvier 2005."
export function frSharedLinkNote(dates: LinkDates, ignored: readonly string[], present: number, early: EarlyDates | null = null): string {
  const before = early && early.fields.length ? ` ${early.lira ? FR_LIRA_DATA : `Les données de cette paire commencent le ${frDateLong(early.firstDay)}.`} La date antérieure du lien n’a pas été utilisée.` : ""
  if (present > 0 && ignored.length + (early?.fields.length ?? 0) === present) return "Les réglages de ce lien n’étaient pas valides ; la page s’est ouverte avec les réglages par défaut." + before
  const base =
    dates.from && dates.to
      ? "Ouvert depuis un lien partagé : les deux dates sont fixées ; les deux valeurs sont les cours de référence de la BCE de ces jours-là et ne changent pas."
      : dates.from
        ? "Ouvert depuis un lien partagé. Le lien ne fixe pas la deuxième date : c’est celle de la page par défaut, le cours de référence de la BCE du jour ; la deuxième valeur peut donc différer de celle qu’a vue la personne qui a envoyé le lien."
        : dates.to
          ? "Ouvert depuis un lien partagé. Le lien ne fixe pas la première date : c’est celle de la page par défaut, qui change avec la date du jour ; la première valeur peut donc différer de celle qu’a vue la personne qui a envoyé le lien."
          : "Ouvert depuis un lien partagé sans dates : les deux dates sont celles de la page par défaut et changent avec la date du jour ; les valeurs peuvent donc différer de celles qu’a vues la personne qui a envoyé le lien."
  return (ignored.length ? `${base} Les parties non valides du lien ont été ignorées (${ignored.map((f) => SHARE_FIELD_FR[f] ?? f).join(", ")}).` : base) + before
}
