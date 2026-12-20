// The title test (task C1, Görev 1): six pages, words from one list, years
// from the data, the rest of the site on the old template. The built pages are
// checked by scripts/verify-title-test.mjs after every build.

import { test } from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { TITLE_TEST, TITLE_TEST_PAGES, titleTestFor, yearsOf } from "./title-test.ts"
import { currencyCard, yearlyCard, trYearlyCard } from "./og-card.ts"

const SRC = path.join(path.dirname(fileURLToPath(import.meta.url)), "..")
const read = (...p: string[]) => fs.readFileSync(path.join(SRC, ...p), "utf8")

test("C1: the test names six pages, its name and start in the source", () => {
  assert.deepEqual(Object.keys(TITLE_TEST_PAGES).sort(), ["/metals/", "/tr/dolar-tl/yillara-gore/", "/tr/euro-tl/yillara-gore/", "/usd-vs-eur/", "/usd-vs-eur/by-year/", "/usd-vs-inr/"])
  assert.equal(TITLE_TEST.name, "C1-2026-12")
  assert.match(TITLE_TEST.started, /^\d{4}-\d{2}-\d{2}$/)
  // a page not on the list keeps its old template
  for (const p of ["/usd-vs-aud/", "/gbp-vs-usd/", "/usd-vs-brl/", "/eur-vs-usd/by-year/", "/", "/tr/dolar-tl/", "/constructor/", "/toString/"]) assert.equal(titleTestFor(p), null, p)
})

