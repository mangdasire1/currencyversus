import { test } from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import { fingerprint, visibleContent, nextManifest, sitemapXml, isManifest } from "./lastmod.ts"

const page = (rate: string, ecbDate: string, providerTime = "2026-10-22 13:05 UTC") =>
  `<html><head><script>self.__next_f.push(["build-${Math.random()}"])</script></head><body>
   <h1>USD vs TRY</h1><p>1 USD = ${rate} TRY</p><p>ECB reference rate of <!-- -->${ecbDate}</p>
   <p>Provider&#x27;s last update: <!-- -->${providerTime}<!-- --> · Source: gold-api.com</p></body></html>`

test("fingerprint ignores scripts/build ids and the metal provider's poll time", () => {
  const a = fingerprint(page("49.6020", "2026-10-21", "2026-10-22 13:05 UTC"))
  const b = fingerprint(page("49.6020", "2026-10-21", "2026-10-22 18:41 UTC"))
  assert.equal(a, b)
  assert.doesNotMatch(visibleContent(page("49.6020", "2026-10-21")), /next_f|build-/)
})

test("fingerprint changes when a price or a data date changes (new ECB observation)", () => {
  const base = fingerprint(page("49.6020", "2026-10-21"))
  assert.notEqual(fingerprint(page("49.6280", "2026-10-21")), base)
  // Same rate, but a new ECB business day was published: a real new observation.
  assert.notEqual(fingerprint(page("49.6020", "2026-10-22")), base)
})

test("the footer's About and Privacy links are no change of the page (task E1); the rest of the footer is", () => {
  const foot = (text: string, links: string) => `<body><h1>USD vs TRY</h1><footer><span>${text}</span><a href="/method/">Method</a>${links}</footer></body>`
  const nav = '<nav data-site-links="" aria-label="About this site" class="x"><a href="/about/">About</a><a href="/privacy/">Privacy</a></nav>'
  const before = fingerprint(foot("Data from ECB", ""))
  assert.equal(fingerprint(foot("Data from ECB", nav)), before)
  assert.equal(fingerprint(foot("Data from ECB", nav.replace("About</a>", "Hakkında</a>"))), before)
  assert.notEqual(fingerprint(foot("Data from the ECB", nav)), before)
  assert.notEqual(fingerprint(foot("Data from ECB", nav.replace(' data-site-links=""', ""))), before)
  assert.match(fs.readFileSync(new URL("../components/FooterSiteLinks.tsx", import.meta.url), "utf8"), /<nav data-site-links="" aria-label/) // first attribute, as matched
})

test("same content rebuilt → previous lastmod carried, not moved to today", () => {
  const prev = { "/usd-vs-try/": { fingerprint: "abc", lastmod: "2026-10-01" } }
  const { manifest, summary } = nextManifest(prev, { "/usd-vs-try/": "abc" }, "2026-10-22")
  assert.equal(manifest["/usd-vs-try/"].lastmod, "2026-10-01")
  assert.deepEqual(summary, { carried: 1, changed: 0, added: 0, unknown: 0 })
})

test("changed content → today; new URL → today", () => {
  const prev = { "/usd-vs-try/": { fingerprint: "abc", lastmod: "2026-10-01" } }
  const { manifest, summary } = nextManifest(prev, { "/usd-vs-try/": "xyz", "/new-page/": "n1" }, "2026-10-22")
  assert.equal(manifest["/usd-vs-try/"].lastmod, "2026-10-22")
  assert.equal(manifest["/new-page/"].lastmod, "2026-10-22")
  assert.deepEqual(summary, { carried: 0, changed: 1, added: 1, unknown: 0 })
})

test("no previous manifest → no lastmod at all (never a made-up date)", () => {
  const { manifest, summary } = nextManifest(null, { "/": "a", "/usd-vs-try/": "b" }, "2026-10-22")
  assert.equal(manifest["/"].lastmod, null)
  assert.equal(summary.unknown, 2)
  const xml = sitemapXml("https://currencyversus.com", manifest, ["/", "/usd-vs-try/"])
  assert.doesNotMatch(xml, /<lastmod>/)
  assert.match(xml, /<loc>https:\/\/currencyversus.com\/usd-vs-try\/<\/loc>/)
})

