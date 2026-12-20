// Title and description test (task C1, Görev 1): six pages get a new <title>,
// meta description, og:/twitter: title and description, and H1; every other
// page keeps its old template (the control group). The pages, their words and
// the test's name and start live here only; nothing in the HTML marks a page
// as being in the test. Pure — tested in title-test.test.ts.
//
// Years are never written out: {first} is the year of the first day the data
// has (a pair page: the first day its two-dates tool accepts; a by-year page:
// its first row), {last} the year of the series' latest publication day.
//
// The titles have no " | CurrencyVersus" after them (task C1 ek-2): the other
// pages keep theirs.

import { trAblative } from "./yearly.ts"

export const TITLE_TEST = {
  name: "C1-2026-12",
  // the day the change was written; the reading counts 28 full days from the
  // day it went live (docs/olcum-taban-2026-12-20.md)
  started: "2026-12-20",
} as const

export interface Years {
  first: number
  last: number
}

export interface TitleTestPage {
  title: (y: Years) => string
  description: (y: Years) => string
  h1: string
}

export const TITLE_TEST_PAGES: Readonly<Record<string, TitleTestPage>> = {
  "/usd-vs-eur/": {
    title: () => `USD to EUR by Date: Converter and Historical Chart`,
    description: (y) => `Convert US dollars to euros at today's ECB reference rate or on any date since ${y.first}. Compare two dates and see charts from 1 month to 10 years.`,
    h1: "US Dollar to Euro by Date",
  },
  "/usd-vs-eur/by-year/": {
    title: (y) => `USD to EUR by Year (${y.first}–${y.last}): Yearly Average and Year-End Rates`,
    description: (y) => `Yearly average and year-end US dollar to euro rates for every year from ${y.first} to ${y.last}, with each year's low and high, from the European Central Bank's daily reference rates. Also as a CSV file.`,
    h1: "US Dollar to Euro by Year",
  },
  "/usd-vs-inr/": {
    title: () => `USD to INR Converter and Historical Rates by Date`,
    description: (y) => `Convert US dollars to Indian rupees at today's ECB reference rate or on any date since ${y.first}, and compare the rate on two dates.`,
    h1: "US Dollar to Indian Rupee",
  },
  "/metals/": {
    title: () => `Precious Metal Prices Today: Gold, Silver, Platinum, Palladium`,
    description: () => "Gold, silver, platinum and palladium prices per troy ounce and per gram. Spot prices from gold-api.com, shown with the provider's update time.",
    h1: "Precious metal prices: gold, silver, platinum and palladium",
  },
  "/tr/dolar-tl/yillara-gore/": {
    title: (y) => `Yıllara göre dolar kuru (${y.first}–${y.last}): yıl sonu ve ortalama`,
    description: (y) => `${y.first}'${trAblative(y.first)} bu yana her yılın yıl sonu, ortalama, en düşük ve en yüksek dolar/TL kuru, Avrupa Merkez Bankası'nın (ECB) günlük referans kurlarından. CSV dosyası olarak da indirilebilir. TCMB kuru değildir.`,
    h1: "Yıllara göre dolar kuru",
  },
  "/tr/euro-tl/yillara-gore/": {
    title: (y) => `Yıllara göre euro kuru (${y.first}–${y.last}): yıl sonu ve ortalama`,
    description: (y) => `${y.first}'${trAblative(y.first)} bu yana her yılın yıl sonu, ortalama, en düşük ve en yüksek euro/TL kuru, Avrupa Merkez Bankası'nın (ECB) günlük referans kurlarından. CSV dosyası olarak da indirilebilir. TCMB kuru değildir.`,
    h1: "Yıllara göre euro kuru",
  },
}

// The page's test words, or null: the page keeps its old template.
export function titleTestFor(path: string): TitleTestPage | null {
  return Object.hasOwn(TITLE_TEST_PAGES, path) ? TITLE_TEST_PAGES[path] : null
}

// The first and last year of a series of years ({ year } rows, oldest first).
export function yearsOf(rows: readonly { year: number }[]): Years {
  return { first: rows[0].year, last: rows[rows.length - 1].year }
}
