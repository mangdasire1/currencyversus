// Pages in more than one language (task C7-0): src/lib/i18n-pages.ts.
import { test } from "node:test"
import assert from "node:assert/strict"
import { LOCALE_PAGES, versionsOf, hreflangFor, alternatesFor, languageLinksFor } from "./i18n-pages.ts"
import type { LocalePage } from "./i18n-pages.ts"
import { LOCALES, LANGUAGE_NAME } from "./i18n.ts"
import { TR_PAIRS, TR_YEARLY_PAIRS, TR_INFO_PAGES } from "./tr-pages.ts"
import { ES_PAIRS } from "./es-pages.ts"
import { PT_PAIRS } from "./pt-pages.ts"
import { FR_PAIRS } from "./fr-pages.ts"

const S = "https://currencyversus.com"

test("the site's sets: every Turkish, Spanish and Portuguese page once, at most one page per language in a set, English first", () => {
  assert.deepEqual(LOCALES, ["en", "tr", "es", "pt", "fr"])
  assert.deepEqual(LANGUAGE_NAME, { en: "English", tr: "Türkçe", es: "Español", pt: "Português", fr: "Français" })
  assert.equal(LOCALE_PAGES.length, TR_PAIRS.length + TR_YEARLY_PAIRS.length + TR_INFO_PAGES.length + ES_PAIRS.length + PT_PAIRS.length + FR_PAIRS.length)
  assert.equal(LOCALE_PAGES.filter((p) => p.lang === "es").length, 6)
  assert.equal(LOCALE_PAGES.filter((p) => p.lang === "pt").length, 6)
  assert.equal(LOCALE_PAGES.filter((p) => p.lang === "fr").length, 6)
  const paths = LOCALE_PAGES.map((p) => p.path)
  assert.equal(new Set(paths).size, paths.length, "a page in two sets")
  for (const p of LOCALE_PAGES) {
    const v = versionsOf(p.path)!
    assert.deepEqual(v, versionsOf(p.en), p.path) // the same set from any member
    assert.deepEqual(v[0], ["en", p.en])
    assert.equal(new Set(v.map(([l]) => l)).size, v.length, `${p.en}: two pages in one language`)
    assert.ok(LOCALES.includes(p.lang) && (p.lang as string) !== "en", p.path)
  }
})

test("About and Privacy (task E1): English and Turkish, two-way; not in the Turkish pages' own list", () => {
  assert.deepEqual(TR_INFO_PAGES.map((p) => [p.en, p.tr, p.section]), [["/about/", "/tr/hakkinda/", "info"], ["/privacy/", "/tr/gizlilik/", "info"]])
  for (const p of TR_INFO_PAGES) {
    const want = { en: `${S}${p.en}`, tr: `${S}${p.tr}`, "x-default": `${S}${p.en}` }
    assert.deepEqual(hreflangFor(p.en), want)
    assert.deepEqual(hreflangFor(p.tr), want)
    assert.ok(!TR_PAIRS.some((x) => x.tr === p.tr))
  }
})

// A made-up third language: the rules hold for any number of languages.
// The Spanish pages come first in the list: the order on the page must still be LOCALES'.
const XX: LocalePage[] = [
  { lang: "es" as LocalePage["lang"], path: "/es/dolar-lira/", en: "/usd-vs-try/" },
  { lang: "tr", path: "/tr/dolar-tl/", en: "/usd-vs-try/" },
  { lang: "es" as LocalePage["lang"], path: "/es/metodo/", en: "/method/" },
  { lang: "tr", path: "/tr/yontem/", en: "/method/" },
]
const XL = ["en", "tr", "es"]

test("three languages: hreflang lists every version in LOCALES order, then x-default; the same list from every version", () => {
  const want = { en: `${S}/usd-vs-try/`, tr: `${S}/tr/dolar-tl/`, es: `${S}/es/dolar-lira/`, "x-default": `${S}/usd-vs-try/` }
  for (const p of ["/usd-vs-try/", "/tr/dolar-tl/", "/es/dolar-lira/"]) {
    const got = hreflangFor(p, XX, XL)
    assert.deepEqual(got, want, p)
    assert.deepEqual(Object.keys(got!), ["en", "tr", "es", "x-default"], p) // order as written into the page
  }
  // order follows LOCALES, not the order of the page list
  assert.deepEqual(Object.keys(hreflangFor("/es/metodo/", XX, XL)!), ["en", "tr", "es", "x-default"])
  assert.equal(hreflangFor("/eur-vs-usd/", XX, XL), null)
})

