// Content of the per-page share image (package B6). Pure — tested in
// og-card.test.ts; drawn by src/lib/share-image.tsx.
//
// What a card says, and only that:
// - the pair's name and codes; for currency pairs the 10-year line and its
//   change, for metal pages the price per troy ounce;
// - the data date (ECB reference rate date; the metal provider's time);
// - the source and the site name.
// No headline that reads like an investment result: the change is labelled
// as a change in the exchange rate over the period, with sign and arrow in
// the site's neutral direction colours (amber up, teal down), never
// green/red, and no arrow when it rounds to 0.00%.
// Text is plain ASCII: the image font has no "▲▼₺" glyphs, and a missing
// glyph would make the renderer fetch a font during the build.

import { CURRENCIES } from "./currencies.ts"
import { METALS } from "./metals.ts"
import { directionOf } from "./chart.ts"
import { chartGeometry } from "./chart.ts"
import type { ChartBox } from "./chart.ts"
import type { ChartPeriod } from "./history.ts"
import { trPercent, trMonthYear, trDateShort, trUtcTime } from "./format-tr.ts"
import { trCurrencyName, trRateLabel } from "./pilot-format-tr.ts"
import { ES_FORMAT, esMonthYear, esDateShort, esUtcTime } from "./format-es.ts"
import { esPilotText } from "./pilot-format-es.ts"
import type { LocaleFormat } from "./locale-format.ts"
import { ptPercent, ptMonthYear, ptDateShort, ptUtcTime } from "./format-pt.ts"
import { ptRateLabel } from "./pilot-format-pt.ts"
import { frPercent, frMonthYear, frDateShort, frUtcTime } from "./format-fr.ts"
import { frRateLabel } from "./pilot-format-fr.ts"

export const OG_SIZE = { width: 1200, height: 630 }
export const OG_CHART_BOX: ChartBox = { width: 1040, height: 220, padTop: 8, padBottom: 8 }

const NAME: Record<string, string> = Object.fromEntries(CURRENCIES.map((c) => [c.code, c.name]))
const METAL: Record<string, string> = Object.fromEntries(METALS.map((m) => [m.code, m.name]))

export interface OgCard {
  eyebrow: string // "Exchange rate" / "Metal price"
  title: string // "US Dollar to Turkish Lira"
  codes: string // "USD / TRY"
  figure: string | null // "1 USD = 50.572 TRY"
  change: { text: string; kind: "up" | "down" | "unchanged"; label: string } | null
  path: string | null // SVG path of the 10-year line in OG_CHART_BOX
  range: string | null // "2016-11 to 2026-11"
  dataLines: string[] // ["ECB reference rate of 2026-11-20"], one fact per line
  source: string // "Source: European Central Bank via Frankfurter API"
  alt: string
  date: string | null // data date, YYYY-MM-DD: the ECB rate date; the metal provider's UTC day
}

const ascii = (s: string) => s.replace(/[^\x20-\x7E]/g, "")

// `heading`: the page's H1 where the title test gives it another (task C1)
export function currencyCard(base: string, target: string, rateLabel: string | null, ecbDate: string | null, tenYear: ChartPeriod | null, heading?: string): OgCard {
  const title = heading ?? `${NAME[base]} to ${NAME[target]}`
  const d = tenYear?.changePct != null ? directionOf(tenYear.changePct) : null
  const path = tenYear && tenYear.points.length > 1 ? chartGeometry(tenYear.points, OG_CHART_BOX).path : null
  const first = tenYear?.points[0]?.date
  const last = tenYear?.points.at(-1)?.date
  const card: OgCard = {
    eyebrow: "Exchange rate",
    title,
    codes: `${base} / ${target}`,
    figure: rateLabel,
    change: d ? { text: d.text, kind: d.kind, label: `Change in the ${base}/${target} rate over 10 years` } : null,
    path,
    range: first && last ? `${first.slice(0, 7)} to ${last.slice(0, 7)}` : null,
    dataLines: [ecbDate ? `ECB reference rate of ${ecbDate}` : "ECB reference rate"],
    source: "Source: European Central Bank via Frankfurter API",
    alt: `${title} (${base}/${target}): ${rateLabel ?? "exchange rate"}${d ? `, ${d.text} over 10 years` : ""}${ecbDate ? `, ECB reference rate of ${ecbDate}` : ""}. CurrencyVersus`,
    date: ecbDate,
  }
  return asciiCard(card)
}

