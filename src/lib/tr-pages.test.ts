// Turkish pilot pages (task C3-1b): src/lib/tr-pages.ts and its wiring.
import { test } from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { TR_HOME, TR_PAGES, TR_PAIRS, TR_NAV, TR_HEADER, trCrumbs } from "./tr-pages.ts"
import { hreflangFor, alternatesFor, languageLinksFor } from "./i18n-pages.ts"
import { breadcrumbSchema } from "./breadcrumbs.ts"
import { routeCatalog } from "./routes.ts"
import { ES_PAIRS } from "./es-pages.ts"
import { PT_PAIRS } from "./pt-pages.ts"
import { FR_PAIRS } from "./fr-pages.ts"

const SRC = path.join(path.dirname(fileURLToPath(import.meta.url)), "..")
const read = (...p: string[]) => fs.readFileSync(path.join(SRC, ...p), "utf8")
const S = "https://currencyversus.com"

test("five pages: ASCII addresses under /tr/, each paired with a generated English page", () => {
  assert.deepEqual(TR_PAGES.map((p) => [p.tr, p.en]), [
    ["/tr/dolar-tl/", "/usd-vs-try/"],
    ["/tr/euro-tl/", "/eur-vs-try/"],
    ["/tr/gram-altin/", "/gold-vs-try/"],
    ["/tr/ons-altin/", "/gold-vs-usd/"],
    ["/tr/yontem/", "/method/"],
  ])
  const catalog = new Set(routeCatalog())
  for (const p of TR_PAGES) {
    assert.match(p.tr, /^\/tr\/[a-z-]+\/$/, `${p.tr}: ASCII letters only`)
    assert.ok(p.en === "/method/" || catalog.has(p.en.slice(1, -1)), `${p.en} is not a generated page`)
    assert.ok(fs.existsSync(path.join(SRC, "app", "(tr)", ...p.tr.split("/").filter(Boolean), "page.tsx")), `${p.tr}: page missing`)
  }
})

// the Spanish version of an English page, if any (task C7-1)
const esOf = (en: string) => ES_PAIRS.find((p) => p.en === en)?.es
// and the Portuguese one (task C7-2)
const ptOf = (en: string) => PT_PAIRS.find((p) => p.en === en)?.pt
// and the French one (task C7-3)
const frOf = (en: string) => FR_PAIRS.find((p) => p.en === en)?.fr

test("hreflang: both directions and x-default (English) on the six pairs only; canonical is the page itself", () => {
  for (const p of TR_PAIRS) {
    const es = esOf(p.en)
    const pt = ptOf(p.en)
    const fr = frOf(p.en)
    const want = { en: S + p.en, tr: S + p.tr, ...(es ? { es: S + es } : {}), ...(pt ? { pt: S + pt } : {}), ...(fr ? { fr: S + fr } : {}), "x-default": S + p.en }
    assert.deepEqual(hreflangFor(p.en), want)
    assert.deepEqual(hreflangFor(p.tr), want) // the same set from either side: two-way by construction
    assert.deepEqual(alternatesFor(p.tr), { canonical: S + p.tr, languages: want })
    assert.deepEqual(alternatesFor(p.en), { canonical: S + p.en, languages: want })
  }
  for (const other of ["/usd-vs-eur/", "/try-vs-usd/", "/gold-vs-gbp/", "/silver-vs-try/", "/metals/", "/currencies/", "/tr/gumus/"]) {
    assert.equal(hreflangFor(other), null, other)
    assert.deepEqual(alternatesFor(other), { canonical: S + other }, other)
  }
})

test("language link: \"Türkçe\" on the English page, \"English\" on the Turkish one, none elsewhere", () => {
  assert.deepEqual(languageLinksFor("/usd-vs-try/"), [{ href: "/tr/dolar-tl/", label: "Türkçe", lang: "tr" }])
  assert.deepEqual(languageLinksFor("/tr/dolar-tl/"), [{ href: "/usd-vs-try/", label: "English", lang: "en" }])
  assert.deepEqual(languageLinksFor("/method/"), [{ href: "/tr/yontem/", label: "Türkçe", lang: "tr" }, { href: "/es/metodo/", label: "Español", lang: "es" }, { href: "/pt/metodo/", label: "Português", lang: "pt" }, { href: "/fr/methode/", label: "Français", lang: "fr" }])
  assert.deepEqual(languageLinksFor("/tr/ons-altin/"), [{ href: "/gold-vs-usd/", label: "English", lang: "en" }, { href: "/es/precio-del-oro/", label: "Español", lang: "es" }])
  for (const other of ["/usd-vs-eur/", "/try-vs-usd/", "/gold-vs-gbp/", "/currencies/"]) assert.deepEqual(languageLinksFor(other), [], other)
})

