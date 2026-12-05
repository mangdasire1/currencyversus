// Pages in more than one language (task C7-0): src/lib/i18n-pages.ts.
import { test } from "node:test"
import assert from "node:assert/strict"
import { LOCALE_PAGES, versionsOf, hreflangFor, alternatesFor, languageLinksFor } from "./i18n-pages.ts"
import type { LocalePage } from "./i18n-pages.ts"
import { LOCALES, LANGUAGE_NAME } from "./i18n.ts"
import { TR_PAIRS, TR_YEARLY_PAIRS } from "./tr-pages.ts"

const S = "https://currencyversus.com"

test("the site's sets: every Turkish page once, at most one page per language in a set, English first", () => {
  assert.deepEqual(LOCALES[0], "en")
  for (const l of LOCALES) assert.ok(LANGUAGE_NAME[l], l)
  assert.equal(LOCALE_PAGES.length, TR_PAIRS.length + TR_YEARLY_PAIRS.length)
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

test("the site today: the Turkish sets keep exactly the hreflang and links they had", () => {
  for (const p of [...TR_PAIRS, ...TR_YEARLY_PAIRS]) {
    const want = { en: S + p.en, tr: S + p.tr, "x-default": S + p.en }
    assert.deepEqual(hreflangFor(p.tr), want)
    assert.deepEqual(alternatesFor(p.en), { canonical: S + p.en, languages: want })
    assert.deepEqual(languageLinksFor(p.en), [{ href: p.tr, label: "Türkçe", lang: "tr" }])
    assert.deepEqual(languageLinksFor(p.tr), [{ href: p.en, label: "English", lang: "en" }])
  }
})