export function metalCard(metal: string, quote: string, priceLabel: string | null, priceTime: string | null, fxDate: string | null): OgCard {
  const isRatio = quote === "XAG"
  const title = isRatio ? "Gold/silver ratio" : `${METAL[metal]} price in ${NAME[quote]}`
  const time = priceTime ? `${priceTime.slice(0, 10)} ${priceTime.slice(11, 16)} UTC` : null
  const card: OgCard = {
    eyebrow: "Metal price",
    title,
    codes: isRatio ? "XAU / XAG" : `${metal} / ${quote}`,
    figure: priceLabel,
    change: null,
    path: null,
    range: null,
    dataLines: [time ? `Price time ${time} (provider)` : "Spot price", fxDate && quote !== "USD" && !isRatio ? `Converted at the ECB reference rate of ${fxDate}` : null].filter((x): x is string => x !== null),
    source: quote === "USD" || isRatio ? "Source: gold-api.com" : "Sources: gold-api.com, European Central Bank via Frankfurter API",
    alt: `${title}: ${priceLabel ?? "spot price per troy ounce"}${time ? `, provider time ${time}` : ""}. CurrencyVersus`,
    date: priceTime ? priceTime.slice(0, 10) : null,
  }
  return asciiCard(card)
}

// File name the page's download link offers: the page and the image's data
// date, e.g. "usd-vs-try-2026-11-21.png" ("usd-vs-try.png" without a date).
export function shareDownloadName(slug: string, date: string | null): string {
  return date !== null && /^\d{4}-\d{2}-\d{2}$/.test(date) ? `${slug}-${date}.png` : `${slug}.png`
}

function asciiCard(c: OgCard): OgCard {
  return {
    ...c,
    title: ascii(c.title),
    figure: c.figure === null ? null : ascii(c.figure),
    dataLines: c.dataLines.map((l) => ascii(l).replace(/ {2,}/g, " ")),
    change: c.change ? { ...c.change, text: ascii(c.change.text) } : null,
  }
}

// By-year pages (task C2): the year-end line, the years it covers, the date of
// its last point and the source. No figure and no change: the image does not
// pick one year's number out of the table.
export interface YearEndLine {
  points: { date: string; rate: number }[] // one per year, oldest first
  firstYear: number
  lastYear: number
  latestDate: string // the last point: the latest ECB rate
}

export function yearlyCard(base: string, target: string, line: YearEndLine, heading?: string): OgCard {
  const title = heading ?? `${NAME[base]} to ${NAME[target]} by year`
  const path = line.points.length > 1 ? chartGeometry(line.points, OG_CHART_BOX).path : null
  const card: OgCard = {
    eyebrow: "Exchange rate by year",
    title,
    codes: `${base} / ${target}`,
    figure: null,
    change: null,
    path,
    range: `${line.firstYear} to ${line.lastYear}`,
    dataLines: [`Year-end ECB reference rates; latest rate of ${line.latestDate}`],
    source: "Source: European Central Bank via Frankfurter API",
    alt: `${title} (${base}/${target}): year-end ECB reference rates from ${line.firstYear} to ${line.lastYear}, latest rate of ${line.latestDate}. CurrencyVersus`,
    date: line.latestDate,
  }
  return asciiCard(card)
}