test("Turkish trail: Ana sayfa (/tr/) › the page, two real pages; BreadcrumbList the same", () => {
  for (const p of TR_PAGES) assert.deepEqual(trCrumbs(p.tr), [{ name: "Ana sayfa", path: "/tr/" }, { name: p.crumb, path: p.tr }], p.tr)
  const schema = breadcrumbSchema(trCrumbs("/tr/gram-altin/")) as { itemListElement: { position: number; name: string; item: string }[] }
  assert.deepEqual(schema.itemListElement.map((i) => [i.position, i.name, i.item]), [
    [1, "Ana sayfa", `${S}/tr/`], [2, "Gram altın", `${S}/tr/gram-altin/`],
  ])
  assert.throws(() => trCrumbs(TR_HOME.tr)) // the home has no trail
})

test("Turkish menu and logo stay inside the Turkish pages: Döviz, Altın, Yöntem", () => {
  assert.deepEqual(TR_NAV.map((n) => [n.label, n.href]), [["Döviz", "/tr/#doviz"], ["Altın", "/tr/#altin"], ["Yöntem", "/tr/yontem/"]])
  assert.deepEqual(TR_HEADER, { nav: TR_NAV, home: "/tr/", navLabel: "Ana menü", lang: "tr", languageLabel: "Dil", logoLabel: "CurrencyVersus ana sayfası", menuLabel: "Menü" })
  assert.match(read("components", "Header.tsx"), /<Link href=\{home\} aria-label=\{logoLabel\} className/)
  const list = read("components", "tr", "TrHomeList.tsx")
  for (const id of ["doviz", "altin"]) assert.ok(list.includes(`<section id="${id}"`), id)
})

test("Turkish home: paired with /, lists the five pages with the detail pages' own conversion", () => {
  assert.deepEqual(TR_HOME, { tr: "/tr/", en: "/" })
  assert.deepEqual(languageLinksFor("/"), [{ href: "/tr/", label: "Türkçe", lang: "tr" }, { href: "/es/", label: "Español", lang: "es" }, { href: "/pt/", label: "Português", lang: "pt" }, { href: "/fr/", label: "Français", lang: "fr" }])
  assert.deepEqual(languageLinksFor("/tr/"), [{ href: "/", label: "English", lang: "en" }, { href: "/es/", label: "Español", lang: "es" }, { href: "/pt/", label: "Português", lang: "pt" }, { href: "/fr/", label: "Français", lang: "fr" }])
  assert.match(read("app", "(en)", "page.tsx"), /alternates: alternatesFor\("\/"\)[\s\S]*languageLinks=\{languageLinksFor\("\/"\)\}/)
  assert.match(read("app", "(en)", "HomeClient.tsx"), /<Header width="max-w-6xl" languageLinks=\{languageLinks\} \/>/)
  assert.doesNotMatch(read("app", "site-metadata.ts"), /languages/) // would reach the 404
  const page = read("app", "(tr)", "tr", "page.tsx")
  const list = read("components", "tr", "TrHomeList.tsx")
  for (const p of TR_PAGES) assert.ok((page + list).includes(`href="${p.tr}"`), p.tr)
  for (const call of [/getInitialRateData\("USD", "TRY"\)/, /getInitialRateData\("EUR", "TRY"\)/, /getBuildTimeMetalPrice\("XAU"\)/]) assert.match(page, call) // build-time → static HTML
  assert.match(list, /formatSignificant\(valueOfWeight\(1, unit, conv\.rate\), conv\.significant\)/)
  assert.match(list, /c\.status === "stale"/) // saved data is said to be saved
})

