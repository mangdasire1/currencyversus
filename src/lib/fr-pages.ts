// French pilot pages (task C7-3): the French home /fr/ and five pages, each
// paired with one English page. Pure — tested in ui-fr.test.ts.
//
// These lists feed the French pages' breadcrumb trail, menu and section,
// which stay inside the French pages, and the language sets of
// i18n-pages.ts (hreflang and the language links).
// Addresses use no accented letters and no apostrophe: /fr/cours-de-l-or/,
// /fr/methode/, /fr/euro-dollar/par-annee/.
// One French for every reader: no per-country copies of a page.

import type { Crumb } from "./breadcrumbs.ts"
import { YEARLY_PAIRS, yearlyPath } from "./by-year.ts"
import type { YearlyPair } from "./by-year.ts"

export type FrSection = "currencies" | "metals" | "method"

export interface FrPage {
  fr: string // "/fr/euro-dollar/"
  en: string // "/eur-vs-usd/"
  crumb: string // last step of the French trail: "Euro/dollar"
  section: FrSection // menu entry marked current
}

export const FR_PAGES: readonly FrPage[] = [
  { fr: "/fr/euro-dollar/", en: "/eur-vs-usd/", crumb: "Euro/dollar", section: "currencies" },
  { fr: "/fr/euro-franc-suisse/", en: "/eur-vs-chf/", crumb: "Euro/franc suisse", section: "currencies" },
  { fr: "/fr/cours-de-l-or/", en: "/gold-vs-eur/", crumb: "Cours de l’or", section: "metals" },
  { fr: "/fr/methode/", en: "/method/", crumb: "Méthode", section: "method" },
]

// The French home, paired with the English one. Not in FR_PAGES: it lists them.
export const FR_HOME = { fr: "/fr/", en: "/" } as const

// By-year pages (task C2) with a French version: EUR/USD.
export const FR_YEARLY_PAIRS: readonly { fr: string; en: string }[] = YEARLY_PAIRS.filter((p) => p.fr).map((p) => ({
  fr: p.fr!.path,
  en: yearlyPath(p.base, p.target),
}))

// Every French page with its English pair: the home, the pages, the by-year pages.
export const FR_PAIRS: readonly { fr: string; en: string }[] = [FR_HOME, ...FR_PAGES, ...FR_YEARLY_PAIRS]

export function yearlyPairByFrPath(path: string): YearlyPair | null {
  return YEARLY_PAIRS.find((p) => p.fr?.path === path) ?? null
}

export function frPage(path: string): FrPage {
  const p = FR_PAGES.find((x) => x.fr === path)
  if (!p) throw new Error(`not a French page: ${path}`)
  return p
}

// The French page's menu section; by-year pages belong to Devises.
export function frSection(path: string): FrSection {
  return yearlyPairByFrPath(path) ? "currencies" : frPage(path).section
}

// French menu. No French index pages: Devises and Or lead to those two
// sections of the French home, which lists every page with its value.
export const FR_NAV = [
  { key: "currencies", href: "/fr/#devises", label: "Devises" },
  { key: "metals", href: "/fr/#or", label: "Or" },
  { key: "method", href: "/fr/methode/", label: "Méthode" },
] as const

// The header of the French pages: French menu, logo to the French home.
export const FR_HEADER = { nav: FR_NAV, home: FR_HOME.fr, navLabel: "Menu principal", lang: "fr", languageLabel: "Langue", logoLabel: "CurrencyVersus, page d’accueil", menuLabel: "Menu" } as const

// French trail: Accueil › Euro/dollar; a by-year page sits under its pair
// page: Accueil › Euro/dollar › Par année. Every step is a real page.
export function frCrumbs(path: string): Crumb[] {
  const yearly = yearlyPairByFrPath(path)
  if (yearly) {
    const pair = frPage(yearly.fr!.pairPath)
    return [{ name: "Accueil", path: FR_HOME.fr }, { name: pair.crumb, path: pair.fr }, { name: "Par année", path }]
  }
  return [
    { name: "Accueil", path: FR_HOME.fr },
    { name: frPage(path).crumb, path },
  ]
}