export function trYearlyCard(base: string, target: string, line: YearEndLine, heading?: string): OgCard {
  const pair = `${trCurrencyName(base)}/${trCurrencyName(target)}`
  const title = heading ?? `Yıllara göre ${pair}`
  return {
    eyebrow: "Yıllara göre döviz kuru",
    title,
    codes: `${base} / ${target}`,
    figure: null,
    change: null,
    path: line.points.length > 1 ? chartGeometry(line.points, OG_CHART_BOX).path : null,
    range: `${line.firstYear} – ${line.lastYear}`,
    dataLines: [`Yıl sonu ECB referans kurları; son kur ${trDateShort(line.latestDate)}`],
    source: "Kaynak: Avrupa Merkez Bankası (Frankfurter API üzerinden)",
    alt: `${title} (${base}/${target}): ${line.firstYear}–${line.lastYear} yıl sonu ECB referans kurları, son kur ${trDateShort(line.latestDate)}. CurrencyVersus`,
    date: line.latestDate,
  }
}

// ---- Turkish pilot pages (task C3-4) -------------------------------------
// Same layout and rules as the English cards; Turkish text and formats
// (format-tr.ts, pilot-format-tr.ts). Not filtered to ASCII: every character
// must be in the image font instead (glyphs.ts; checked before drawing, the
// build fails on a missing glyph rather than fetching a font).

export function trCurrencyCard(base: string, target: string, rate: number | null, ecbDate: string | null, tenYear: ChartPeriod | null): OgCard {
  const pair = `${trCurrencyName(base)}/${trCurrencyName(target)}`
  const title = `${capitalTr(trCurrencyName(base))} / ${trCurrencyName(target)}`
  const d = tenYear?.changePct != null ? directionOf(tenYear.changePct) : null
  const path = tenYear && tenYear.points.length > 1 ? chartGeometry(tenYear.points, OG_CHART_BOX).path : null
  const first = tenYear?.points[0]?.date
  const last = tenYear?.points.at(-1)?.date
  const figure = rate !== null ? trRateLabel(base, target, rate) : null
  const change = d ? trPercent(d.text) : null
  return {
    eyebrow: "Döviz kuru",
    title,
    codes: `${base} / ${target}`,
    figure,
    change: d ? { text: change!, kind: d.kind, label: `${pair} kurunun 10 yıldaki değişimi` } : null,
    path,
    range: first && last ? `${trMonthYear(first)} – ${trMonthYear(last)}` : null,
    dataLines: [ecbDate ? `ECB referans kuru, ${trDateShort(ecbDate)}` : "ECB referans kuru"],
    source: "Kaynak: Avrupa Merkez Bankası (Frankfurter API üzerinden)",
    alt: `${title} (${base}/${target}): ${figure ?? "döviz kuru"}${change ? `, 10 yılda ${change}` : ""}${ecbDate ? `, ECB referans kuru ${trDateShort(ecbDate)}` : ""}. CurrencyVersus`,
    date: ecbDate,
  }
}

// Gram gold in TL, ounce gold in USD: figure as the page's converter shows it.
export function trGoldCard(kind: "gram" | "ons", figure: string | null, priceTime: string | null, fxDate: string | null): OgCard {
  const title = kind === "gram" ? "Gram altın" : "Ons altın"
  const time = trUtcTime(priceTime)
  return {
    eyebrow: kind === "gram" ? "Altın fiyatı (TL)" : "Altın fiyatı (dolar)",
    title,
    codes: kind === "gram" ? "XAU / TRY" : "XAU / USD",
    figure,
    change: null,
    path: null,
    range: null,
    dataLines: [time ? `Fiyat zamanı ${time} (sağlayıcı)` : "Spot fiyat", kind === "gram" && fxDate ? `ECB referans kuruyla çevrildi, ${trDateShort(fxDate)}` : null].filter((x): x is string => x !== null),
    source: kind === "gram" ? "Kaynaklar: gold-api.com, Avrupa Merkez Bankası" : "Kaynak: gold-api.com",
    alt: `${title}: ${figure ?? "spot fiyat"}${time ? `, sağlayıcı zamanı ${time}` : ""}. Spot fiyattan teorik değer, kuyumcu fiyatı değildir. CurrencyVersus`,
    date: priceTime ? priceTime.slice(0, 10) : null,
  }
}