test("unknown date stays unknown while content is unchanged, becomes real at the first change", () => {
  const prev = { "/a/": { fingerprint: "f1", lastmod: null } }
  assert.equal(nextManifest(prev, { "/a/": "f1" }, "2026-10-22").manifest["/a/"].lastmod, null)
  assert.equal(nextManifest(prev, { "/a/": "f2" }, "2026-10-23").manifest["/a/"].lastmod, "2026-10-23")
})

test("manifest validator rejects malformed input", () => {
  assert.equal(isManifest({ "/a/": { fingerprint: "x", lastmod: "2026-10-22" } }), true)
  assert.equal(isManifest({ "/a/": { fingerprint: "x", lastmod: "yesterday" } }), false)
  assert.equal(isManifest([]), false)
  assert.equal(isManifest("<html>404</html>"), false)
})

// Markup as the pages render it (React comment nodes between text parts).
const pilotPage = (rate: string, rateDate: string, builtAt: string) =>
  `<body><h1>US dollar to Turkish lira</h1><p>1 USD = ${rate} TRY</p>
   <p>Rate date: <!-- -->${rateDate}<!-- --> · Last checked: <!-- -->${builtAt} (when this page was built)</p></body>`
const metalPage = (price: string, providerTime: string) =>
  `<body><h1>Gold price in USD</h1><div><span>Price in USD</span><span>${price} USD</span></div>
   <div><span>Provider update</span><span>${providerTime}</span></div></body>`

test("fingerprint ignores the build time on new-layout pages, not the rate or its date", () => {
  const base = fingerprint(pilotPage("42.2710", "2026-11-13", "2026-11-15 18:40 UTC"))
  assert.equal(fingerprint(pilotPage("42.2710", "2026-11-13", "2026-11-16 03:10 UTC")), base) // rebuilt, same data
  assert.notEqual(fingerprint(pilotPage("42.2711", "2026-11-13", "2026-11-15 18:40 UTC")), base) // rate moved
  assert.notEqual(fingerprint(pilotPage("42.2710", "2026-11-16", "2026-11-15 18:40 UTC")), base) // new ECB day
})

test("fingerprint ignores the provider's update time on metal pages, not the price", () => {
  const base = fingerprint(metalPage("3,887.6", "2026-11-15 18:29 UTC"))
  assert.equal(fingerprint(metalPage("3,887.6", "2026-11-16 18:29 UTC")), base) // weekend poll, same price
  assert.notEqual(fingerprint(metalPage("3,887.7", "2026-11-15 18:29 UTC")), base) // price moved
  // only these two stamps are dropped: any other time in the text still counts
  assert.match(visibleContent(`<p>Data time 2026-11-15 18:29 UTC</p>`), /18:29 UTC/)
})

// Turkish gold pages (task C3-5): the provider's time is masked the same way,
// the price is not.
test("fingerprint: Turkish provider time ignored, Turkish price change caught", () => {
  const tr = (price: string, time: string) =>
    `<html lang="tr"><body><p>1 gram altın = ${price} TL</p><p>Fiyat zamanı (sağlayıcının bildirdiği): <!-- -->${time}<!-- --> · Kaynak: gold-api.com</p></body></html>`
  assert.equal(fingerprint(tr("5.754,2", "21.11.2026 14:55 UTC")), fingerprint(tr("5.754,2", "21.11.2026 15:10 UTC")))
  assert.notEqual(fingerprint(tr("5.754,2", "21.11.2026 14:55 UTC")), fingerprint(tr("5.760,8", "21.11.2026 14:55 UTC")))
})

