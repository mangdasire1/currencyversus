// Turkish pilot pages (task C3): the Turkish home /tr/ and five pages, each
// paired with one English page. Pure — tested in tr-pages.test.ts.
//
// These lists feed the Turkish pages' breadcrumb trail, menu and section,
// which stay inside the Turkish pages, and the language sets of
// i18n-pages.ts (hreflang and the language links, task C7-0).
// Addresses use no Turkish letters (ş, ğ, ı): /tr/dolar-tl/, /tr/gram-altin/.

import type { Crumb } from "./breadcrumbs.ts"
import { INFO_PAGES } from "./info-pages.ts"
import { YEARLY_PAIRS, yearlyPath, yearlyPairByTrPath, yearlyCrumbsTr } from "./by-year.ts"

// "info": About and Privacy, in no menu section (task E1)
export type TrSection = "currencies" | "metals" | "method" | "info"

export interface TrPage {
  tr: string // "/tr/dolar-tl/"
  en: string // "/usd-vs-try/"
  crumb: string // last step of the Turkish trail: "Dolar/TL"
  section: TrSection // menu entry marked current
}

export const TR_PAGES: readonly TrPage[] = [
  { tr: "/tr/dolar-tl/", en: "/usd-vs-try/", crumb: "Dolar/TL", section: "currencies" },
  { tr: "/tr/euro-tl/", en: "/eur-vs-try/", crumb: "Euro/TL", section: "currencies" },
  { tr: "/tr/gram-altin/", en: "/gold-vs-try/", crumb: "Gram altın", section: "metals" },
  { tr: "/tr/ons-altin/", en: "/gold-vs-usd/", crumb: "Ons altın", section: "metals" },
  { tr: "/tr/yontem/", en: "/method/", crumb: "Yöntem", section: "method" },
]

// About and Privacy (task E1): in the footer, not in the list above, which
// every Turkish page prints.
export const TR_INFO_PAGES: readonly TrPage[] = INFO_PAGES.map(({ tr, en, crumb }) => ({ tr, en, crumb, section: "info" }))

// The Turkish home, paired with the English one. Not in TR_PAGES: it lists
// those five, and has no trail of its own.
export const TR_HOME = { tr: "/tr/", en: "/" } as const

// Every Turkish page with its English pair.
export const TR_PAIRS: readonly { tr: string; en: string }[] = [TR_HOME, ...TR_PAGES]

// The Turkish page's menu section; by-year pages belong to Döviz.
export function trSection(trPath: string): TrSection {
  return yearlyPairByTrPath(trPath) ? "currencies" : trPage(trPath).section
}

export function trPage(trPath: string): TrPage {
  const p = [...TR_PAGES, ...TR_INFO_PAGES].find((x) => x.tr === trPath)
  if (!p) throw new Error(`not a Turkish page: ${trPath}`)
  return p
}

// By-year pages (task C2) with a Turkish version: USD/TRY and EUR/TRY. Kept
// apart from TR_PAIRS (which feeds the Turkish menu pages and their checks);
// they share its hreflang and language-link rules.
export const TR_YEARLY_PAIRS: readonly { tr: string; en: string }[] = YEARLY_PAIRS.filter((p) => p.tr).map((p) => ({
  tr: p.tr!.path,
  en: yearlyPath(p.base, p.target),
}))

// Turkish menu. There are no Turkish index pages in the pilot, so Döviz and
// Altın lead to those two sections of the Turkish home, which lists every
// page of the section with its value.
export const TR_NAV = [
  { key: "currencies", href: "/tr/#doviz", label: "Döviz" },
  { key: "metals", href: "/tr/#altin", label: "Altın" },
  { key: "method", href: "/tr/yontem/", label: "Yöntem" },
] as const

// The header of the Turkish pages: Turkish menu, logo to the Turkish home.
export const TR_HEADER = { nav: TR_NAV, home: TR_HOME.tr, navLabel: "Ana menü", lang: "tr", languageLabel: "Dil", logoLabel: "CurrencyVersus ana sayfası", menuLabel: "Menü" } as const

// Turkish trail: Ana sayfa › Dolar/TL. Two steps, since every step of a trail
// is a real page (breadcrumbs.ts) and a section of /tr/ is not one; the site
// owner chose this over a middle step linking to /tr/#doviz (2026-11-22).
export function trCrumbs(trPath: string): Crumb[] {
  // a by-year page sits under its pair page: Ana sayfa › Dolar/TL › Yıllara göre
  const yearly = yearlyPairByTrPath(trPath)
  if (yearly) return yearlyCrumbsTr(yearly)
  return [
    { name: "Ana sayfa", path: TR_HOME.tr },
    { name: trPage(trPath).crumb, path: trPath },
  ]
}
