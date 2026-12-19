// Turkish text of the shared page components (task C7-0; the words are task
// C3's). Imported only by the Turkish pages' own components, so English
// pages do not load it (scripts/verify-i18n.mjs). Pure — tested in
// pilot-format-tr.test.ts and ui-tr.test.ts.

import { GRAMS_PER_TROY_OUNCE, GRAMS_PER_AVOIRDUPOIS_OUNCE } from "./metal-units.ts"
import type { WeightUnit } from "./metal-units.ts"
import { trNumber, trMoney, trPercent, trDateShort, trDateLong, trCurrency } from "./format-tr.ts"
import { trAmountErrorMessage } from "./amount-tr.ts"
import { readAmount, amountInputText, groupedEnglish } from "./amount-input.ts"
import {
  trCurrencyName, TR_PERIOD_SHORT, trObservationSentence, trUsedDayNote, trChartAriaLabel, trTwoDatesSentence,
  trRateLabel, trSharedLinkNote, TR_LIRA_DATA, TR_SAVED_DATA,
} from "./pilot-format-tr.ts"
import { trHistoryTableText } from "./history-table-tr.ts"
import type { AmountReadText, ChartText, DirectionText, FxPageText, MetalConverterText, ParsedAmount, TwoDatesText } from "./ui-text.ts"

export const TR_DIRECTION: DirectionText = {
  percent: trPercent,
  kind: { up: "yükseliş", down: "düşüş", unchanged: "değişmedi" },
}

const cap = (s: string) => s.replace(/^./, (c) => c.toLocaleUpperCase("tr"))
const day = (iso: string) => trDateShort(iso) ?? iso

// the page's number format (amount-input.ts, task D1-2): what was read, the
// other reading of "1,000" / "1.000", a suggestion for another format
function parse(raw: string): ParsedAmount {
  const p = readAmount(raw, "comma", trNumber)
  return p.ok ? p : { ok: false, error: trAmountErrorMessage(p.reason, p.suggestion) }
}

// under the amount field: what the page read (task D1-2)
const AMOUNT_READ: AmountReadText = {
  read: (canonical, code) => `= ${trMoney(groupedEnglish(canonical), code)}`,
  which: "Hangi tutarı kastettiniz?",
  option: (canonical, code) => trMoney(groupedEnglish(canonical), code),
}

export const TR_CHART: ChartText = {
  number: trNumber,
  day,
  heading: (base, target) => `${cap(trCurrencyName(base))}/${trCurrencyName(target)} kurunun seyri`,
  periodsLabel: "Grafik dönemi",
  tabsOneRow: "sm:@min-[32rem]:flex sm:@min-[32rem]:w-max sm:@min-[32rem]:gap-1.5", // the row: 495 px
  period: (key) => TR_PERIOD_SHORT[key],
  ariaLabel: trChartAriaLabel,
  change: "Değişim",
  low: "En düşük",
  high: "En yüksek",
  coverage: (d) => `Veri yalnızca ${d} tarihinden itibaren`,
  observation: trObservationSentence,
  usedDay: trUsedDayNote,
  direction: TR_DIRECTION,
  lag: (end, rate) => `Grafiğin son günü: ${end} · Güncel kur: ${rate}`,
}