test("three languages: each version links to the others, in LOCALES order, never to itself", () => {
  const links = (p: string) => languageLinksFor(p, XX, XL).map((l) => `${l.lang} ${l.href}`)
  assert.deepEqual(links("/usd-vs-try/"), ["tr /tr/dolar-tl/", "es /es/dolar-lira/"])
  assert.deepEqual(links("/tr/dolar-tl/"), ["en /usd-vs-try/", "es /es/dolar-lira/"])
  assert.deepEqual(links("/es/dolar-lira/"), ["en /usd-vs-try/", "tr /tr/dolar-tl/"])
  assert.deepEqual(links("/es/metodo/"), ["en /method/", "tr /tr/yontem/"])
  assert.deepEqual(links("/eur-vs-usd/"), [])
})

test("the site today: the Turkish sets keep their hreflang and links, plus the Spanish, Portuguese and French versions where there are", () => {
  const esOf = (en: string) => ES_PAIRS.find((p) => p.en === en)?.es
  const ptOf = (en: string) => PT_PAIRS.find((p) => p.en === en)?.pt
  const frOf = (en: string) => FR_PAIRS.find((p) => p.en === en)?.fr
  // the two sets in five languages (task C7-3): the home and the method page
  assert.deepEqual([...TR_PAIRS, ...TR_YEARLY_PAIRS].filter((p) => frOf(p.en)).map((p) => p.en), ["/", "/method/"])
  // the two sets in four languages (task C7-2): the home and the method page
  assert.deepEqual([...TR_PAIRS, ...TR_YEARLY_PAIRS].filter((p) => ptOf(p.en)).map((p) => p.en), ["/", "/method/"])
  // the three sets in all three languages (task C7-1)
  assert.deepEqual([...TR_PAIRS, ...TR_YEARLY_PAIRS].filter((p) => esOf(p.en)).map((p) => p.en), ["/", "/gold-vs-usd/", "/method/"])
  for (const p of [...TR_PAIRS, ...TR_YEARLY_PAIRS]) {
    const es = esOf(p.en)
    const pt = ptOf(p.en)
    const fr = frOf(p.en)
    const want = { en: S + p.en, tr: S + p.tr, ...(es ? { es: S + es } : {}), ...(pt ? { pt: S + pt } : {}), ...(fr ? { fr: S + fr } : {}), "x-default": S + p.en }
    assert.deepEqual(hreflangFor(p.tr), want)
    assert.deepEqual(alternatesFor(p.en), { canonical: S + p.en, languages: want })
    const others = [...(es ? [{ href: es, label: "Español", lang: "es" }] : []), ...(pt ? [{ href: pt, label: "Português", lang: "pt" }] : []), ...(fr ? [{ href: fr, label: "Français", lang: "fr" }] : [])]
    assert.deepEqual(languageLinksFor(p.en), [{ href: p.tr, label: "Türkçe", lang: "tr" }, ...others])
    assert.deepEqual(languageLinksFor(p.tr), [{ href: p.en, label: "English", lang: "en" }, ...others])
  }
})

test("the Spanish sets: each Spanish page with its exact English equivalent, links to every other version", () => {
  assert.deepEqual(ES_PAIRS.map((p) => [p.es, p.en]), [
    ["/es/", "/"],
    ["/es/euro-dolar/", "/eur-vs-usd/"],
    ["/es/dolar-peso-mexicano/", "/usd-vs-mxn/"],
    ["/es/precio-del-oro/", "/gold-vs-usd/"],
    ["/es/metodo/", "/method/"],
    ["/es/euro-dolar/por-ano/", "/eur-vs-usd/by-year/"],
  ])
  for (const p of ES_PAIRS) assert.match(p.es, /^\/es\/([a-z-]+\/)*$/, p.es + ": ASCII letters only")
  assert.deepEqual(hreflangFor("/es/euro-dolar/"), { en: S + "/eur-vs-usd/", es: S + "/es/euro-dolar/", fr: S + "/fr/euro-dollar/", "x-default": S + "/eur-vs-usd/" })
  assert.deepEqual(languageLinksFor("/es/euro-dolar/"), [{ href: "/eur-vs-usd/", label: "English", lang: "en" }, { href: "/fr/euro-dollar/", label: "Français", lang: "fr" }])
  assert.deepEqual(languageLinksFor("/es/precio-del-oro/"), [{ href: "/gold-vs-usd/", label: "English", lang: "en" }, { href: "/tr/ons-altin/", label: "Türkçe", lang: "tr" }])
  assert.deepEqual(languageLinksFor("/es/euro-dolar/por-ano/"), [{ href: "/eur-vs-usd/by-year/", label: "English", lang: "en" }, { href: "/fr/euro-dollar/par-annee/", label: "Français", lang: "fr" }])
  // the reverse pair, another direction, is not an equivalent
  assert.equal(hreflangFor("/usd-vs-eur/"), null)
  assert.equal(hreflangFor("/mxn-vs-usd/"), null)
})

