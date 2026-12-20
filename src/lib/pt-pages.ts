// Portuguese pilot pages (task C7-2): the Portuguese home /pt/ and five pages,
// each paired with one English page. Pure — tested in ui-pt.test.ts.
//
// These lists feed the Portuguese pages' breadcrumb trail, menu and section,
// which stay inside the Portuguese pages, and the language sets of
// i18n-pages.ts (hreflang and the language links).
// Addresses use no accented letters: /pt/preco-do-ouro/, /pt/metodo/.
// Brazilian Portuguese, one version for every reader (hreflang "pt").

import type { Crumb } from "./breadcrumbs.ts"
import { YEARLY_PAIRS, yearlyPath } from "./by-year.ts"
import type { YearlyPair } from "./by-year.ts"

export type PtSection = "currencies" | "metals" | "method"

export interface PtPage {
  pt: string // "/pt/dolar-real/"
  en: string // "/usd-vs-brl/"
  crumb: string // last step of the Portuguese trail: "Dólar/real"
  section: PtSection // menu entry marked current
}

export const PT_PAGES: readonly PtPage[] = [
  { pt: "/pt/dolar-real/", en: "/usd-vs-brl/", crumb: "Dólar/real", section: "currencies" },
  { pt: "/pt/euro-real/", en: "/eur-vs-brl/", crumb: "Euro/real", section: "currencies" },
  { pt: "/pt/preco-do-ouro/", en: "/gold-vs-brl/", crumb: "Preço do ouro", section: "metals" },
  { pt: "/pt/metodo/", en: "/method/", crumb: "Método", section: "method" },
]

// The Portuguese home, paired with the English one. Not in PT_PAGES: it lists them.
export const PT_HOME = { pt: "/pt/", en: "/" } as const

// By-year pages (task C2) with a Portuguese version: USD/BRL.
export const PT_YEARLY_PAIRS: readonly { pt: string; en: string }[] = YEARLY_PAIRS.filter((p) => p.pt).map((p) => ({
  pt: p.pt!.path,
  en: yearlyPath(p.base, p.target),
}))

// Every Portuguese page with its English pair: the home, the pages, the by-year pages.
export const PT_PAIRS: readonly { pt: string; en: string }[] = [PT_HOME, ...PT_PAGES, ...PT_YEARLY_PAIRS]

export function yearlyPairByPtPath(path: string): YearlyPair | null {
  return YEARLY_PAIRS.find((p) => p.pt?.path === path) ?? null
}

export function ptPage(path: string): PtPage {
  const p = PT_PAGES.find((x) => x.pt === path)
  if (!p) throw new Error(`not a Portuguese page: ${path}`)
  return p
}

// The Portuguese page's menu section; by-year pages belong to Moedas.
export function ptSection(path: string): PtSection {
  return yearlyPairByPtPath(path) ? "currencies" : ptPage(path).section
}

// Portuguese menu. No Portuguese index pages: Moedas and Ouro lead to those
// two sections of the Portuguese home, which lists every page with its value.
export const PT_NAV = [
  { key: "currencies", href: "/pt/#moedas", label: "Moedas" },
  { key: "metals", href: "/pt/#ouro", label: "Ouro" },
  { key: "method", href: "/pt/metodo/", label: "Método" },
] as const

// The header of the Portuguese pages: Portuguese menu, logo to the Portuguese home.
export const PT_HEADER = { nav: PT_NAV, home: PT_HOME.pt, navLabel: "Menu principal", lang: "pt", languageLabel: "Idioma", logoLabel: "CurrencyVersus, página inicial", menuLabel: "Menu" } as const

// Portuguese trail: Início › Dólar/real; a by-year page sits under its pair
// page: Início › Dólar/real › Por ano. Every step is a real page.
export function ptCrumbs(path: string): Crumb[] {
  const yearly = yearlyPairByPtPath(path)
  if (yearly) {
    const pair = ptPage(yearly.pt!.pairPath)
    return [{ name: "Início", path: PT_HOME.pt }, { name: pair.crumb, path: pair.pt }, { name: "Por ano", path }]
  }
  return [
    { name: "Início", path: PT_HOME.pt },
    { name: ptPage(path).crumb, path },
  ]
}
