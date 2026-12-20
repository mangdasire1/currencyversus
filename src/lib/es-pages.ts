// Spanish pilot pages (task C7-1): the Spanish home /es/ and five pages, each
// paired with one English page. Pure — tested in es-pages.test.ts.
//
// These lists feed the Spanish pages' breadcrumb trail, menu and section,
// which stay inside the Spanish pages, and the language sets of
// i18n-pages.ts (hreflang and the language links).
// Addresses use no accented letters: /es/metodo/, /es/euro-dolar/por-ano/.
// One Spanish for every country: no per-country copies of a page.

import type { Crumb } from "./breadcrumbs.ts"
import { YEARLY_PAIRS, yearlyPath } from "./by-year.ts"
import type { YearlyPair } from "./by-year.ts"

export type EsSection = "currencies" | "metals" | "method"

export interface EsPage {
  es: string // "/es/euro-dolar/"
  en: string // "/eur-vs-usd/"
  crumb: string // last step of the Spanish trail: "Euro/dólar"
  section: EsSection // menu entry marked current
}

export const ES_PAGES: readonly EsPage[] = [
  { es: "/es/euro-dolar/", en: "/eur-vs-usd/", crumb: "Euro/dólar", section: "currencies" },
  { es: "/es/dolar-peso-mexicano/", en: "/usd-vs-mxn/", crumb: "Dólar/peso mexicano", section: "currencies" },
  { es: "/es/precio-del-oro/", en: "/gold-vs-usd/", crumb: "Precio del oro", section: "metals" },
  { es: "/es/metodo/", en: "/method/", crumb: "Método", section: "method" },
]

// The Spanish home, paired with the English one. Not in ES_PAGES: it lists them.
export const ES_HOME = { es: "/es/", en: "/" } as const

// By-year pages (task C2) with a Spanish version: EUR/USD.
export const ES_YEARLY_PAIRS: readonly { es: string; en: string }[] = YEARLY_PAIRS.filter((p) => p.es).map((p) => ({
  es: p.es!.path,
  en: yearlyPath(p.base, p.target),
}))

// Every Spanish page with its English pair: the home, the pages, the by-year pages.
export const ES_PAIRS: readonly { es: string; en: string }[] = [ES_HOME, ...ES_PAGES, ...ES_YEARLY_PAIRS]

export function yearlyPairByEsPath(path: string): YearlyPair | null {
  return YEARLY_PAIRS.find((p) => p.es?.path === path) ?? null
}

export function esPage(path: string): EsPage {
  const p = ES_PAGES.find((x) => x.es === path)
  if (!p) throw new Error(`not a Spanish page: ${path}`)
  return p
}

// The Spanish page's menu section; by-year pages belong to Divisas.
export function esSection(path: string): EsSection {
  return yearlyPairByEsPath(path) ? "currencies" : esPage(path).section
}

// Spanish menu. No Spanish index pages: Divisas and Oro lead to those two
// sections of the Spanish home, which lists every page with its value.
export const ES_NAV = [
  { key: "currencies", href: "/es/#divisas", label: "Divisas" },
  { key: "metals", href: "/es/#oro", label: "Oro" },
  { key: "method", href: "/es/metodo/", label: "Método" },
] as const

// The header of the Spanish pages: Spanish menu, logo to the Spanish home.
export const ES_HEADER = { nav: ES_NAV, home: ES_HOME.es, navLabel: "Menú principal", lang: "es", languageLabel: "Idioma", logoLabel: "CurrencyVersus, página de inicio", menuLabel: "Menú" } as const

// Spanish trail: Inicio › Euro/dólar; a by-year page sits under its pair page:
// Inicio › Euro/dólar › Por año. Every step is a real page.
export function esCrumbs(path: string): Crumb[] {
  const yearly = yearlyPairByEsPath(path)
  if (yearly) {
    const pair = esPage(yearly.es!.pairPath)
    return [{ name: "Inicio", path: ES_HOME.es }, { name: pair.crumb, path: pair.es }, { name: "Por año", path }]
  }
  return [
    { name: "Inicio", path: ES_HOME.es },
    { name: esPage(path).crumb, path },
  ]
}