export const TR_TWO_DATES: TwoDatesText = {
  heading: "Aynı tutar, iki tarih",
  amountLabel: (base) => `Tutar (${trCurrencyName(base)})`,
  parseAmount: parse,
  amountRead: AMOUNT_READ,
  loadError: "Bu tarihin kuru yüklenemedi. Lütfen tekrar deneyin.",
  money: trMoney,
  day,
  firstDate: "Birinci tarih",
  secondDate: "İkinci tarih",
  range: (from, to) => `${trDateLong(from)} ile ${trDateLong(to)} arasında bir tarih seçin.`,
  todayHint: "Bugün: en son ECB referans kuru.",
  backToToday: "Bugüne dön",
  onDay: (d) => d,
  today: (ecbDay) => `Bugün${ecbDay ? ` (ECB ${ecbDay})` : ""}`,
  usedDay: trUsedDayNote,
  sentence: trTwoDatesSentence,
  copy: "Cümleyi kopyala",
  copied: "Kopyalandı.",
  copyFailed: "Kopyalanamadı; cümleyi seçip kopyalayabilirsiniz.",
  share: "Bu karşılaştırmayı paylaş",
  linkCopiedToday: "Bağlantı kopyalandı. Bağlantı tarih taşımıyor: sayfanın varsayılan tarihleriyle açılır; bunlar bugüne göre değişir.",
  linkCopiedFixed: "Bağlantı kopyalandı. İki tarih de bağlantıda sabit.",
  defaultDate: "Varsayılan (bugüne göre değişir)",
  includeAmount: "Tutarı dahil et",
  liraData: TR_LIRA_DATA,
  shareFailed: "Kopyalanamadı; bağlantı adres çubuğunda.",
  notAReturn: "Bu, iki tarihteki döviz kurlarını karşılaştırır. Bir yatırım getirisi değildir: enflasyonu, kazanılan faizi ve hiçbir masrafı hesaba katmaz.",
}

// Unit names: control label; singular and plural are the same in Turkish.
const UNIT: Record<WeightUnit, string> = { ozt: "troy ons", g: "gram", kg: "kg", oz: `ons (${trNumber(GRAMS_PER_AVOIRDUPOIS_OUNCE.toFixed(2))} g)` }
const UNIT_NAME: Record<WeightUnit, string> = { ozt: "troy ons", g: "gram", kg: "kilogram", oz: "avoirdupois ons" }

export const TR_METAL_CONVERTER: MetalConverterText = {
  parseAmount: parse,
  amountRead: AMOUNT_READ,
  weightAmount: (c, unit) => `${trNumber(groupedEnglish(c))} ${UNIT_NAME[unit]}`,
  number: trNumber,
  currency: trCurrency,
  heading: (metal, quote) => `Ağırlığa göre ${metal.toLocaleLowerCase("tr")} değeri (${quote})`,
  unitLegend: "Birim",
  unitLabel: (u) => UNIT[u],
  weightLabel: (u) => `Ağırlık (${UNIT[u]})`,
  valueLabel: (q) => `Değer (${q})`,
  sentence: (w, _n, unit, metal, v, code) => `${w} ${UNIT_NAME[unit]} ${metal.toLocaleLowerCase("tr")} = ${v} ${trCurrency(code)}`,
  troyNote: `Troy ons (${trNumber(GRAMS_PER_TROY_OUNCE.toFixed(4))} g), değerli metallerin standart birimidir; gıdada kullanılan ${trNumber(GRAMS_PER_AVOIRDUPOIS_OUNCE.toFixed(2))} g'lık ons değildir.`,
  avoirdupoisNote: `Avoirdupois onsu (${trNumber(GRAMS_PER_AVOIRDUPOIS_OUNCE.toFixed(4))} g) seçtiniz; gıdada kullanılan ons budur.`,
  spotNote: null, // the Turkish gold pages put their own note right under the result
}

// The Turkish one-pair currency pages (TrFxPage → LocaleFxPage).
export const TR_FX: FxPageText = {
  converter: "Çevirici",
  amountLabel: (code) => `Tutar (${trCurrencyName(code)})`,
  parseAmount: parse,
  amountRead: AMOUNT_READ,
  amountInput: (canonical) => amountInputText(canonical, "comma"),
  swap: (to, from) => `Yönü değiştir: ${trCurrencyName(to)} → ${trCurrencyName(from)}`,
  name: trCurrencyName,
  money: trMoney,
  rateLabel: trRateLabel,
  aboutHeading: "Bu kur nedir?",
  rateDate: (d) => `Kur tarihi: ${d}`,
  sourceLine: (iso) => `ECB günlük referans kuru · ${iso ? trDateLong(iso) : "—"}`,
  compareLink: "İki tarihi karşılaştır",
  day: trDateShort,
  sharedLinkNote: trSharedLinkNote,
  saved: TR_SAVED_DATA,
  chart: TR_CHART,
  twoDates: TR_TWO_DATES,
  history: (base, target) => trHistoryTableText(base as "USD" | "EUR", target as "TRY"),
}