test("the Portuguese sets: each Portuguese page with its exact English equivalent, links to every other version", () => {
  assert.deepEqual(PT_PAIRS.map((p) => [p.pt, p.en]), [
    ["/pt/", "/"],
    ["/pt/dolar-real/", "/usd-vs-brl/"],
    ["/pt/euro-real/", "/eur-vs-brl/"],
    ["/pt/preco-do-ouro/", "/gold-vs-brl/"],
    ["/pt/metodo/", "/method/"],
    ["/pt/dolar-real/por-ano/", "/usd-vs-brl/by-year/"],
  ])
  for (const p of PT_PAIRS) assert.match(p.pt, /^\/pt\/([a-z-]+\/)*$/, p.pt + ": ASCII letters only")
  assert.deepEqual(hreflangFor("/pt/dolar-real/"), { en: S + "/usd-vs-brl/", pt: S + "/pt/dolar-real/", "x-default": S + "/usd-vs-brl/" })
  assert.deepEqual(languageLinksFor("/pt/euro-real/"), [{ href: "/eur-vs-brl/", label: "English", lang: "en" }])
  assert.deepEqual(languageLinksFor("/pt/preco-do-ouro/"), [{ href: "/gold-vs-brl/", label: "English", lang: "en" }])
  assert.deepEqual(languageLinksFor("/pt/dolar-real/por-ano/"), [{ href: "/usd-vs-brl/by-year/", label: "English", lang: "en" }])
  assert.deepEqual(languageLinksFor("/pt/"), [
    { href: "/", label: "English", lang: "en" }, { href: "/tr/", label: "Türkçe", lang: "tr" }, { href: "/es/", label: "Español", lang: "es" }, { href: "/fr/", label: "Français", lang: "fr" },
  ])
  assert.deepEqual(Object.keys(hreflangFor("/method/")!), ["en", "tr", "es", "pt", "fr", "x-default"])
  // the reverse pair and the gold page in another currency are not equivalents
  for (const other of ["/brl-vs-usd/", "/brl-vs-eur/", "/gold-vs-usd/"]) assert.ok(!versionsOf(other)?.some(([l]) => l === "pt"), other)
})

test("the French sets: each French page with its exact English equivalent, links to every other version", () => {
  for (const p of FR_PAIRS) assert.match(p.fr, /^\/fr\/([a-z-]+\/)*$/, p.fr + ": ASCII letters only")
  // the euro/dollar page and its by-year page in three languages (task C7-3)
  assert.deepEqual(hreflangFor("/fr/euro-dollar/"), { en: S + "/eur-vs-usd/", es: S + "/es/euro-dolar/", fr: S + "/fr/euro-dollar/", "x-default": S + "/eur-vs-usd/" })
  assert.deepEqual(languageLinksFor("/eur-vs-usd/"), [{ href: "/es/euro-dolar/", label: "Español", lang: "es" }, { href: "/fr/euro-dollar/", label: "Français", lang: "fr" }])
  assert.deepEqual(languageLinksFor("/es/euro-dolar/por-ano/"), [{ href: "/eur-vs-usd/by-year/", label: "English", lang: "en" }, { href: "/fr/euro-dollar/par-annee/", label: "Français", lang: "fr" }])
  assert.deepEqual(languageLinksFor("/fr/euro-franc-suisse/"), [{ href: "/eur-vs-chf/", label: "English", lang: "en" }])
  assert.deepEqual(languageLinksFor("/fr/cours-de-l-or/"), [{ href: "/gold-vs-eur/", label: "English", lang: "en" }])
  assert.deepEqual(languageLinksFor("/fr/"), [
    { href: "/", label: "English", lang: "en" }, { href: "/tr/", label: "Türkçe", lang: "tr" }, { href: "/es/", label: "Español", lang: "es" }, { href: "/pt/", label: "Português", lang: "pt" },
  ])
  // the reverse pair and the gold page in another currency are not equivalents
  for (const other of ["/usd-vs-eur/", "/chf-vs-eur/", "/gold-vs-usd/", "/usd-vs-eur/by-year/"]) assert.ok(!versionsOf(other)?.some(([l]) => l === "fr"), other)
})