test("C1 ek-1: the narrow-screen menu button is not content — a page with it has the fingerprint it had without it", () => {
  const row = `<nav aria-label="Main"><ul class="flex flex-wrap items-center max-[430px]:hidden"><li><a href="/currencies/">Currencies</a></li></ul></nav>`
  const menu = (w: number) => `<details class="min-[${w}px]:hidden"><summary class="x"><span class="font-semibold">Menu</span></summary><ul><li><a href="/currencies/">Currencies</a></li><li><a href="/tr/" hrefLang="tr" lang="tr">Türkçe</a></li></ul></details>`
  const page = (header: string, body: string) => `<html><body><header>${header}</header><main><p>${body}</p></main></body></html>`
  const before = page(row, "1 USD = 0.93423 EUR")
  assert.equal(fingerprint(page(menu(390) + row, "1 USD = 0.93423 EUR")), fingerprint(before))
  assert.equal(fingerprint(page(menu(430) + row, "1 USD = 0.93423 EUR")), fingerprint(before))
  assert.doesNotMatch(visibleContent(page(menu(430) + row, "x")), /Menu/)
  // the content beside it still counts, and so does the language button of the row
  assert.notEqual(fingerprint(page(menu(430) + row, "1 USD = 0.93424 EUR")), fingerprint(before))
  const lang = `<details><summary>Language EN</summary><ul><li><a href="/tr/">Türkçe</a></li></ul></details>`
  assert.match(visibleContent(page(menu(430) + row + lang, "x")), /Currencies Language EN Türkçe x/)
})

// Spanish, Portuguese and French home and gold pages: the line is read from the
// component, so a reworded label fails here instead of moving lastmod again.
test("fingerprint: Spanish, Portuguese and French provider time ignored; price, label and other times caught", () => {
  for (const [file, price, moved] of [
    ["es/EsGoldPage.tsx", "3.657,75 USD", "3.657,76 USD"],
    ["es/EsHomeList.tsx", "3.657,75 USD", "3.657,76 USD"],
    ["pt/PtGoldPage.tsx", "R$ 667,45", "R$ 667,46"],
    ["pt/PtHomeList.tsx", "R$ 667,45", "R$ 667,46"],
    ["fr/FrGoldPage.tsx", "3 417,2 €", "3 417,3 €"],
    ["fr/FrHomeList.tsx", "3 417,2 €", "3 417,3 €"],
  ]) {
    const source = fs.readFileSync(new URL(`../components/${file}`, import.meta.url), "utf8")
    const label = source.match(/(Hora del precio|Horário do preço|Heure du cours)[^\n]*?(?=\{(?:es|pt|fr)UtcTime\()/)?.[0].replace(/\{"(\s)"\}/g, "<!-- -->$1<!-- -->")
    assert.ok(label, `${file}: no provider time line`)
    const page = (p: string, time: string, l = label) => `<body><p>${p}</p><p>${l}<!-- -->${time}<!-- --> · gold-api.com</p></body>`
    const base = fingerprint(page(price, "20/12/2026 16:27 UTC"))
    assert.equal(fingerprint(page(price, "20/12/2026 17:44 UTC")), base, `${file}: a new poll time`)
    assert.equal(fingerprint(page(price, "21/12/2026 06:05 UTC")), base, `${file}: a new poll day`)
    assert.notEqual(fingerprint(page(moved, "20/12/2026 16:27 UTC")), base, `${file}: the price moved`)
    // every such line of a page, not only the first
    const twice = (time: string) => fingerprint(page(price, time) + page(price, time))
    assert.equal(twice("20/12/2026 17:44 UTC"), twice("20/12/2026 16:27 UTC"), `${file}: two lines`)
    // the label itself stays in the text, and so does a time that is not the provider's
    assert.match(visibleContent(page(price, "20/12/2026 16:27 UTC")), /\((según el proveedor|informado pelo fornecedor|indiquée par le fournisseur)\): · gold-api\.com/, file)
    assert.match(visibleContent("<p>UTC: 20/12/2026 16:27 UTC</p>"), /16:27 UTC/)
  }
})