// The Turkish home: the pages it lists, no figure.
export function trHomeCard(): OgCard {
  return {
    eyebrow: "Türkçe",
    title: "Dolar, euro ve altın",
    codes: "Dolar/TL · Euro/TL · Gram altın · Ons altın",
    figure: null,
    change: null,
    path: null,
    range: null,
    dataLines: ["Banka ya da kuyumcu fiyatı değildir"],
    source: "Kaynaklar: Avrupa Merkez Bankası, gold-api.com",
    alt: "Dolar/TL, Euro/TL, gram altın ve ons altın: Türkçe referans kur ve spot fiyat sayfaları. CurrencyVersus",
    date: null,
  }
}

// The method page: no figure, what the page is about.
export function trMethodCard(): OgCard {
  return {
    eyebrow: "Yöntem",
    title: "Kurlar ve fiyatlar nereden geliyor?",
    codes: "ECB referans kurları · gold-api.com spot fiyatları",
    figure: null,
    change: null,
    path: null,
    range: null,
    dataLines: ["Çapraz kur, troy ons, tarihsel veri, hata bildirimi"],
    source: "Banka kuru ve kuyumcu fiyatı neden farklı?",
    alt: "Yöntem: CurrencyVersus'taki kurlar ve altın fiyatları nereden geliyor ve nasıl hesaplanıyor. CurrencyVersus",
    date: null,
  }
}

// About and Privacy (task E1): no figure.
export function trAboutCard(): OgCard {
  return {
    eyebrow: "Hakkında",
    title: "CurrencyVersus ne yapar, ne yapmaz?",
    codes: "ECB referans kurları · gold-api.com spot fiyatları",
    figure: null,
    change: null,
    path: null,
    range: null,
    dataLines: ["Verilerin kaynağı, denetimler, kaynak kod, iletişim"],
    source: "Canlı kur değil, banka kuru değil",
    alt: "Hakkında: CurrencyVersus ne yapar, ne yapmaz; verilerin kaynağı, rakamların denetimi ve iletişim. CurrencyVersus",
    date: null,
  }
}

export function trPrivacyCard(): OgCard {
  return {
    eyebrow: "Gizlilik",
    title: "Tarayıcınız ne gönderir, ne saklar?",
    codes: "Üyelik yok · siteye ait çerez yok",
    figure: null,
    change: null,
    path: null,
    range: null,
    dataLines: ["Bağlanılan hizmetler, saklanan veriler, nasıl silinir"],
    source: "Barındırma ve ziyaret istatistikleri: Cloudflare",
    alt: "Gizlilik: CurrencyVersus'u kullanırken tarayıcınızın ne gönderdiği ve ne sakladığı. CurrencyVersus",
    date: null,
  }
}

const capitalTr = (s: string) => s.replace(/^./, (c) => c.toLocaleUpperCase("tr"))

// ---- Spanish pilot pages (task C7-1) -------------------------------------
// Same layout and rules as the Turkish cards; Spanish text and formats
// (format-es.ts, pilot-format-es.ts). Every character must be in the image
// font (glyphs.ts; checked before drawing).

const ES_TITLE: Record<string, string> = { EUR: "Euro", USD: "Dólar", MXN: "peso mexicano" }
const ES_TITLE_TARGET: Record<string, string> = { USD: "dólar", MXN: "peso mexicano" }

