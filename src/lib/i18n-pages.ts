// Pages that exist in more than one language (tasks C3, C7-0). Pure — tested
// in i18n-pages.test.ts. Server side only: it holds every language's page
// list; pages hand the browser only what they need (their language links).
//
// A page and its versions in other languages form a set around the English
// page. One set feeds everything that links the languages, so they cannot
// drift apart:
// - hreflang on every page of the set: each version, plus x-default → the
//   English page; the same list on every page of the set (two-way by
//   construction); pages outside any set have none;
// - the visible language links: the set's other versions, each named in its
//   own language ("English", "Türkçe"), in LOCALES order.
// hreflang only between exact equivalents: same pair, same direction, same
// kind of content. At most one page per language in a set.

import { SITE } from "./breadcrumbs.ts"
import { LOCALES, LANGUAGE_NAME } from "./i18n.ts"
import type { Locale } from "./i18n.ts"
import { TR_PAIRS, TR_YEARLY_PAIRS, TR_INFO_PAGES } from "./tr-pages.ts"
import { ES_PAIRS } from "./es-pages.ts"
import { PT_PAIRS } from "./pt-pages.ts"
import { FR_PAIRS } from "./fr-pages.ts"

export interface LocalePage {
  lang: Exclude<Locale, "en">
  path: string // "/tr/dolar-tl/"
  en: string // its English version: "/usd-vs-try/"
}

export const LOCALE_PAGES: readonly LocalePage[] = [
  ...[...TR_PAIRS, ...TR_YEARLY_PAIRS, ...TR_INFO_PAGES].map((p) => ({ lang: "tr" as const, path: p.tr, en: p.en })),
  ...ES_PAIRS.map((p) => ({ lang: "es" as const, path: p.es, en: p.en })),
  ...PT_PAIRS.map((p) => ({ lang: "pt" as const, path: p.pt, en: p.en })),
  ...FR_PAIRS.map((p) => ({ lang: "fr" as const, path: p.fr, en: p.en })),
]

// The versions of a page, English first, then LOCALES order; null when the
// page has no version in another language.
// `pages` and `locales`: the site's own lists; given only by tests.
export function versionsOf(path: string, pages: readonly LocalePage[] = LOCALE_PAGES, locales: readonly string[] = LOCALES): [Locale, string][] | null {
  const en = pages.find((p) => p.path === path || p.en === path)?.en
  if (!en) return null
  return (locales as Locale[]).flatMap((lang): [Locale, string][] =>
    lang === "en" ? [["en", en]] : pages.filter((p) => p.lang === lang && p.en === en).map((p): [Locale, string] => [lang, p.path])
  )
}

// hreflang for a page of any language: every version and x-default (the
// English page). null for a page without versions.
export function hreflangFor(path: string, pages?: readonly LocalePage[], locales?: readonly string[]): Record<string, string> | null {
  const v = versionsOf(path, pages, locales)
  if (!v) return null
  return { ...Object.fromEntries(v.map(([lang, p]) => [lang, `${SITE}${p}`])), "x-default": `${SITE}${v[0][1]}` }
}

// Metadata `alternates` for a page: its canonical (itself) and, only when it
// has versions, the hreflang languages. A page's `alternates` replaces the
// layout's, so both go together.
export function alternatesFor(path: string): { canonical: string; languages?: Record<string, string> } {
  const languages = hreflangFor(path)
  return languages ? { canonical: `${SITE}${path}`, languages } : { canonical: `${SITE}${path}` }
}

export interface LanguageLink {
  href: string // the other language's page
  label: string // named in that language: "Türkçe" / "English"
  lang: Locale
}

// The visible links to the same page in the other languages; none when the
// page has no versions.
export function languageLinksFor(path: string, pages?: readonly LocalePage[], locales?: readonly string[]): LanguageLink[] {
  return (versionsOf(path, pages, locales) ?? []).filter(([, p]) => p !== path).map(([lang, p]) => ({ href: p, label: LANGUAGE_NAME[lang], lang }))
}