test("wiring: lang=\"tr\" root layout; every Turkish page uses its own alternates and the shell; English pages link back", () => {
  assert.match(read("app", "(tr)", "layout.tsx"), /<SiteDocument lang="tr" webAppSchema=\{false\}>/)
  for (const p of TR_PAGES) {
    const page = read("app", "(tr)", ...p.tr.split("/").filter(Boolean), "page.tsx")
    assert.ok(page.includes(`const PATH = "${p.tr}"`), p.tr)
    assert.match(page, /return trPageMetadata\(PATH, TITLE, DESCRIPTION\)/) // canonical + hreflang via alternatesFor (tr-metadata.ts)
    assert.match(page, /<TrPageShell path=\{PATH\}/)
  }
  // the shared frame of the pages in other languages (task C7-1), with the Turkish words
  assert.match(read("components", "tr", "TrPageShell.tsx"), /return <LocalePageShell lang="tr" \{\.\.\.props\} \/>/)
  const shell = read("components", "LocalePageShell.tsx")
  assert.match(shell, /<Header width=\{width\} \{\.\.\.s\.header\} current=\{page\?\.section\} languageLinks=\{languageLinksFor\(path\)\} \/>/)
  assert.match(shell, /<Breadcrumbs crumbs=\{s\.crumbs\(path\)\} label=\{s\.crumbsLabel\} \/>/)
  assert.match(shell, /  tr: \{\n    header: TR_HEADER,\n    home: TR_HOME\.tr,\n    section: trSection,\n    crumbs: trCrumbs,\n    crumbsLabel: "Sayfa yolu",/)
  const header = read("components", "Header.tsx")
  assert.match(header, /nav = NAV,/) // the English menu unless a page hands in its own
  assert.match(header, /hrefLang=\{link\.lang\}\s+lang=\{link\.lang\}/)
  // English side: hreflang through alternatesFor, the links through languageLinksFor, on the server
  const pairPage = read("app", "(en)", "[pair]", "page.tsx")
  assert.equal((pairPage.match(/alternates: alternatesFor\(/g) ?? []).length, 3) // currency (title test, task C1; the others) and metal pages
  assert.match(read("app", "(en)", "method", "page.tsx"), /alternates: alternatesFor\("\/method\/"\)[\s\S]*languageLinks=\{languageLinksFor\("\/method\/"\)\}/)
  assert.match(pairPage, /languageLinks=\{languageLinksFor\(pairPath\(base, target\)\)\}/)
  assert.match(pairPage, /languageLinks=\{languageLinksFor\(pairPath\(metal, target\)\)\}/)
  assert.match(read("app", "(en)", "[pair]", "PilotPairPageClient.tsx"), /<Header width="max-w-3xl lg:max-w-6xl" current="currencies" languageLinks=\{languageLinks\} \/>/)
  assert.match(read("app", "(en)", "[pair]", "MetalPageClient.tsx"), /languageLinks=\{languageLinks\} \/>/)
})

test("discovery: the Turkish home and five pages in the sitemap, checked after every build, and linked to each other", () => {
  const ROOT = path.join(SRC, "..")
  const sitemap = fs.readFileSync(path.join(ROOT, "scripts", "sitemap-lastmod.mjs"), "utf8")
  assert.match(sitemap, /import \{ TR_PAIRS \} from "\.\.\/src\/lib\/tr-pages\.ts"/)
  assert.match(sitemap, /const urls = \[[^\n]*\.\.\.TR_PAIRS\.map\(\(p\) => p\.tr\)\]/)
  assert.equal(1 + 3 + routeCatalog().length + TR_PAIRS.length, 259) // home, 3 indexes, 249 pair/metal pages, 6 Turkish
  const build = JSON.parse(fs.readFileSync(path.join(ROOT, "package.json"), "utf8")).scripts.build as string
  assert.match(build, /npm run verify:i18n &&/)
  // every Turkish page links the other four (the shell renders the list)
  const shell = read("components", "LocalePageShell.tsx")
  assert.match(shell, /pages: TR_PAGES\.map\(\(p\) => \(\{ path: p\.tr, crumb: p\.crumb \}\)\),/)
  assert.match(shell, /\{s\.pages\.filter\(\(p\) => p\.path !== path\)\.map\(\(p\) => \(/)
  assert.match(shell, /<Link\s+href=\{p\.path\}\s+className="inline-flex items-center min-h-\[44px\]/)
})