// f: the page's number format (ES_MX_FORMAT for the Mexico page, task D1-2)
export function esCurrencyCard(base: string, target: string, rate: number | null, ecbDate: string | null, tenYear: ChartPeriod | null, f: LocaleFormat = ES_FORMAT): OgCard {
  const title = `${ES_TITLE[base] ?? base} / ${ES_TITLE_TARGET[target] ?? target}`
  const d = tenYear?.changePct != null ? directionOf(tenYear.changePct) : null
  const path = tenYear && tenYear.points.length > 1 ? chartGeometry(tenYear.points, OG_CHART_BOX).path : null
  const first = tenYear?.points[0]?.date
  const last = tenYear?.points.at(-1)?.date
  const figure = rate !== null ? esPilotText(f).rateLabel(base, target, rate) : null
  const change = d ? f.percent(d.text) : null
  const fix = target === "MXN" ? "No es el tipo FIX del Banco de México" : null
  return {
    eyebrow: "Tipo de cambio",
    title,
    codes: `${base} / ${target}`,
    figure,
    change: d ? { text: change!, kind: d.kind, label: `Variación del ${base}/${target} en 10 años` } : null,
    path,
    range: first && last ? `${esMonthYear(first)} – ${esMonthYear(last)}` : null,
    dataLines: [ecbDate ? `Tipo de referencia del BCE, ${esDateShort(ecbDate)}` : "Tipo de referencia del BCE", fix].filter((x): x is string => x !== null),
    source: "Fuente: Banco Central Europeo (a través de Frankfurter API)",
    alt: `${title} (${base}/${target}): ${figure ?? "tipo de cambio"}${change ? `, ${change} en 10 años` : ""}${ecbDate ? `, tipo de referencia del BCE del ${esDateShort(ecbDate)}` : ""}${fix ? `. ${fix}` : ""}. CurrencyVersus`,
    date: ecbDate,
  }
}

// Gold per troy ounce in USD: figure as the page's converter shows it.
export function esGoldCard(figure: string | null, priceTime: string | null): OgCard {
  const time = esUtcTime(priceTime)
  return {
    eyebrow: "Precio del oro (USD)",
    title: "Precio del oro",
    codes: "XAU / USD",
    figure,
    change: null,
    path: null,
    range: null,
    dataLines: [time ? `Hora del precio ${time} (proveedor)` : "Precio al contado", "Valor teórico; no es precio de joyería ni de banco"],
    source: "Fuente: gold-api.com",
    alt: `Precio del oro: ${figure ?? "precio al contado"}${time ? `, hora del proveedor ${time}` : ""}. Valor teórico a partir del precio al contado; no es precio de joyería, de banco ni de un comerciante de metales. CurrencyVersus`,
    date: priceTime ? priceTime.slice(0, 10) : null,
  }
}

// The Spanish home: the pages it lists, no figure.
export function esHomeCard(): OgCard {
  return {
    eyebrow: "Español",
    title: "Euro, dólar y oro",
    codes: "Euro/dólar · Dólar/peso mexicano · Precio del oro",
    figure: null,
    change: null,
    path: null,
    range: null,
    dataLines: ["No son tipos de bancos ni precios de joyerías"],
    source: "Fuentes: Banco Central Europeo, gold-api.com",
    alt: "Euro/dólar, dólar/peso mexicano y precio del oro: páginas en español con tipos de referencia y precios al contado. CurrencyVersus",
    date: null,
  }
}

// The method page: no figure, what the page is about.
export function esMethodCard(): OgCard {
  return {
    eyebrow: "Método",
    title: "¿De dónde salen los tipos y los precios?",
    codes: "Tipos de referencia del BCE · precios al contado de gold-api.com",
    figure: null,
    change: null,
    path: null,
    range: null,
    dataLines: ["Tipos cruzados, onza troy, datos históricos, avisos de errores"],
    source: "¿Por qué difieren el tipo del banco y el precio de la joyería?",
    alt: "Método: de dónde salen y cómo se calculan los tipos de cambio y los precios del oro de CurrencyVersus. CurrencyVersus",
    date: null,
  }
}

