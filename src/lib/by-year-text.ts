// Words of the by-year pages, English, Turkish (task C2) and Spanish (task
// C7-1). Pure — tested in by-year.test.ts. Figures come in already formatted;
// nothing here rounds. Server side only: the by-year pages have no script of
// their own.

import type { YearlyPair } from "./by-year.ts"
import type { YearRow } from "./yearly.ts"
import { trAblative } from "./yearly.ts"
import { esDateShort } from "./format-es.ts"
import { yearSpan } from "./by-year.ts"

export interface YearlyText {
  intro: string
  chartHeading: (span: string) => string
  chartLabel: (rows: YearRow[], fmt: (n: number) => string) => string
  chartNote: (latestDate: string) => string
  tableHeading: string
  unit: string
  columns: string[]
  csv: string
  csvNote: string
  method: string
  methodLink: string
  warning: string
  official: string | null // the country's official rate is another one (TCMB, PTAX); null when the page has none
  source: (latestDate: string) => string
  back: string
}

// genitive of the base currency in "1 doların TL karşılığı"
const TR_GENITIVE: Record<string, string> = { USD: "1 doların", EUR: "1 euronun" }

export type YearlyLang = "en" | "tr" | "es"

export function yearlyText(pair: YearlyPair, lang: YearlyLang, first?: number): YearlyText {
  const { base, target } = pair
  if (lang === "es") {
    const name = pair.es!.name // "euro/dólar"
    return {
      intro: first === undefined ? "" :
        `Tipo de cierre de cada año, media anual, mínimo y máximo del ${name} desde ${first}, a partir de los tipos de referencia diarios del Banco Central Europeo (BCE). El año en curso llega hasta el último día de publicación.`,
      chartHeading: (span) => `Tipos de cierre de año (${span})`,
      chartLabel: (rows, fmt) =>
        `Tipos de cierre de año del ${name}, ${rows[0].year}–${rows[rows.length - 1].year}: de ${fmt(rows[0].end.rate)} a ${fmt(rows[rows.length - 1].end.rate)}`,
      chartNote: (d) => `Cada punto es el tipo del último día de publicación del BCE de ese año; el último punto es el tipo más reciente, del ${d}.`,
      tableHeading: "Año por año",
      unit: `Las cifras son 1 ${base} en ${target} (tipo de referencia del BCE). La variación es respecto al cierre del año anterior.`,
      columns: ["Año", "Cierre", "Media", "Mínimo", "Máximo", "Variación"],
      csv: "Descargar la tabla en CSV",
      csvNote: "(punto como separador decimal, fechas AAAA-MM-DD)",
      method:
        `Cómo se calculan: a partir de los tipos de referencia diarios del euro que el BCE publica los días hábiles; no son niveles de mercado intradía. El tipo ${name} de un día es el cociente de los tipos de las dos monedas frente al euro. El tipo de cierre es el del último día de publicación del año (el último anterior al 31 de diciembre si ese día es fin de semana o festivo). La media es la media aritmética de los tipos diarios del año. El mínimo y el máximo son el tipo diario más bajo y más alto del año. Los fines de semana y festivos del BCE no hay publicación y no se cuentan. Las cifras solo se redondean al mostrarlas, sin más cifras significativas de las que publicó el BCE ese año.`,
      methodLink: "Método",
      warning: "La variación anual compara dos tipos de referencia; no es una rentabilidad de inversión: no tiene en cuenta la inflación, los intereses ni los costes.",
      official: null,
      source: (d) => `Fuente: Banco Central Europeo (a través de Frankfurter API) · Último tipo: ${d}`,
      back: `El ${name} hoy: conversor, gráfico y comparación con fechas anteriores`,
    }
  }
  if (lang === "tr") {
    const name = pair.tr!.name // "dolar/TL"
    return {
      intro: first === undefined ? "" :
        `Avrupa Merkez Bankası'nın (ECB) günlük referans kurlarından, ${first}'${trAblative(first)} bu yana her yılın yıl sonu kuru, yıl ortalaması, en düşük ve en yüksek kuru. İçinde bulunulan yıl, son yayın gününe kadardır.`,
      chartHeading: (span) => `Yıl sonu kurları (${span})`,
      chartLabel: (rows, fmt) =>
        `${name} yıl sonu kurları, ${rows[0].year}–${rows[rows.length - 1].year}: ${fmt(rows[0].end.rate)} ile başlar, ${fmt(rows[rows.length - 1].end.rate)} ile biter`,
      chartNote: (d) => `Her nokta, o yılın son ECB yayın günündeki kurdur; son nokta ${d} tarihli en son kurdur.`,
      tableHeading: "Yıllık tablo",
      unit: `Rakamlar ${TR_GENITIVE[base]} TL karşılığıdır (ECB referans kuru). Yıllık değişim, önceki yıl sonuna göredir.`,
      columns: ["Yıl", "Yıl sonu", "Yıl ortalaması", "En düşük", "En yüksek", "Yıllık değişim"],
      csv: "Tabloyu CSV olarak indir",
      csvNote: "(ondalık ayracı nokta, tarihler YYYY-AA-GG biçiminde)",
      method:
        `Nasıl hesaplanıyor: Rakamlar ECB'nin iş günlerinde yayımladığı günlük euro referans kurlarından hesaplanır; gün içi piyasa seviyeleri değildir. Bir günün ${name} kuru, iki para biriminin euro kurlarının oranıdır. Yıl sonu kuru, yılın son yayın günündeki kurdur (31 Aralık hafta sonuna ya da tatile denk gelirse ondan önceki son yayın günü). Yıl ortalaması, o yılın günlük kurlarının aritmetik ortalamasıdır. En düşük ve en yüksek, yıl içindeki en düşük ve en yüksek günlük kurdur. Hafta sonları ve ECB tatillerinde kur yayımlanmaz; bu günler hesaba girmez. Rakamlar yalnız gösterimde yuvarlanır ve ECB'nin o yıl yayımladığından fazla anlamlı basamakla gösterilmez.`,
      methodLink: "Yöntem sayfası",
      warning: "Yıllık değişim iki referans kurunu karşılaştırır; bir yatırım getirisi değildir: enflasyonu, faizi ve masrafları hesaba katmaz.",
      official: "Resmi işlemlerde (vergi, gümrük, muhasebe) geçerli kur çoğunlukla TCMB kurudur ve bu sayfadaki ECB referans kurundan farklı olabilir. Bu sayfa TCMB kurunu göstermez.",
      source: (d) => `Kaynak: Avrupa Merkez Bankası (Frankfurter API üzerinden) · Son kur: ${d}`,
      back: `Bugünkü ${name}: çevirici, grafik ve geçmiş tarihlerle karşılaştırma`,
    }
  }
  return {
    intro: first === undefined ? "" :
      `Year-end rate, yearly average, low and high of ${base}/${target} for every year since ${first}, from the European Central Bank's daily reference rates. The current year runs to the latest publication day.`,
    chartHeading: (span) => `Year-end rates, ${span}`,
    chartLabel: (rows, fmt) =>
      `${base}/${target} year-end rates, ${rows[0].year}–${rows[rows.length - 1].year}: from ${fmt(rows[0].end.rate)} to ${fmt(rows[rows.length - 1].end.rate)}`,
    chartNote: (d) => `Each point is the rate on the year's last ECB publication day; the last point is the latest rate, of ${d}.`,
    tableHeading: "Year by year",
    unit: `Figures are 1 ${base} in ${target} (ECB reference rate). The change is from the previous year-end.`,
    columns: ["Year", "Year-end", "Average", "Low", "High", "Change"],
    csv: "Download the table as CSV",
    csvNote: "(dot as decimal separator, ISO dates)",
    method:
      `How these figures are calculated: from the ECB's daily euro reference rates, published on business days — not intraday market levels. A day's ${base}/${target} rate is the ratio of the two currencies' euro rates. The year-end rate is the rate on the year's last publication day (the last one before 31 December when that day is a weekend or holiday). The average is the arithmetic mean of the year's daily rates. Low and high are the year's lowest and highest daily rates. Weekends and ECB holidays have no publication and are not counted. Figures are rounded only for display, to no more significant digits than the ECB published that year.`,
    methodLink: "Method",
    warning: "The yearly change compares two reference rates; it is not an investment return: it leaves out inflation, interest and costs.",
    official: null,
    source: (d) => `Source: European Central Bank via Frankfurter API · Latest rate: ${d}`,
    back: `${base} to ${target} today: converter, chart and comparison with earlier dates`,
  }
}

// Spanish title, H1 and description of a by-year page (task C7-1).
const capital = (s: string) => s.replace(/^./, (c) => c.toUpperCase())
export function yearlyTitleEs(p: YearlyPair, rows: readonly YearRow[]): string {
  return `${capital(p.es!.name)} por año (${yearSpan(rows)}): cierre, media, mínimo y máximo`
}
export function yearlyH1Es(p: YearlyPair): string {
  return `${capital(p.es!.name)} por año`
}
export function yearlyDescriptionEs(p: YearlyPair, rows: readonly YearRow[]): string {
  return `El ${p.es!.name} de cada año desde ${rows[0].year}, a partir de los tipos de referencia diarios del Banco Central Europeo: tipo de cierre, media anual, mínimo y máximo con sus fechas, y variación respecto al cierre del año anterior. También en archivo CSV.`
}

// "2026 (hasta el 04/12/2026)", "1999 (desde el 04/01/1999)", "2019"
export function yearLabelEs(row: Pick<YearRow, "year" | "first" | "end" | "current" | "partialStart">): string {
  if (row.current) return `${row.year} (hasta el ${esDateShort(row.end.date)})`
  if (row.partialStart) return `${row.year} (desde el ${esDateShort(row.first)})`
  return String(row.year)
}
