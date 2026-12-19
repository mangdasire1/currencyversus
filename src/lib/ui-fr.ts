// French text of the shared page components (task C7-3). Imported only by
// the French pages' own components, so English, Turkish, Spanish and
// Portuguese pages do not load it (scripts/verify-i18n.mjs). Pure — tested
// in ui-fr.test.ts.
//
// One French for every reader, "vous" form; the euro by its sign after the
// figure, other currencies by ISO code ("1 € = 1,1634 USD"); the decimal
// comma and no-break spaces of format-fr.ts. Every text here is listed in the
// review packet (docs/review/fr.md).

import { GRAMS_PER_TROY_OUNCE, GRAMS_PER_AVOIRDUPOIS_OUNCE } from "./metal-units.ts"
import type { WeightUnit } from "./metal-units.ts"
import { FR_FORMAT, NBSP, frNumber, frMoney, frPercent, frDateShort, frDateLong } from "./format-fr.ts"
import { readAmount, amountInputText, groupedEnglish } from "./amount-input.ts"
import { frAmountErrorMessage } from "./amount-fr.ts"
import {
  FR_PERIOD_SHORT, frObservationSentence, frUsedDayNote, frChartAriaLabel, frTwoDatesSentence,
  frRateLabel, frSharedLinkNote, FR_LIRA_DATA, FR_SAVED_DATA,
} from "./pilot-format-fr.ts"
import { frHistoryTableText } from "./history-table-fr.ts"
import type { AmountReadText, ChartText, DirectionText, FxPageText, MetalConverterText, ParsedAmount, TwoDatesText } from "./ui-text.ts"

export const FR_DIRECTION: DirectionText = {
  percent: frPercent,
  kind: { up: "hausse", down: "baisse", unchanged: "inchangé" },
}

const day = (iso: string) => frDateShort(iso) ?? iso

// the page's number format (amount-input.ts, task D1-2): what was read, the
// other reading of "1,000" / "1.000", a suggestion for another format
function parse(raw: string): ParsedAmount {
  const p = readAmount(raw, "comma-space", frNumber)
  return p.ok ? p : { ok: false, error: frAmountErrorMessage(p.reason, p.suggestion) }
}

// under the amount field: what the page read (task D1-2)
const AMOUNT_READ: AmountReadText = {
  read: (canonical, code) => `= ${frMoney(groupedEnglish(canonical), code)}`,
  which: "Quel montant vouliez-vous saisir ?",
  option: (canonical, code) => frMoney(groupedEnglish(canonical), code),
}

export const FR_CHART: ChartText = {
  number: frNumber,
  day,
  heading: (base, target) => `Évolution du cours ${base}/${target}`,
  periodsLabel: "Période du graphique",
  tabsOneRow: "sm:@min-[35rem]:flex sm:@min-[35rem]:w-max sm:@min-[35rem]:gap-1.5", // the row: 537 px
  period: (key) => FR_PERIOD_SHORT[key],
  ariaLabel: frChartAriaLabel,
  change: "Variation",
  low: "Plus bas",
  high: "Plus haut",
  coverage: (d) => `Données disponibles seulement depuis le ${d}`,
  observation: frObservationSentence,
  usedDay: frUsedDayNote,
  direction: FR_DIRECTION,
  lag: (end, rate) => `Graphique jusqu’au ${end} · Cours actuel : ${rate}`,
}

export const FR_TWO_DATES: TwoDatesText = {
  heading: "Le même montant à deux dates",
  amountLabel: (base) => `Montant (${base})`,
  parseAmount: parse,
  amountRead: AMOUNT_READ,
  loadError: "Impossible de charger le cours de cette date. Veuillez réessayer.",
  money: frMoney,
  day,
  firstDate: "Première date",
  secondDate: "Deuxième date",
  range: (from, to) => `Choisissez une date entre le ${frDateLong(from)} et le ${frDateLong(to)}.`,
  todayHint: "Aujourd’hui : le cours de référence de la BCE le plus récent.",
  backToToday: "Revenir à aujourd’hui",
  onDay: (d) => d,
  today: (ecbDay) => `Aujourd’hui${ecbDay ? ` (BCE ${ecbDay})` : ""}`,
  usedDay: frUsedDayNote,
  sentence: frTwoDatesSentence,
  copy: "Copier la phrase",
  copied: "Copié.",
  copyFailed: "Impossible de copier ; vous pouvez sélectionner la phrase et la copier.",
  share: "Partager cette comparaison",
  linkCopiedToday: "Lien copié. Il ne contient pas de dates : il s’ouvrira avec les dates par défaut de la page, qui changent avec la date du jour.",
  linkCopiedFixed: "Lien copié. Les deux dates sont fixées dans le lien.",
  defaultDate: "Par défaut (change avec la date du jour)",
  includeAmount: "Inclure le montant",
  liraData: FR_LIRA_DATA,
  shareFailed: "Impossible de copier ; le lien figure dans la barre d’adresse.",
  notAReturn: "Cette comparaison porte sur les cours de change de deux dates. Ce n’est pas un rendement d’investissement : elle ne tient compte ni de l’inflation, ni des intérêts, ni d’aucun frais.",
}