export function esYearlyCard(base: string, target: string, name: string, line: YearEndLine): OgCard {
  const title = `${name.replace(/^./, (c) => c.toUpperCase())} por año`
  return {
    eyebrow: "Tipo de cambio por año",
    title,
    codes: `${base} / ${target}`,
    figure: null,
    change: null,
    path: line.points.length > 1 ? chartGeometry(line.points, OG_CHART_BOX).path : null,
    range: `${line.firstYear} – ${line.lastYear}`,
    dataLines: [`Tipos de referencia del BCE al cierre de cada año; último tipo ${esDateShort(line.latestDate)}`],
    source: "Fuente: Banco Central Europeo (a través de Frankfurter API)",
    alt: `${title} (${base}/${target}): tipos de referencia del BCE al cierre de cada año, ${line.firstYear}–${line.lastYear}, último tipo ${esDateShort(line.latestDate)}. CurrencyVersus`,
    date: line.latestDate,
  }
}

// ---- Portuguese pilot pages (task C7-2) ----------------------------------
// Same layout and rules as the Spanish cards; Portuguese text and formats
// (format-pt.ts, pilot-format-pt.ts). Every character must be in the image
// font (glyphs.ts; checked before drawing).

const PT_TITLE: Record<string, string> = { USD: "Dólar", EUR: "Euro" }
const PT_TARGET: Record<string, string> = { BRL: "real" }

export function ptCurrencyCard(base: string, target: string, rate: number | null, ecbDate: string | null, tenYear: ChartPeriod | null): OgCard {
  const title = `${PT_TITLE[base] ?? base} / ${PT_TARGET[target] ?? target}`
  const d = tenYear?.changePct != null ? directionOf(tenYear.changePct) : null
  const path = tenYear && tenYear.points.length > 1 ? chartGeometry(tenYear.points, OG_CHART_BOX).path : null
  const first = tenYear?.points[0]?.date
  const last = tenYear?.points.at(-1)?.date
  const figure = rate !== null ? ptRateLabel(base, target, rate) : null
  const change = d ? ptPercent(d.text) : null
  const ptax = target === "BRL" ? "Não é a PTAX do Banco Central do Brasil" : null
  return {
    eyebrow: "Taxa de câmbio",
    title,
    codes: `${base} / ${target}`,
    figure,
    change: d ? { text: change!, kind: d.kind, label: `Variação do ${base}/${target} em 10 anos` } : null,
    path,
    range: first && last ? `${ptMonthYear(first)} – ${ptMonthYear(last)}` : null,
    dataLines: [ecbDate ? `Taxa de referência do BCE, ${ptDateShort(ecbDate)}` : "Taxa de referência do BCE", ptax].filter((x): x is string => x !== null),
    source: "Fonte: Banco Central Europeu (via Frankfurter API)",
    alt: `${title} (${base}/${target}): ${figure ?? "taxa de câmbio"}${change ? `, ${change} em 10 anos` : ""}${ecbDate ? `, taxa de referência do BCE de ${ptDateShort(ecbDate)}` : ""}${ptax ? `. ${ptax}` : ""}. CurrencyVersus`,
    date: ecbDate,
  }
}

// Gold per gram in reais: figure as the page's converter shows it.
export function ptGoldCard(figure: string | null, priceTime: string | null, fxDate: string | null): OgCard {
  const time = ptUtcTime(priceTime)
  return {
    eyebrow: "Preço do ouro (R$)",
    title: "Preço do ouro",
    codes: "XAU / BRL",
    figure,
    change: null,
    path: null,
    range: null,
    dataLines: [
      time ? `Horário do preço ${time} (fornecedor)` : "Preço à vista",
      fxDate ? `Convertido pela taxa de referência do BCE de ${ptDateShort(fxDate)}` : null,
      "Valor teórico; não é preço de joalheria nem de banco",
    ].filter((x): x is string => x !== null),
    source: "Fontes: gold-api.com, Banco Central Europeu",
    alt: `Preço do ouro: ${figure ?? "preço à vista"}${time ? `, horário do fornecedor ${time}` : ""}. Valor teórico a partir do preço à vista; não é preço de joalheria, de banco nem de comerciante de metais. CurrencyVersus`,
    date: priceTime ? priceTime.slice(0, 10) : null,
  }
}