test("C1: years come from the data, never written out", () => {
  const y = { first: 1234, last: 5678 }
  for (const [p, t] of Object.entries(TITLE_TEST_PAGES)) {
    const words = `${t.title(y)} ${t.description(y)} ${t.h1}`
    assert.doesNotMatch(words.replace(/1234|5678/g, ""), /\b(19|20)\d\d\b/, `${p}: a year written out`)
  }
  assert.match(TITLE_TEST_PAGES["/usd-vs-eur/by-year/"].title(y), /\(1234–5678\)/)
  assert.match(TITLE_TEST_PAGES["/usd-vs-eur/by-year/"].description(y), /from 1234 to 5678/)
  assert.match(TITLE_TEST_PAGES["/usd-vs-eur/"].description(y), /since 1234\./)
  assert.match(TITLE_TEST_PAGES["/usd-vs-inr/"].description(y), /since 1234,/)
  assert.match(TITLE_TEST_PAGES["/tr/dolar-tl/yillara-gore/"].title(y), /\(1234–5678\)/)
  // the Turkish ablative follows the year
  assert.match(TITLE_TEST_PAGES["/tr/euro-tl/yillara-gore/"].description({ first: 2005, last: 2026 }), /^2005'ten bu yana/)
  assert.match(TITLE_TEST_PAGES["/tr/euro-tl/yillara-gore/"].description({ first: 1999, last: 2026 }), /^1999'dan bu yana/)
  assert.deepEqual(yearsOf([{ year: 2005 }, { year: 2006 }, { year: 2026 }]), { first: 2005, last: 2026 })
})

test("C1: no claims — no live, real-time, best, canlı, en iyi; 'today' only on /metals/ and in 'today's ECB reference rate'", () => {
  const y = { first: 1999, last: 2026 }
  for (const [p, t] of Object.entries(TITLE_TEST_PAGES)) {
    const words = `${t.title(y)} ${t.description(y)} ${t.h1}`
    assert.doesNotMatch(words, /\b(live|real-time|realtime|best)\b|canlı|en iyi/i, p)
    if (p !== "/metals/") assert.doesNotMatch(words.replace(/today's ECB reference rate/g, ""), /\btoday\b/i, p)
  }
})

test("C1: the pages take title, description, og/twitter and H1 from the list; the share image its H1", () => {
  const pair = read("app", "(en)", "[pair]", "page.tsx")
  assert.match(pair, /const test = titleTestFor\(`\/\$\{pair\}\/`\)/)
  assert.match(pair, /openGraph: \{ title, description, url: .*, images: share\.openGraph\.images \}/)
  assert.match(pair, /twitter: \{ card: "summary_large_image", title, description, images: share\.twitter\.images \}/)
  assert.match(pair, /\{\.\.\.titleTestH1\(pair\)\}/)
  assert.match(pair, /return test \? \{ h1: test\.h1 \} : \{\}/) // no prop on the control pages
  assert.match(read("app", "(en)", "[pair]", "PilotPairPageClient.tsx"), /\{h1 \?\? pairTitle\(base, target\)\}<\/h1>/)
  const byYear = read("app", "(en)", "[pair]", "by-year", "page.tsx")
  assert.match(byYear, /const title = test \? test\.title\(yearsOf\(rows\)\) : yearlyTitleEn/)
  assert.match(byYear, /\{titleTestFor\(yearlyPath\(p\.base, p\.target\)\)\?\.h1 \?\? yearlyH1En\(p\.base, p\.target\)\}/)
  const tr = read("components", "yearly", "TrYearlyPage.tsx")
  assert.match(tr, /trPageMetadata\(path, test\.title\(yearsOf\(rows\)\), test\.description\(yearsOf\(rows\)\)\)/)
  assert.match(tr, /title=\{titleTestFor\(path\)\?\.h1 \?\? yearlyH1Tr\(p\)\}/)
  const metals = read("app", "(en)", "metals", "page.tsx")
  assert.match(metals, /openGraph: \{ \.\.\.SITE_METADATA\.openGraph, title: TITLE, description: DESCRIPTION \}/)
  assert.match(metals, />\{TEST\.h1\}<\/h1>/)
  const share = read("lib", "share-image.tsx")
  assert.match(share, /currencyCard\([^\n]*, titleTestFor\(`\/\$\{slug\}\/`\)\?\.h1\)/)
  assert.match(share, /trYearlyCard\(base, target, line, titleTestFor\(yearlyPair\(base, target\)!\.tr!\.path\)\?\.h1\)/)
  assert.match(share, /yearlyCard\(base, target, line, titleTestFor\(yearlyPath\(base, target\)\)\?\.h1\)/)
})

test("C1: a share card keeps its old title without a heading, takes the H1 with one", () => {
  const line = { points: [{ date: "1999-12-31", rate: 1 }, { date: "2026-12-18", rate: 0.9 }], firstYear: 1999, lastYear: 2026, latestDate: "2026-12-18" }
  assert.equal(currencyCard("USD", "EUR", null, null, null).title, "US Dollar to Euro")
  assert.equal(currencyCard("USD", "EUR", null, null, null, "US Dollar to Euro by Date").title, "US Dollar to Euro by Date")
  assert.match(currencyCard("USD", "EUR", null, null, null, "US Dollar to Euro by Date").alt, /^US Dollar to Euro by Date \(USD\/EUR\)/)
  assert.equal(yearlyCard("USD", "EUR", line).title, "US Dollar to Euro by year")
  assert.equal(yearlyCard("USD", "EUR", line, "US Dollar to Euro by Year").title, "US Dollar to Euro by Year")
  assert.equal(trYearlyCard("USD", "TRY", line).title, "Yıllara göre dolar/TL")
  assert.equal(trYearlyCard("USD", "TRY", line, "Yıllara göre dolar kuru").title, "Yıllara göre dolar kuru")
})

test("C1: the build checks the test pages and the control group (scripts/verify-title-test.mjs)", () => {
  const scripts = JSON.parse(read("..", "package.json")).scripts
  assert.match(scripts.build, /&& npm run verify:title-test &&/)
  assert.match(scripts["verify:title-test"], /scripts\/verify-title-test\.mjs$/)
})

test("C1 ek-2: the six titles have no \" | CurrencyVersus\" after them", () => {
  const y = { first: 1999, last: 2026, firstDay: "1999-01-04" }
  for (const [p, t] of Object.entries(TITLE_TEST_PAGES)) assert.doesNotMatch(t.title(y), /CurrencyVersus/, p)
  assert.equal(TITLE_TEST_PAGES["/usd-vs-eur/"].title(y), "USD to EUR by Date: Converter and Historical Chart")
  // og:title and twitter:title are the same words (the pages pass one title to all three)
  assert.match(read("app", "(en)", "[pair]", "page.tsx"), /openGraph: \{ title, description,/)
})