// Unit names: control label; in the sentence, singular below 2 ("1,5 gramme"),
// as French writes it.
const UNIT: Record<WeightUnit, string> = { ozt: "once troy", g: "gramme", kg: "kg", oz: `once (${frNumber(GRAMS_PER_AVOIRDUPOIS_OUNCE.toFixed(2))} g)` }
const UNIT_ONE: Record<WeightUnit, string> = { ozt: "once troy", g: "gramme", kg: "kilogramme", oz: "once avoirdupois" }
const UNIT_MANY: Record<WeightUnit, string> = { ozt: "onces troy", g: "grammes", kg: "kilogrammes", oz: "onces avoirdupois" }

export const FR_METAL_CONVERTER: MetalConverterText = {
  parseAmount: parse,
  amountRead: AMOUNT_READ,
  weightAmount: (c, unit) => `${frNumber(groupedEnglish(c))}${NBSP}${Number(c) < 2 ? UNIT_ONE[unit] : UNIT_MANY[unit]}`,
  number: frNumber,
  currency: FR_FORMAT.currency,
  heading: (metal, quote) => `Valeur de l’${metal.toLowerCase()} selon le poids (${quote})`,
  unitLegend: "Unité",
  unitLabel: (u) => UNIT[u],
  weightLabel: (u) => `Poids (${UNIT[u]})`,
  valueLabel: (q) => `Valeur (${q})`,
  // "1 once troy d’or = 3 513,7 €": the value with its sign after it
  sentence: (w, n, unit, metal, v, code) => `${w} ${n < 2 ? UNIT_ONE[unit] : UNIT_MANY[unit]} d’${metal.toLowerCase()} = ${v}${NBSP}${FR_FORMAT.currency(code)}`,
  troyNote: `L’once troy (${frNumber(GRAMS_PER_TROY_OUNCE.toFixed(4))} g) est l’unité de référence des métaux précieux ; ce n’est pas l’once de ${frNumber(GRAMS_PER_AVOIRDUPOIS_OUNCE.toFixed(2))} g utilisée pour les denrées alimentaires.`,
  avoirdupoisNote: `Vous avez choisi l’once avoirdupois (${frNumber(GRAMS_PER_AVOIRDUPOIS_OUNCE.toFixed(4))} g), celle des denrées alimentaires.`,
  spotNote: null, // the French gold page puts its own note right under the result
}

// The French one-pair currency pages (FrFxPage → LocaleFxPage).
export const FR_FX: FxPageText = {
  converter: "Convertisseur",
  amountLabel: (code) => `Montant (${code})`,
  parseAmount: parse,
  amountRead: AMOUNT_READ,
  amountInput: (canonical) => amountInputText(canonical, "comma-space"),
  swap: (to, from) => `Inverser le sens : ${to} → ${from}`,
  name: FR_FORMAT.currency, // "100 € =", "100 USD ="
  money: frMoney,
  rateLabel: frRateLabel,
  aboutHeading: "Qu’est-ce que ce cours ?",
  rateDate: (d) => `Date du cours : ${d}`,
  sourceLine: (iso) => `Cours de référence de la BCE · ${iso ? frDateLong(iso) : "—"}`,
  compareLink: "Comparer deux dates",
  day: frDateShort,
  sharedLinkNote: frSharedLinkNote,
  saved: FR_SAVED_DATA,
  chart: FR_CHART,
  twoDates: FR_TWO_DATES,
  history: frHistoryTableText,
}