// The Portuguese home: the pages it lists, no figure.
export function ptHomeCard(): OgCard {
  return {
    eyebrow: "Português",
    title: "Dólar, euro e ouro",
    codes: "Dólar/real · Euro/real · Preço do ouro",
    figure: null,
    change: null,
    path: null,
    range: null,
    dataLines: ["Não são cotações de bancos nem preços de joalherias"],
    source: "Fontes: Banco Central Europeu, gold-api.com",
    alt: "Dólar/real, euro/real e preço do ouro: páginas em português com taxas de referência e preços à vista. CurrencyVersus",
    date: null,
  }
}

// The method page: no figure, what the page is about.
export function ptMethodCard(): OgCard {
  return {
    eyebrow: "Método",
    title: "De onde vêm as cotações e os preços?",
    codes: "Taxas de referência do BCE · preços à vista da gold-api.com",
    figure: null,
    change: null,
    path: null,
    range: null,
    dataLines: ["Taxas cruzadas, onça troy, dados históricos, aviso de erros"],
    source: "Por que a cotação do banco e o preço da joalheria são diferentes?",
    alt: "Método: de onde vêm e como são calculadas as taxas de câmbio e os preços do ouro do CurrencyVersus. CurrencyVersus",
    date: null,
  }
}

export function ptYearlyCard(base: string, target: string, name: string, line: YearEndLine): OgCard {
  const title = `${name.replace(/^./, (c) => c.toUpperCase())} por ano`
  return {
    eyebrow: "Taxa de câmbio por ano",
    title,
    codes: `${base} / ${target}`,
    figure: null,
    change: null,
    path: line.points.length > 1 ? chartGeometry(line.points, OG_CHART_BOX).path : null,
    range: `${line.firstYear} – ${line.lastYear}`,
    dataLines: [`Taxas de referência do BCE no fechamento de cada ano; última taxa ${ptDateShort(line.latestDate)}`, ...(target === "BRL" ? ["Não é a PTAX do Banco Central do Brasil"] : [])],
    source: "Fonte: Banco Central Europeu (via Frankfurter API)",
    alt: `${title} (${base}/${target}): taxas de referência do BCE no fechamento de cada ano, ${line.firstYear}–${line.lastYear}, última taxa ${ptDateShort(line.latestDate)}. CurrencyVersus`,
    date: line.latestDate,
  }
}

// ---- French pilot pages (task C7-3) --------------------------------------
// Same layout and rules as the Portuguese cards; French text and formats
// (format-fr.ts, pilot-format-fr.ts). Thousands and the space before "%",
// ":" and "?" are U+00A0: the image font has no U+202F (glyphs.ts; every
// character is checked before drawing).

const FR_TITLE: Record<string, string> = { EUR: "Euro" }
const FR_TARGET: Record<string, string> = { USD: "dollar", CHF: "franc suisse" }

export function frCurrencyCard(base: string, target: string, rate: number | null, ecbDate: string | null, tenYear: ChartPeriod | null): OgCard {
  const title = `${FR_TITLE[base] ?? base} / ${FR_TARGET[target] ?? target}`
  const d = tenYear?.changePct != null ? directionOf(tenYear.changePct) : null
  const path = tenYear && tenYear.points.length > 1 ? chartGeometry(tenYear.points, OG_CHART_BOX).path : null
  const first = tenYear?.points[0]?.date
  const last = tenYear?.points.at(-1)?.date
  const figure = rate !== null ? frRateLabel(base, target, rate) : null
  const change = d ? frPercent(d.text) : null
  return {
    eyebrow: "Cours de change",
    title,
    codes: `${base} / ${target}`,
    figure,
    change: d ? { text: change!, kind: d.kind, label: `Variation ${base}/${target} sur 10 ans :` } : null, // the colon with French spacing: the renderer adds none after it
    path,
    range: first && last ? `${frMonthYear(first)} – ${frMonthYear(last)}` : null,
    dataLines: [ecbDate ? `Cours de référence de la BCE, ${frDateShort(ecbDate)}` : "Cours de référence de la BCE"],
    source: "Source\u00a0: Banque centrale européenne (via Frankfurter API)",
    alt: `${title} (${base}/${target})\u00a0: ${figure ?? "cours de change"}${change ? `, ${change} sur 10 ans` : ""}${ecbDate ? `, cours de référence de la BCE du ${frDateShort(ecbDate)}` : ""}. CurrencyVersus`,
    date: ecbDate,
  }
}

