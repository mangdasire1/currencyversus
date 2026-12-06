// Words of the by-year pages, English, Turkish (task C2), Spanish (task C7-1),
// Portuguese (task C7-2) and French (task C7-3). Pure — tested in by-year.test.ts. Figures come in already formatted;
// nothing here rounds. Server side only: the by-year pages have no script of
// their own.

import type { YearlyPair } from "./by-year.ts"
import type { YearRow } from "./yearly.ts"
import { trAblative } from "./yearly.ts"
import { esDateShort } from "./format-es.ts"
import { ptDateShort } from "./format-pt.ts"
import { frDateShort } from "./format-fr.ts"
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

export type YearlyLang = "en" | "tr" | "es" | "pt" | "fr"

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
  if (lang === "fr") {
    const name = pair.fr!.name // "euro/dollar"
    return {
      intro: first === undefined ? "" :
        `Cours de clôture de chaque année, moyenne annuelle, plus bas et plus haut du cours ${name} depuis ${first}, d’après les cours de référence quotidiens de la Banque centrale européenne (BCE). L’année en cours va jusqu’au dernier jour de publication.`,
      chartHeading: (span) => `Cours de fin d’année (${span})`,
      chartLabel: (rows, fmt) =>
        `Cours ${name} de fin d’année, ${rows[0].year}–${rows[rows.length - 1].year} : de ${fmt(rows[0].end.rate)} à ${fmt(rows[rows.length - 1].end.rate)}`,
      chartNote: (d) => `Chaque point est le cours du dernier jour de publication de la BCE de l’année ; le dernier point est le cours le plus récent, celui du ${d}.`,
      tableHeading: "Année par année",
      unit: `Les chiffres donnent 1 ${base} en ${target} (cours de référence de la BCE). La variation se calcule par rapport à la clôture de l’année précédente.`,
      columns: ["Année", "Clôture", "Moyenne", "Plus bas", "Plus haut", "Variation"],
      csv: "Télécharger le tableau au format CSV",
      csvNote: "(point comme séparateur décimal, dates AAAA-MM-JJ)",
      method:
        `Mode de calcul : à partir des cours de référence quotidiens de l’euro que la BCE publie les jours ouvrés ; ce ne sont pas des niveaux de marché en cours de séance. Le cours ${name} d’un jour est le rapport entre les cours des deux monnaies contre l’euro. Le cours de clôture est celui du dernier jour de publication de l’année (le dernier avant le 31 décembre si ce jour tombe un week-end ou un jour férié). La moyenne est la moyenne arithmétique des cours quotidiens de l’année. Le plus bas et le plus haut sont le cours quotidien le plus bas et le plus haut de l’année. Les week-ends et les jours fériés de la BCE, il n’y a pas de publication, et ces jours ne sont pas comptés. Les chiffres ne sont arrondis qu’à l’affichage, sans plus de chiffres significatifs que la BCE n’en a publié cette année-là.`,
      methodLink: "Méthode",
      warning: "La variation annuelle compare deux cours de référence ; ce n’est pas un rendement d’investissement : elle ne tient compte ni de l’inflation, ni des intérêts, ni des frais.",
      official: null,
      source: (d) => `Source : Banque centrale européenne (via Frankfurter API) · Dernier cours : ${d}`,
      back: `Le cours ${name} aujourd’hui : convertisseur, graphique et comparaison avec des dates antérieures`,
    }
  }
  if (lang === "pt") {
    const name = pair.pt!.name // "dólar/real"
    return {
      intro: first === undefined ? "" :
        `Taxa de fechamento de cada ano, média anual, mínima e máxima do ${name} desde ${first}, a partir das taxas de referência diárias do Banco Central Europeu (BCE). O ano em curso vai até o último dia de publicação.`,
      chartHeading: (span) => `Taxas de fechamento do ano (${span})`,
      chartLabel: (rows, fmt) =>
        `Taxas de fechamento do ano do ${name}, ${rows[0].year}–${rows[rows.length - 1].year}: de ${fmt(rows[0].end.rate)} para ${fmt(rows[rows.length - 1].end.rate)}`,
      chartNote: (d) => `Cada ponto é a taxa do último dia de publicação do BCE naquele ano; o último ponto é a taxa mais recente, de ${d}.`,
      tableHeading: "Ano a ano",
      unit: `Os números são 1 ${base} em ${target} (taxa de referência do BCE). A variação é em relação ao fechamento do ano anterior.`,
      columns: ["Ano", "Fechamento", "Média", "Mínima", "Máxima", "Variação"],
      csv: "Baixar a tabela em CSV",
      csvNote: "(ponto como separador decimal, datas AAAA-MM-DD)",
      method:
        `Como são calculados: a partir das taxas de referência diárias do euro que o BCE publica nos dias úteis; não são níveis de mercado intradiários. A taxa ${name} de um dia é o quociente das taxas das duas moedas em relação ao euro. A taxa de fechamento é a do último dia de publicação do ano (o último antes de 31 de dezembro, se esse dia cair em fim de semana ou feriado). A média é a média aritmética das taxas diárias do ano. A mínima e a máxima são a taxa diária mais baixa e a mais alta do ano. Nos fins de semana e feriados do BCE não há publicação, e esses dias não entram no cálculo. Os números só são arredondados na exibição, sem mais algarismos significativos do que o BCE publicou naquele ano.`,
      methodLink: "Método",
      warning: "A variação anual compara duas taxas de referência; não é uma rentabilidade de investimento: não leva em conta a inflação, os juros nem os custos.",
      official: target === "BRL"
        ? "Esta taxa é calculada a partir das taxas de referência do BCE; não é a PTAX do Banco Central do Brasil e pode ser diferente dela. Esta página não mostra a PTAX."
        : null,
      source: (d) => `Fonte: Banco Central Europeu (via Frankfurter API) · Última taxa: ${d}`,
      back: `O ${name} hoje: conversor, gráfico e comparação com datas anteriores`,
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

// Portuguese title, H1 and description of a by-year page (task C7-2).
export function yearlyTitlePt(p: YearlyPair, rows: readonly YearRow[]): string {
  return `${capital(p.pt!.name)} por ano (${yearSpan(rows)}): fechamento, média, mínima e máxima`
}
export function yearlyH1Pt(p: YearlyPair): string {
  return `${capital(p.pt!.name)} por ano`
}
export function yearlyDescriptionPt(p: YearlyPair, rows: readonly YearRow[]): string {
  return `O ${p.pt!.name} de cada ano desde ${rows[0].year}, a partir das taxas de referência diárias do Banco Central Europeu: taxa de fechamento, média anual, mínima e máxima com as datas, e variação em relação ao fechamento do ano anterior. Também em arquivo CSV. Não é a PTAX.`
}

// "2026 (até 04/12/2026)", "2000 (desde 13/01/2000)", "2019"
export function yearLabelPt(row: Pick<YearRow, "year" | "first" | "end" | "current" | "partialStart">): string {
  if (row.current) return `${row.year} (até ${ptDateShort(row.end.date)})`
  if (row.partialStart) return `${row.year} (desde ${ptDateShort(row.first)})`
  return String(row.year)
}

// French title, H1 and description of a by-year page (task C7-3).
export function yearlyTitleFr(p: YearlyPair, rows: readonly YearRow[]): string {
  return `Cours ${p.fr!.name} par année (${yearSpan(rows)}) : clôture, moyenne, plus bas et plus haut`
}
export function yearlyH1Fr(p: YearlyPair): string {
  return `${capital(p.fr!.name)} par année`
}
export function yearlyDescriptionFr(p: YearlyPair, rows: readonly YearRow[]): string {
  return `Le cours ${p.fr!.name} de chaque année depuis ${rows[0].year}, d’après les cours de référence quotidiens de la Banque centrale européenne : cours de clôture, moyenne annuelle, plus bas et plus haut avec leurs dates, et variation par rapport à la clôture de l’année précédente. Également en fichier CSV.`
}

// "2026 (jusqu’au 04/12/2026)", "1999 (depuis le 04/01/1999)", "2019"
export function yearLabelFr(row: Pick<YearRow, "year" | "first" | "end" | "current" | "partialStart">): string {
  if (row.current) return `${row.year} (jusqu’au ${frDateShort(row.end.date)})`
  if (row.partialStart) return `${row.year} (depuis le ${frDateShort(row.first)})`
  return String(row.year)
}