// Gold per troy ounce in euros: figure as the page's converter shows it.
export function frGoldCard(figure: string | null, priceTime: string | null, fxDate: string | null): OgCard {
  const time = frUtcTime(priceTime)
  return {
    eyebrow: "Cours de l’or (€)",
    title: "Cours de l’or",
    codes: "XAU / EUR",
    figure,
    change: null,
    path: null,
    range: null,
    dataLines: [
      time ? `Heure du cours ${time} (fournisseur)` : "Cours au comptant",
      fxDate ? `Converti au cours de référence de la BCE du ${frDateShort(fxDate)}` : null,
      "Valeur théorique\u00a0; ni prix de bijouterie ni prix bancaire",
    ].filter((x): x is string => x !== null),
    source: "Sources\u00a0: gold-api.com, Banque centrale européenne",
    alt: `Cours de l’or\u00a0: ${figure ?? "cours au comptant"}${time ? `, heure du fournisseur ${time}` : ""}. Valeur théorique d’après le cours au comptant\u00a0; ce n’est pas le prix d’un bijoutier, d’une banque ni d’un négociant en métaux précieux. CurrencyVersus`,
    date: priceTime ? priceTime.slice(0, 10) : null,
  }
}

// The French home: the pages it lists, no figure.
export function frHomeCard(): OgCard {
  return {
    eyebrow: "Français",
    title: "Euro, dollar, franc suisse et or",
    codes: "Euro/dollar · Euro/franc suisse · Cours de l’or",
    figure: null,
    change: null,
    path: null,
    range: null,
    dataLines: ["Ni cours bancaires ni prix de bijouterie"],
    source: "Sources\u00a0: Banque centrale européenne, gold-api.com",
    alt: "Euro/dollar, euro/franc suisse et cours de l’or\u00a0: pages en français avec les cours de référence et les cours au comptant. CurrencyVersus",
    date: null,
  }
}

// The method page: no figure, what the page is about.
export function frMethodCard(): OgCard {
  return {
    eyebrow: "Méthode",
    title: "D’où viennent les cours et les prix\u00a0?",
    codes: "Cours de référence de la BCE · cours au comptant de gold-api.com",
    figure: null,
    change: null,
    path: null,
    range: null,
    dataLines: ["Cours croisés, once troy, données historiques, signaler une erreur"],
    source: "Pourquoi le cours de la banque et le prix du bijoutier diffèrent-ils\u00a0?",
    alt: "Méthode\u00a0: d’où viennent et comment sont calculés les cours de change et les cours de l’or de CurrencyVersus. CurrencyVersus",
    date: null,
  }
}

export function frYearlyCard(base: string, target: string, name: string, line: YearEndLine): OgCard {
  const title = `${name.replace(/^./, (c) => c.toUpperCase())} par année`
  return {
    eyebrow: "Cours de change par année",
    title,
    codes: `${base} / ${target}`,
    figure: null,
    change: null,
    path: line.points.length > 1 ? chartGeometry(line.points, OG_CHART_BOX).path : null,
    range: `${line.firstYear} – ${line.lastYear}`,
    dataLines: [`Cours de référence de la BCE en fin d’année\u00a0; dernier cours ${frDateShort(line.latestDate)}`],
    source: "Source\u00a0: Banque centrale européenne (via Frankfurter API)",
    alt: `${title} (${base}/${target})\u00a0: cours de référence de la BCE en fin d’année, ${line.firstYear}–${line.lastYear}, dernier cours ${frDateShort(line.latestDate)}. CurrencyVersus`,
    date: line.latestDate,
  }
}
