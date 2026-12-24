// Pages in more than one language, in out/ (tasks C3-5, C7-0). Fails the
// build on any problem.
//
// Every set of versions (src/lib/i18n-pages.ts: an English page and its
// versions in other languages):
// - each version: its <html lang>, canonical is the page itself;
// - hreflang: every version plus x-default → the English page, the same list
//   on every version (written here from the set, not from hreflangFor), each
//   pointing to a page in out/; no other page carries hreflang;
// - the visible language links on every version: one to each other version,
//   named in that language, in LOCALES order;
// - (task C1-2) below 430 px one menu button holds the row's links, the
//   language versions too, its word in the page's language;
// - (task D2-1) those links sit in the header's one language button, a
//   <details> whose <summary> reads "Language EN" / "Dil TR" … (the word
//   hidden below 640 px, the code always shown), and nowhere else in the
//   header; the logo leads to the language's own home and is named in that
//   language ("CurrencyVersus ana sayfası"), the names written out here;
// Turkish pages (the home /tr/ and its five pages, src/lib/tr-pages.ts):
// - breadcrumb trail: BreadcrumbList with the Turkish names, and the visible
//   trail with the same links ("Ana sayfa" → /tr/); none on /tr/ itself;
// - logo and menu stay inside the Turkish pages (Döviz, Altın, Yöntem, then
//   the language links), and the menu's sections exist on /tr/;
// - /tr/: the five pages listed, four of them with exactly the English page's figure;
// - its own share.png (1200x630 PNG, complete) in og:image and twitter:image;
// - links to the other four Turkish pages;
// - currency pages: the TCMB note in view under the result, no TCMB figure (task D2b-2);
//   the same sentence, exactly once, on every Turkish by-year page; "resmî" (task D2b ek-1);
// - currency pages: the 7 Turkish chart tabs and the line, and the same rate
//   as the English page in Turkish format ("1 USD = 50.572 TRY" ⇔ "1 dolar = 50,572 TL");
// - currency pages' history table: the English table's seven rows, figure for
//   figure, in Turkish formats, with the same neutral colours and arrows;
// - gold pages: the build-time price in the static HTML, the English page's
//   figure in Turkish format (per gram in TL; per troy ounce in USD).
// Spanish pages (task C7-1: the home /es/, four pages, one by-year page,
// src/lib/es-pages.ts), the same way:
// - trail (BreadcrumbList and visible: "Inicio" → /es/), menu (Divisas, Oro,
//   Método, then the language links), share image, links to the other Spanish pages;
// - /es/: three values, each exactly the English page's figure in its pair's
//   format (task D2-5: "1 EUR = 1,0704 USD" but "1 USD = 19.989 MXN");
// - currency pages: the 7 Spanish chart tabs, the line, the same rate as the
//   English page ("1 EUR = 1.0801 USD" ⇔ "1 EUR = 1,0801 USD"; the peso pair
//   in Mexico's format, the English figure unchanged), the history table row
//   for row; the peso page says it is not Banco de México's FIX;
// - gold page: per troy ounce and per gram, the English page's figures;
// - USD/MXN on every Spanish page, text, titles, descriptions and the share
//   image's text (task D2-5): the English page's figure, never Spain's format.
// Portuguese pages (task C7-2: the home /pt/, four pages, one by-year page,
// src/lib/pt-pages.ts), the same way, with the symbols in front
// ("1 USD = 5.7035 BRL" ⇔ "US$ 1 = R$ 5,7035"); the real pages say they are
// not Banco Central do Brasil's PTAX; the gold page in reals per gram and ounce.
// French pages (task C7-3: the home /fr/, four pages, one by-year page,
// src/lib/fr-pages.ts), the same way, with the euro sign after the figure
// ("1 EUR = 1.0801 USD" ⇔ "1 € = 1,0801 USD"); the Swiss franc page and the
// method page say another rate may apply to official transactions in
// Switzerland; the gold page in euros per troy ounce and gram; and French
// spacing in the raw text: a no-break space, never a plain one, before
// : ; ? ! and inside « », and in grouped numbers.
// (The by-year pages' figures: scripts/verify-by-year.mjs.)
// Glyphs (task C7-3): every character of every page's visible text is in each
// of the site's three web fonts (src/app/fonts/*.woff2, the files of each
// family), except a few symbols a system font draws on purpose. A character
// the fonts lack (U+202F, the narrow no-break space of French thousands) would
// come from another font, at another width.
// JavaScript (task C7-0): a language's words reach only its own pages. No
// page loads a script holding another language's text (English pages hold
// none but English); each language's own pages do hold theirs (so the check
// cannot pass by finding nothing).
import fs from "node:fs"
import path from "node:path"
import { LOCALE_PAGES } from "../src/lib/i18n-pages.ts"
import { woff2CodePoints } from "../src/lib/glyphs.ts"
import { LOCALES } from "../src/lib/i18n.ts"
import { TR_HOME, TR_PAGES, TR_PAIRS, TR_INFO_PAGES, trCrumbs } from "../src/lib/tr-pages.ts"
import { trNumber } from "../src/lib/format-tr.ts"
import { TR_PERIOD_SHORT, TR_SAVED_DATA } from "../src/lib/pilot-format-tr.ts"
import { TR_CHART, TR_TWO_DATES, TR_DIRECTION, TR_METAL_CONVERTER } from "../src/lib/ui-tr.ts"
import { ES_HOME, ES_PAGES, ES_PAIRS, esCrumbs } from "../src/lib/es-pages.ts"
import { ES_PERIOD_SHORT, ES_SAVED_DATA } from "../src/lib/pilot-format-es.ts"
import { ES_CHART, ES_TWO_DATES, ES_DIRECTION, ES_METAL_CONVERTER } from "../src/lib/ui-es.ts"
import { PT_HOME, PT_PAGES, PT_PAIRS, ptCrumbs } from "../src/lib/pt-pages.ts"
import { PT_PERIOD_SHORT, PT_SAVED_DATA } from "../src/lib/pilot-format-pt.ts"
import { PT_CHART, PT_TWO_DATES, PT_DIRECTION, PT_METAL_CONVERTER } from "../src/lib/ui-pt.ts"
import { FR_HOME, FR_PAGES, FR_PAIRS, frCrumbs } from "../src/lib/fr-pages.ts"
import { FR_PERIOD_SHORT, FR_SAVED_DATA } from "../src/lib/pilot-format-fr.ts"
import { FR_CHART, FR_TWO_DATES, FR_DIRECTION, FR_METAL_CONVERTER } from "../src/lib/ui-fr.ts"

const SITE = "https://currencyversus.com"
const outDir = path.resolve(process.cwd(), process.argv[2] ?? "out")
const problems = []
const fail = (page, what) => problems.push(`${page}: ${what}`)
const html = (p) => { const f = path.join(outDir, p, "index.html"); return fs.existsSync(f) ? fs.readFileSync(f, "utf8") : null }
const decode = (s) => s.replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&")
const text = (h) => decode(h.replace(/<script\b[\s\S]*?<\/script>/g, " ").replace(/<style\b[\s\S]*?<\/style>/g, " ").replace(/<!-- -->/g, "").replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ")
const alternates = (h) => Object.fromEntries([...h.matchAll(/<link rel="alternate" hrefLang="([^"]+)" href="([^"]+)"\/>/g)].map((m) => [m[1], m[2]]))
const fileFor = (url) => path.join(outDir, url.replace(SITE, ""), "index.html")

let checks = 0
const ok = (cond, page, what) => { checks++; if (!cond) fail(page, what) }

// A language's name in that language: the text of a link to it (written out
// here, not imported, so that a wrong LANGUAGE_NAME fails too).
const NAME = { en: "English", tr: "Türkçe", es: "Español", pt: "Português", fr: "Français" }
// the header of each language (task D2-1): logo target and name, the language button's word;
// the menu button below 430 px (task C1-2)
const HEADER = {
  en: { home: "/", logo: "CurrencyVersus home", button: "Language", menu: "Menu" },
  tr: { home: "/tr/", logo: "CurrencyVersus ana sayfası", button: "Dil", menu: "Menü" },
  es: { home: "/es/", logo: "CurrencyVersus, página de inicio", button: "Idioma", menu: "Menú" },
  pt: { home: "/pt/", logo: "CurrencyVersus, página inicial", button: "Idioma", menu: "Menu" },
  fr: { home: "/fr/", logo: "CurrencyVersus, page d’accueil", button: "Langue", menu: "Menu" },
}
// The header in two parts (task C1-2): the menu button shown below 430 px, and the
// rest — the logo and the row shown from 430 px. Both are in the HTML.
const NARROW = /<details class="min-\[430px\]:hidden">[\s\S]*?<\/details>/
function headerParts(h) {
  const header = h.match(/<header[\s\S]*?<\/header>/)?.[0] ?? ""
  const narrow = header.match(NARROW)?.[0] ?? ""
  return { header: header.replace(NARROW, ""), narrow }
}
const linksOf = (h) => [...h.matchAll(/<a\b[^>]*?href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)].map((m) => `${text(m[2]).replace(/ /g, "")}→${m[1]}`).join(" ")
// the menu button holds the row's links, the logo aside, in the same order
function sameMenu(header, narrow, page, lang) {
  ok(narrow !== "", page, "no menu button for narrow screens")
  ok(/<ul class="flex flex-wrap items-center max-\[430px\]:hidden">/.test(header), page, "the menu row is not hidden below 430 px")
  const summary = text(narrow.match(/<summary\b[^>]*>([\s\S]*?)<\/summary>/)?.[1] ?? "").trim()
  ok(summary === HEADER[lang].menu, page, `menu button reads "${summary}", not "${HEADER[lang].menu}"`)
  const row = linksOf(header).split(" ").slice(1).join(" ")
  ok(linksOf(narrow) === row, page, `menu button links "${linksOf(narrow)}" ≠ row "${row}"`)
}

// ---------------------------------------------------------------------------
// Every set of versions
const sets = new Map()
for (const p of LOCALE_PAGES) {
  if (!sets.has(p.en)) sets.set(p.en, [["en", p.en]])
  sets.get(p.en).push([p.lang, p.path])
}
const paired = new Set()
for (const [en, members] of sets) {
  const versions = [...members].sort((a, b) => LOCALES.indexOf(a[0]) - LOCALES.indexOf(b[0]))
  ok(new Set(versions.map(([l]) => l)).size === versions.length, en, `two versions in one language: ${versions.map((v) => v.join(" ")).join(", ")}`)
  const want = { ...Object.fromEntries(versions.map(([l, p]) => [l, `${SITE}${p}`])), "x-default": `${SITE}${en}` }
  for (const [lang, p] of versions) {
    paired.add(p)
    const h = html(p)
    if (!h) { fail(p, "missing from out/"); continue }
    ok(new RegExp(`^<!DOCTYPE html><html lang="${lang}"[ >]`).test(h), p, `not lang="${lang}"`)
    ok(h.includes(`<link rel="canonical" href="${SITE}${p}"/>`), p, "canonical is not the page itself")
    const alt = alternates(h)
    ok(JSON.stringify(alt) === JSON.stringify(want), p, `hreflang ${JSON.stringify(alt)} ≠ ${JSON.stringify(want)}`)
    for (const url of Object.values(alt)) ok(fs.existsSync(fileFor(url)), p, `hreflang target ${url} is not a page in out/`)
    const { header, narrow } = headerParts(h)
    sameMenu(header, narrow, p, lang)
    const links = [...header.matchAll(/<a href="([^"]+)" hrefLang="([^"]+)" lang="([^"]+)"[^>]*>([^<]*)<\/a>/g)].map((m) => `${m[4]}→${m[1]} (${m[2]}/${m[3]})`).join(" ")
    const wanted = versions.filter(([l]) => l !== lang).map(([l, q]) => `${NAME[l]}→${q} (${l}/${l})`).join(" ")
    ok(links === wanted, p, `language links "${links}" ≠ "${wanted}"`)
    // one language button holding all of them, labelled with this page's language
    const menus = [...header.matchAll(/<details\b[^>]*>\s*<summary\b[^>]*>([\s\S]*?)<\/summary>([\s\S]*?)<\/details>/g)]
    ok(menus.length === 1, p, `${menus.length} language buttons in the header, not 1`)
    const button = menus.map((m) => text(m[1]).trim()).join(" | ")
    ok(button === `${HEADER[lang].button} ${lang.toUpperCase()}`, p, `language button reads "${button}", not "${HEADER[lang].button} ${lang.toUpperCase()}"`)
    const inMenu = menus.map((m) => [...m[2].matchAll(/<a href="([^"]+)" hrefLang="([^"]+)" lang="([^"]+)"[^>]*>([^<]*)<\/a>/g)].map((a) => `${a[4]}→${a[1]} (${a[2]}/${a[3]})`).join(" ")).join(" | ")
    ok(inMenu === wanted, p, `links in the language button "${inMenu}" ≠ "${wanted}"`)
    // the logo: this language's home, named in this language
    const logo = header.match(/<a\b[^>]*>/)?.[0] ?? ""
    ok(logo.includes(`href="${HEADER[lang].home}"`) && logo.includes(`aria-label="${HEADER[lang].logo}"`), p, `logo ${logo} does not lead to ${HEADER[lang].home} named "${HEADER[lang].logo}"`)
  }
}

// ---------------------------------------------------------------------------
// About and Privacy (task E1, Görev 3): two links in every page's footer, once,
// in the page's language; Spanish, Portuguese and French lead to the English
// pages and say so (words and hreflang); in no menu. Written out here, not imported.
const SITE_LINKS = {
  en: "About→/about/ Privacy→/privacy/",
  tr: "Hakkında→/tr/hakkinda/ Gizlilik→/tr/gizlilik/",
  es: "Acercade(eninglés)→/about/(en) Privacidad(eninglés)→/privacy/(en)",
  pt: "Sobre(eminglês)→/about/(en) Privacidade(eminglês)→/privacy/(en)",
  fr: "Àpropos(enanglais)→/about/(en) Confidentialité(enanglais)→/privacy/(en)",
}
{
  let pages = 0
  for (const f of fs.readdirSync(outDir, { recursive: true }).map(String).filter((f) => f.endsWith(".html"))) {
    const h = fs.readFileSync(path.join(outDir, f), "utf8")
    const lang = h.match(/^<!DOCTYPE html><html lang="([a-z]+)"/)?.[1]
    if (!lang) continue // Next's internal _not-found shell
    pages++
    const page = "/" + f.split(path.sep).join("/").replace(/index\.html$/, "")
    const navs = [...h.matchAll(/<nav data-site-links=""[\s\S]*?<\/nav>/g)].map((m) => m[0])
    const footer = h.match(/<footer[\s\S]*?<\/footer>/)?.[0] ?? ""
    ok(navs.length === 1 && footer.includes(navs[0]), page, `${navs.length} blocks of About and Privacy links, expected one in the footer`)
    const links = [...(navs[0] ?? "").matchAll(/<a\b([^>]*)>([^<]*)<\/a>/g)].map((m) => `${m[2].replace(/ /g, "")}→${m[1].match(/href="([^"]+)"/)?.[1]}${m[1].includes('hrefLang="en"') ? "(en)" : ""}`).join(" ")
    ok(links === SITE_LINKS[lang], page, `footer links "${links}" ≠ "${SITE_LINKS[lang]}"`)
    const header = h.match(/<header[\s\S]*?<\/header>/)?.[0] ?? ""
    if (!/^\/(about|privacy|tr\/hakkinda|tr\/gizlilik)\/$/.test(page)) ok(!/href="\/(about|privacy|tr\/hakkinda|tr\/gizlilik)\/"/.test(header), page, "About or Privacy in the header")
  }
  ok(pages >= 291, "every page", `${pages} pages read`)
}
// the new pages, as served: one H1, the address, no half sentence about an owner nobody named
for (const [p, h1, words] of [
  ["/about/", "About CurrencyVersus", ["contact@currencyversus.com", "github.com/mangdasire1/currencyversus", "It does not show live rates."]],
  ["/privacy/", "Privacy", ["contact@currencyversus.com", "api.frankfurter.dev", "api.gold-api.com", "Cloudflare Web Analytics", "up to 10 hours", "up to 5 days", "up to 2.5 hours"]],
  ["/tr/hakkinda/", "CurrencyVersus hakkında", ["contact@currencyversus.com", "github.com/mangdasire1/currencyversus", "Canlı kur göstermez."]],
  ["/tr/gizlilik/", "Gizlilik", ["contact@currencyversus.com", "api.frankfurter.dev", "api.gold-api.com", "Cloudflare Web Analytics", "en fazla 10 saat", "en fazla 5 gün", "en fazla 2,5 saat"]],
]) {
  const h = html(p) ?? ""
  const h1s = [...h.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/g)].map((m) => decode(m[1].replace(/<[^>]+>/g, "")))
  ok(h1s.length === 1 && h1s[0] === h1, p, `H1 ${JSON.stringify(h1s)}`)
  for (const w of words) ok(text(h).includes(w), p, `"${w}" missing`)
  ok(!/\bnull\b|undefined|run by\s*\.|işleten:?\s*\./i.test(text(h)), p, "an empty owner sentence")
  ok(h.includes('<!--email_off--><a href="mailto:contact@currencyversus.com"'), p, "the address without the comments that stop Cloudflare from rewriting it")
}

// ---------------------------------------------------------------------------
// The Turkish pages

// The history table as text cells. Written without the site's formatters on
// purpose: a bug in format-tr.ts must not be able to agree with itself here.
function historyTable(h) {
  const s = h.match(/<section aria-labelledby="history-heading"[\s\S]*?<\/section>/)?.[0]
  if (!s) return null
  const cells = (row) => [...row.matchAll(/<(td|th)\b[^>]*>([\s\S]*?)<\/\1>/g)].map((c) => ({ html: c[0], text: text(c[2]).trim() }))
  const head = s.match(/<thead>[\s\S]*?<\/thead>/)?.[0] ?? ""
  const body = s.match(/<tbody>[\s\S]*?<\/tbody>/)?.[0] ?? ""
  return { columns: cells(head).map((c) => c.text), rows: [...body.matchAll(/<tr\b[\s\S]*?<\/tr>/g)].map((r) => cells(r[0])), text: text(s) }
}
const EN_PERIODS = ["1 Month", "3 Months", "6 Months", "1 Year", "3 Years", "5 Years", "10 Years"]
const TR_PERIODS = ["1 ay", "3 ay", "6 ay", "1 yıl", "3 yıl", "5 yıl", "10 yıl"]
const swapSeparators = (n) => n.replace(/[.,]/g, (c) => (c === "." ? "," : "."))
const dotted = (s) => s.replace(/(\d{4})-(\d{2})-(\d{2})/g, "$3.$2.$1")
const colour = (cell) => cell.html.match(/color:(#[0-9A-Fa-f]{6})/g)?.at(-1)?.slice(6).toUpperCase()

const slashed = (s) => s.replace(/(\d{4})-(\d{2})-(\d{2})/g, "$3/$2/$1")

// "1,234.5" → "1 234,5" (French groups with a no-break space, which text() reads as a space)
const frNum = (n) => n.replace(/[.,]/g, (c) => (c === "." ? "," : " "))
// What each language's table says, written out here (not imported).
const HISTORY = {
  tr: {
    columns: "Dönem|O zaman|Kullanılan gün|Değişim",
    periods: TR_PERIODS,
    now: (base, target, n, d) => `Şimdi: 1 ${base === "USD" ? "dolar" : "euro"} = ${swapSeparators(n)} TL (ECB referans kuru, ${dotted(d)})`,
    noData: "veri yalnızca",
    day: (s) => dotted(s).replace(/\bfor /, "istenen: "),
    change: (arrow, sign, int, dec, kind) => `${arrow}${sign}%${int},${dec} ${{ up: "yükseliş", down: "düşüş", unchanged: "değişmedi" }[kind]}`,
  },
  es: {
    columns: "Periodo|Entonces|Día usado|Variación",
    periods: ["1 mes", "3 meses", "6 meses", "1 año", "3 años", "5 años", "10 años"],
    now: (base, target, n, d) => `Ahora: 1 ${base} = ${swapSeparators(n)} ${target} (tipo de referencia del BCE, ${slashed(d)})`,
    noData: "datos solo desde",
    day: (s) => slashed(s).replace(/\bfor /, "solicitado: "),
    // text() folds the no-break space before "%" into a space; the raw HTML is checked for it below
    change: (arrow, sign, int, dec, kind) => `${arrow}${sign}${int},${dec} % ${{ up: "subida", down: "bajada", unchanged: "sin cambios" }[kind]}`,
  },
  // /es/dolar-peso-mexicano/ (task D1-2): the Spanish words with Mexico's
  // number format, 1,234.56 — the English page's figures unchanged
  "es-MX": {
    columns: "Periodo|Entonces|Día usado|Variación",
    periods: ["1 mes", "3 meses", "6 meses", "1 año", "3 años", "5 años", "10 años"],
    num: (n) => n,
    group: ",",
    now: (base, target, n, d) => `Ahora: 1 ${base} = ${n} ${target} (tipo de referencia del BCE, ${slashed(d)})`,
    noData: "datos solo desde",
    day: (s) => slashed(s).replace(/\bfor /, "solicitado: "),
    change: (arrow, sign, int, dec, kind) => `${arrow}${sign}${int}.${dec} % ${{ up: "subida", down: "bajada", unchanged: "sin cambios" }[kind]}`,
  },
  pt: {
    columns: "Período|Na época|Dia usado|Variação",
    periods: ["1 mês", "3 meses", "6 meses", "1 ano", "3 anos", "5 anos", "10 anos"],
    // symbols in front; text() folds the no-break space after the symbol into a space
    now: (base, target, n, d) => `Agora: ${SYMBOL[base]} 1 = ${SYMBOL[target]} ${swapSeparators(n)} (taxa de referência do BCE, ${slashed(d)})`,
    noData: "dados só a partir de",
    day: (s) => slashed(s).replace(/\bfor /, "pedido: "),
    change: (arrow, sign, int, dec, kind) => `${arrow}${sign}${int},${dec}% ${{ up: "alta", down: "queda", unchanged: "sem variação" }[kind]}`,
  },
  fr: {
    columns: "Période|À l’époque|Jour retenu|Variation",
    periods: ["1 mois", "3 mois", "6 mois", "1 an", "3 ans", "5 ans", "10 ans"],
    // text() folds the no-break spaces (thousands, before "%", before ":") into spaces;
    // the raw HTML is checked for them below
    num: frNum,
    group: " ",
    now: (base, target, n, d) => `Aujourd’hui : 1 ${SYMBOL[base]} = ${frNum(n)} ${target} (cours de référence de la BCE, ${slashed(d)})`,
    noData: "données disponibles seulement depuis",
    day: (s) => slashed(s).replace(/\bfor /, "demandé : "),
    change: (arrow, sign, int, dec, kind) => `${arrow}${sign}${int},${dec} % ${{ up: "hausse", down: "baisse", unchanged: "inchangé" }[kind]}`,
  },
}
const SYMBOL = { USD: "US$", EUR: "€", BRL: "R$" }

function checkHistory(page, trHtml, enHtml, base, target = "TRY", lang = "tr") {
  const L = HISTORY[lang]
  const t = historyTable(trHtml)
  const e = historyTable(enHtml)
  ok(t && e, page, "no history table in the static HTML")
  if (!t || !e) return
  ok(t.columns.join("|") === L.columns, page, `history columns "${t.columns.join("|")}"`)
  const now = e.text.match(new RegExp(`Now: 1 ${base} = ([\\d,.]+) ${target} \\(ECB reference rate of ([\\d-]+)\\)`))
  const nowTr = now && L.now(base, target, now[1], now[2])
  ok(nowTr && t.text.includes(nowTr), page, `history "now" line is not "${nowTr}"`)
  ok(t.rows.length === 7 && e.rows.length === 7, page, `history rows: ${t.rows.length}, English ${e.rows.length}`)
  if (t.rows.length !== 7 || e.rows.length !== 7) return
  e.rows.forEach(([period, then, day, change], i) => {
    const row = `history row "${L.periods[i]}"`
    const [trPeriod, trThen, trDay, trChange] = t.rows[i]
    ok(period.text.startsWith(EN_PERIODS[i]) && trPeriod.text.startsWith(L.periods[i]), page, `${row}: period "${trPeriod.text}"`)
    ok(/\d/.test(trThen.text) || trPeriod.text.includes(L.noData), page, `${row}: no value`)
    ok(trThen.text === (L.num ?? swapSeparators)(then.text), page, `${row}: then "${trThen.text}", English "${then.text}"`)
    ok(trDay.text === L.day(day.text), page, `${row}: used day "${trDay.text}", English "${day.text}"`)
    const m = change.text.match(/^(?:([▲▼]) ?)?([+-]?)(\d+)\.(\d\d)% ?(up|down|unchanged)$/)
    const wanted = m
      ? L.change(m[1] ? m[1] + " " : "", m[2], m[3].replace(/\B(?=(\d{3})+$)/g, L.group ?? "."), m[4], m[5])
      : change.text
    ok(trChange.text === wanted, page, `${row}: change "${trChange.text}", expected "${wanted}"`)
    const neutral = !m ? null : m[5] === "up" ? "#D99A4E" : m[5] === "down" ? "#52B6C4" : "#9AA1AE"
    ok(colour(trChange) === colour(change) && (!neutral || colour(trChange) === neutral), page, `${row}: colour ${colour(trChange)}, expected ${neutral}`)
  })
}

// written out here, not imported (src/lib/tr-official.ts): one sentence on the
// currency pages and on every Turkish by-year page (task D2b ek-1)
const TCMB_NOTE = "Vergi, muhasebe ve resmî işlemlerde geçerli kur çoğunlukla TCMB'nin açıkladığı kurdur; buradaki ECB kuru ondan farklı olabilir."
{
  const yearly = []
  const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) if (e.isDirectory()) walk(path.join(d, e.name)); else if (e.name === "index.html" && /[\\/]yillara-gore$/.test(d)) yearly.push(d) }
  walk(path.join(outDir, "tr"))
  ok(yearly.length >= 2, "/tr/", `${yearly.length} Turkish by-year pages, expected at least 2`)
  for (const d of yearly) {
    const page = "/" + path.relative(outDir, d).split(path.sep).join("/") + "/"
    const t = text(fs.readFileSync(path.join(d, "index.html"), "utf8"))
    ok(t.split(TCMB_NOTE).length === 2, page, "the TCMB note not exactly once")
    ok(!/[Rr]esmi\b/.test(t), page, "\"resmi\" without the circumflex")
    ok(!/TCMB[^.]{0,60}\d+[.,]\d/.test(t), page, "a figure next to TCMB")
  }
}
for (const p of [...TR_PAIRS, ...TR_INFO_PAGES]) {
  const tr = html(p.tr)
  const en = html(p.en)
  if (!tr || !en) continue // reported above

  // logo and menu: written out here, not imported, so that a wrong TR_NAV fails too
  const { header, narrow } = headerParts(tr)
  sameMenu(header, narrow, p.tr, "tr")
  const headerLinks = [...header.matchAll(/<a\b[^>]*?href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)].map((m) => `${text(m[2]).replace(/ /g, "")}→${m[1]}`).join(" ")
  const languages = (sets.get(p.en) ?? []).filter(([l]) => l !== "tr").sort((a, b) => LOCALES.indexOf(a[0]) - LOCALES.indexOf(b[0])).map(([l, q]) => `${NAME[l]}→${q}`).join(" ")
  const menu = `CurrencyVersus→/tr/ Döviz→/tr/#doviz Altın→/tr/#altin Yöntem→/tr/yontem/ ${languages}`
  ok(headerLinks === menu, p.tr, `header links "${headerLinks}" ≠ "${menu}"`)

  // breadcrumbs: structured data and the visible trail, Turkish names
  const list = [...tr.matchAll(/<script type="application\/ld\+json">([^<]*)<\/script>/g)].map((m) => JSON.parse(m[1])).find((j) => j["@type"] === "BreadcrumbList")
  const trail = tr.match(/<nav aria-label="Sayfa yolu"[\s\S]*?<\/nav>/)?.[0]
  if (p.tr === TR_HOME.tr) ok(!list && !trail, p.tr, "the Turkish home has a breadcrumb trail")
  else {
    const crumbs = trCrumbs(p.tr)
    const got = list ? list.itemListElement.map((i) => `${i.position}|${i.name}|${i.item}`).join(" ") : "none"
    ok(got === crumbs.map((c, i) => `${i + 1}|${c.name}|${SITE}${c.path}`).join(" "), p.tr, `BreadcrumbList ${got}`)
    const links = trail ? [...trail.matchAll(/<a\b[^>]*?href="([^"]+)"[^>]*>([^<]*)<\/a>/g)].map((m) => `${m[2]}→${m[1]}`).join(" ") : "none"
    ok(links === "Ana sayfa→/tr/" && text(trail).includes(crumbs[1].name), p.tr, `visible trail "${links}"`)
  }

  // share image
  const img = `${SITE}${p.tr}share.png`
  ok(tr.includes(`<meta property="og:image" content="${img}"/>`) && tr.includes(`<meta name="twitter:image" content="${img}"/>`), p.tr, "og:image / twitter:image is not its share.png")
  const alt = tr.match(/<meta property="og:image:alt" content="([^"]+)"/)?.[1]
  ok(alt && alt !== "CurrencyVersus" && /[çğıöşüİ]/.test(decode(alt)), p.tr, `og:image:alt ${alt ?? "missing"}`)
  const png = path.join(outDir, p.tr, "share.png")
  if (!fs.existsSync(png)) fail(p.tr, "share.png missing from out/")
  else {
    const b = fs.readFileSync(png)
    const isPng = b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))
    ok(isPng && b.readUInt32BE(16) === 1200 && b.readUInt32BE(20) === 630 && b.subarray(b.length - 8, b.length - 4).toString("latin1") === "IEND", p.tr, "share.png is not a complete 1200x630 PNG")
  }

  // links to the other Turkish pages
  for (const o of TR_PAGES) if (o.tr !== p.tr) ok(tr.includes(`href="${o.tr}"`), p.tr, `no link to ${o.tr}`)

  // data: present in the static HTML, equal to the English page's
  const t = text(tr)
  const e = text(en)
  if (p.tr === TR_HOME.tr) {
    for (const id of ["doviz", "altin"]) ok(tr.includes(`<section id="${id}"`), p.tr, `no section #${id} for the menu`)
    const main = tr.match(/<main[\s\S]*?<\/main>/)?.[0] ?? ""
    const cards = new Map([...main.matchAll(/<a\b[^>]*?href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)].map((m) => [m[1], text(m[2]).trim()]))
    const figure = (page, re) => text(html(page) ?? "").match(re)?.[1]
    for (const [href, before, n, after] of [
      ["/tr/dolar-tl/", "Dolar/TL 1 dolar = ", figure("/usd-vs-try/", /1 USD = ([\d,.]+) TRY/), " TL"],
      ["/tr/euro-tl/", "Euro/TL 1 euro = ", figure("/eur-vs-try/", /1 EUR = ([\d,.]+) TRY/), " TL"],
      ["/tr/gram-altin/", "Gram altın 1 gram altın = ", figure("/gold-vs-try/", /Price per gram ([\d,.]+) TRY/), " TL"],
      ["/tr/ons-altin/", "Ons altın 1 troy ons altın = ", figure("/gold-vs-usd/", /1 troy ounce of gold = ([\d,.]+) USD/), " $"],
    ]) {
      const card = cards.get(href)?.replace(/ +/g, " ")
      const wanted = n ? before + trNumber(n) + after : null
      ok(wanted && card === wanted, p.tr, `value for ${href}: "${card}", English page gives "${wanted}"`)
    }
    ok(cards.has("/tr/yontem/"), p.tr, "no link to the method page in the list")
  }
  if (p.tr === "/tr/dolar-tl/" || p.tr === "/tr/euro-tl/") {
    const base = p.tr === "/tr/dolar-tl/" ? "USD" : "EUR"
    // TCMB's rate is the official one (task D2b-2, the counterpart of FIX and PTAX):
    // one sentence under the result, in view (between the warning and the link down,
    // not in the folded box), the same sentence as the by-year pages' note; TCMB named,
    // never a TCMB figure
    const firstScreen = text(tr.slice(tr.indexOf("data-warning="), tr.indexOf('<a href="#two-dates"')))
    ok(firstScreen.includes(TCMB_NOTE), p.tr, `no TCMB note in view under the result: "${firstScreen.slice(0, 200)}"`)
    ok(text(tr).split(TCMB_NOTE).length === 2, p.tr, "the TCMB note not exactly once")
    ok(!/[Rr]esmi\b/.test(text(tr)), p.tr, '"resmi" without the circumflex')
    ok(!/TCMB[^.]{0,60}\d+[.,]\d/.test(text(tr)), p.tr, "a figure next to TCMB")
    const tabs = [...tr.matchAll(/role="tab"[^>]*>([^<]+)<\/button>/g)].map((m) => m[1])
    ok(JSON.stringify(tabs) === JSON.stringify(Object.values(TR_PERIOD_SHORT)), p.tr, `chart tabs ${JSON.stringify(tabs)}`)
    ok(/<svg role="img" aria-label="[^"]+"[^>]*>[\s\S]*?<path d="M[\d.]+/.test(tr), p.tr, "no chart line in the static HTML")
    const enRate = e.match(new RegExp(`1 ${base} = ([\\d,.]+) TRY`))?.[1]
    checkHistory(p.tr, tr, en, base)
    const name = base === "USD" ? "dolar" : "euro"
    ok(enRate && t.includes(`1 ${name} = ${trNumber(enRate)} TL`), p.tr, `rate: English "1 ${base} = ${enRate} TRY", Turkish page lacks "1 ${name} = ${enRate ? trNumber(enRate) : "?"} TL"`)
  }
  if (p.tr === "/tr/gram-altin/") {
    const enGram = e.match(/Price per gram ([\d,.]+) TRY/)?.[1]
    ok(enGram && t.includes(`1 gram altın = ${trNumber(enGram)} TL`), p.tr, `price: English "${enGram} TRY" per gram, Turkish page lacks "1 gram altın = ${enGram ? trNumber(enGram) : "?"} TL"`)
  }
  if (p.tr === "/tr/ons-altin/") {
    const enOz = e.match(/1 troy ounce of gold = ([\d,.]+) USD/)?.[1]
    ok(enOz && t.includes(`1 troy ons altın = ${trNumber(enOz)} $`), p.tr, `price: English "${enOz} USD" per troy ounce, Turkish page lacks "1 troy ons altın = ${enOz ? trNumber(enOz) : "?"} $"`)
  }
}

// ---------------------------------------------------------------------------
// The Spanish pages (task C7-1)

const esNumber = (n) => swapSeparators(n) // "18.2345" → "18,2345", "4,215.3" → "4.215,3"
const isPng = (b) => b.length > 24 && b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) && b.readUInt32BE(16) === 1200 && b.readUInt32BE(20) === 630 && b.subarray(b.length - 8, b.length - 4).toString("latin1") === "IEND"
const ES_FX = { "/es/euro-dolar/": ["EUR", "USD"], "/es/dolar-peso-mexicano/": ["USD", "MXN"] }
// The pair's number format, not the page's (task D2-5; D1-2 set it per page): a pair
// with the Mexican peso in Mexico's 1,234.56 (the English page's figure unchanged),
// every other pair in Spain's 1.234,56. Written out here, not imported.
const esPairNumber = (base, target) => (base === "MXN" || target === "MXN" ? (n) => n : esNumber)

for (const p of ES_PAIRS) {
  const es = html(p.es)
  const en = html(p.en)
  if (!es || !en) continue // reported above

  // logo and menu: written out here, not imported
  const { header, narrow } = headerParts(es)
  sameMenu(header, narrow, p.es, "es")
  const headerLinks = [...header.matchAll(/<a\b[^>]*?href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)].map((m) => `${text(m[2]).replace(/ /g, "")}→${m[1]}`).join(" ")
  const languages = (sets.get(p.en) ?? []).filter(([l]) => l !== "es").sort((a, b) => LOCALES.indexOf(a[0]) - LOCALES.indexOf(b[0])).map(([l, q]) => `${NAME[l]}→${q}`).join(" ")
  const menu = `CurrencyVersus→/es/ Divisas→/es/#divisas Oro→/es/#oro Método→/es/metodo/ ${languages}`
  ok(headerLinks === menu, p.es, `header links "${headerLinks}" ≠ "${menu}"`)
  ok(header.includes('<nav aria-label="Menú principal"'), p.es, "menu not named in Spanish")

  // breadcrumbs: structured data and the visible trail, Spanish names
  const list = [...es.matchAll(/<script type="application\/ld\+json">([^<]*)<\/script>/g)].map((m) => JSON.parse(m[1])).find((j) => j["@type"] === "BreadcrumbList")
  const trail = es.match(/<nav aria-label="Ruta de navegación"[\s\S]*?<\/nav>/)?.[0]
  if (p.es === ES_HOME.es) ok(!list && !trail, p.es, "the Spanish home has a breadcrumb trail")
  else {
    const crumbs = esCrumbs(p.es)
    const got = list ? list.itemListElement.map((i) => `${i.position}|${i.name}|${i.item}`).join(" ") : "none"
    ok(got === crumbs.map((c, i) => `${i + 1}|${c.name}|${SITE}${c.path}`).join(" "), p.es, `BreadcrumbList ${got}`)
    ok(crumbs[0].name === "Inicio" && crumbs[0].path === "/es/", p.es, "trail does not start at Inicio → /es/")
    const links = trail ? [...trail.matchAll(/<a\b[^>]*?href="([^"]+)"[^>]*>([^<]*)<\/a>/g)].map((m) => `${m[2]}→${m[1]}`).join(" ") : "none"
    ok(links === crumbs.slice(0, -1).map((c) => `${c.name}→${c.path}`).join(" ") && text(trail).includes(crumbs.at(-1).name), p.es, `visible trail "${links}"`)
  }

  // share image and Open Graph locale
  const img = `${SITE}${p.es}share.png`
  ok(es.includes(`<meta property="og:image" content="${img}"/>`) && es.includes(`<meta name="twitter:image" content="${img}"/>`), p.es, "og:image / twitter:image is not its share.png")
  ok(es.includes('<meta property="og:locale" content="es_ES"/>'), p.es, "og:locale is not es_ES")
  const alt = es.match(/<meta property="og:image:alt" content="([^"]+)"/)?.[1]
  ok(alt && alt !== "CurrencyVersus" && /[áéíóúñ¿]/.test(decode(alt)), p.es, `og:image:alt ${alt ?? "missing"}`)
  const png = path.join(outDir, p.es, "share.png")
  ok(fs.existsSync(png) && isPng(fs.readFileSync(png)), p.es, "share.png missing or not a complete 1200x630 PNG")

  // links to the other Spanish pages
  for (const o of ES_PAGES) if (o.es !== p.es) ok(es.includes(`href="${o.es}"`), p.es, `no link to ${o.es}`)

  // data: present in the static HTML, equal to the English page's
  const t = text(es)
  const e = text(en)
  const figure = (page, re) => text(html(page) ?? "").match(re)?.[1]
  if (p.es === ES_HOME.es) {
    for (const id of ["divisas", "oro"]) ok(es.includes(`<section id="${id}"`), p.es, `no section #${id} for the menu`)
    const main = es.match(/<main[\s\S]*?<\/main>/)?.[0] ?? ""
    const cards = new Map([...main.matchAll(/<a\b[^>]*?href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)].map((m) => [m[1], text(m[2]).trim()]))
    for (const [href, before, n, after, format] of [
      ["/es/euro-dolar/", "Euro/dólar 1 EUR = ", figure("/eur-vs-usd/", /1 EUR = ([\d,.]+) USD/), " USD"],
      ["/es/dolar-peso-mexicano/", "Dólar/peso mexicano 1 USD = ", figure("/usd-vs-mxn/", /1 USD = ([\d,.]+) MXN/), " MXN", esPairNumber("USD", "MXN")],
      ["/es/precio-del-oro/", "Precio del oro 1 onza troy de oro = ", figure("/gold-vs-usd/", /1 troy ounce of gold = ([\d,.]+) USD/), " USD"],
    ]) {
      const card = cards.get(href)?.replace(/ +/g, " ")
      const wanted = n ? before + (format ?? esNumber)(n) + after : null
      ok(wanted && card === wanted, p.es, `value for ${href}: "${card}", English page gives "${wanted}"`)
    }
    ok(cards.has("/es/metodo/") && cards.has("/es/euro-dolar/por-ano/"), p.es, "no link to the method or by-year page")
    ok(t.includes("El dólar/peso mexicano no es el tipo FIX del Banco de México."), p.es, "no FIX note next to the peso value")
  }
  if (ES_FX[p.es]) {
    const [base, target] = ES_FX[p.es]
    const tabs = [...es.matchAll(/role="tab"[^>]*>([^<]+)<\/button>/g)].map((m) => m[1])
    ok(JSON.stringify(tabs) === JSON.stringify(Object.values(ES_PERIOD_SHORT)) && tabs[6] === "10 años", p.es, `chart tabs ${JSON.stringify(tabs)}`)
    ok(/<svg role="img" aria-label="[^"]+"[^>]*>[\s\S]*?<path d="M[\d.]+/.test(es), p.es, "no chart line in the static HTML")
    const enRate = e.match(new RegExp(`1 ${base} = ([\\d,.]+) ${target}`))?.[1]
    // every rate line "1 EUR = … USD ·" / "(…" on the page (converter, history table), not just
    // one of them; the converter's result "1 EUR = 1,08 USD" is money, rounded to 2 decimals
    const shown = [...t.matchAll(new RegExp(`1 ${base} = ([\\d,.]+) ${target} [·(]`, "g"))].map((m) => m[1])
    const mx = target === "MXN" || base === "MXN"
    const pageNumber = esPairNumber(base, target)
    ok(enRate && shown.length >= 2 && shown.every((n) => n === pageNumber(enRate)), p.es, `rate: English "1 ${base} = ${enRate} ${target}", Spanish page lacks "1 ${base} = ${enRate ? pageNumber(enRate) : "?"} ${target}"`)
    checkHistory(p.es, es, en, base, target, mx ? "es-MX" : "es")
    // "+14,67 %": a no-break space, so the sign never sits alone at a line end
    const history = es.match(/<section aria-labelledby="history-heading"[\s\S]*?<\/section>/)?.[0] ?? ""
    ok(/\d\u00a0%/.test(history) && !/\d[ \t]%/.test(history), p.es, "history percentages without a no-break space before %")
    ok(t.includes("La misma cantidad en dos fechas"), p.es, "no two-dates tool")
    const fix = t.includes("No es el tipo de cambio FIX del Banco de México.") && t.includes("se calcula a partir de los tipos de referencia del BCE") && t.includes("puede diferir del FIX")
    ok(target === "MXN" ? fix : !/FIX/.test(t), p.es, target === "MXN" ? "no FIX note" : "FIX note on a page without the peso")
  }
  if (p.es === "/es/precio-del-oro/") {
    const enOz = e.match(/1 troy ounce of gold = ([\d,.]+) USD/)?.[1]
    const enGram = e.match(/Price per gram ([\d,.]+) USD/)?.[1]
    ok(enOz && t.includes(`1 onza troy de oro = ${esNumber(enOz)} USD`), p.es, `price: English "${enOz} USD" per troy ounce, not on the Spanish page`)
    ok(enGram && t.includes(`1 gramo de oro = ${esNumber(enGram)} USD`), p.es, `price: English "${enGram} USD" per gram, not on the Spanish page`)
    ok(t.includes("valor teórico") && t.includes("No es el precio de compra o venta de una joyería, un banco ni un comerciante de metales"), p.es, "no theoretical-value note")
    ok(!/quilates[^.]{0,60}\d+[.,]\d/.test(t), p.es, "a figure next to a karat")
  }
}

// USD/MXN on every Spanish page (task D2-5): wherever the figure appears, in
// the static HTML and in the share image's text (its alt text, og:image:alt,
// written from the same card), in Mexico's format — the English page's figure
// unchanged. "1 USD = 19,989 MXN" (Spain's format) reads as nineteen thousand
// in Mexico; Spain's format is not a valid reading of the peso anywhere here.
{
  const enMxn = text(html("/usd-vs-mxn/") ?? "")
  const rate = enMxn.match(/1 USD = ([\d,.]+) MXN/)?.[1]
  const inverse = enMxn.match(/1 MXN = ([\d,.]+) USD/)?.[1]
  // the converter's result is money, 2 decimals: "1 USD = 19.99 MXN"
  const money = rate ? Number(rate.replace(/,/g, "")).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : null
  ok(rate && inverse, "/usd-vs-mxn/", "no English USD/MXN figure to compare with")
  const metas = (h) => [...h.matchAll(/<(?:meta (?:name|property)="(?:description|og:description|og:image:alt|twitter:description|twitter:image:alt|og:title|twitter:title)" content="([^"]*)"|title>([^<]*)<\/title)/g)].map((m) => decode(m[1] ?? m[2]))
  const spanish = []
  const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else if (e.name === "index.html") spanish.push(p) } }
  walk(path.join(outDir, "es"))
  let seen = 0
  for (const f of spanish) {
    const page = "/" + path.relative(outDir, path.dirname(f)).split(path.sep).join("/") + "/"
    const h = fs.readFileSync(f, "utf8")
    for (const [where, s] of [["page", text(h)], ...metas(h).map((m) => ["meta", m])]) {
      for (const m of s.matchAll(/1 USD = ([\d.,]+) MXN/g)) {
        seen++
        ok(m[1] === rate || m[1] === money, page, `${where}: "1 USD = ${m[1]} MXN", English page "${rate}" (Mexico's format)`)
      }
      for (const m of s.matchAll(/1 MXN = ([\d.,]+) USD/g)) {
        seen++
        ok(m[1] === inverse, page, `${where}: "1 MXN = ${m[1]} USD", English page "${inverse}"`)
      }
      // any figure next to MXN: never Spain's "1.998,87" or "19,99"
      const spain = s.match(/(?:\d{1,3}(?:\.\d{3})+,\d+|(?<![\d.,])\d+,\d{1,2})\s?MXN/)
      ok(!spain, page, `${where}: Spain's format next to MXN "${spain?.[0]}"`)
    }
    if (page === "/es/dolar-peso-mexicano/") {
      // the share image's text: its figure and change in Mexico's format
      const alt = decode(h.match(/<meta property="og:image:alt" content="([^"]+)"/)?.[1] ?? "")
      ok(alt.includes(`1 USD = ${rate} MXN`), page, `share image text without "1 USD = ${rate} MXN": "${alt}"`)
      ok(/\d\.\d+\s%/.test(alt) && !/\d,\d+\s%/.test(alt), page, `share image change not in Mexico's format: "${alt}"`)
      ok(!/\d,\d+\s%/.test(text(h)), page, "a percentage in Spain's format on the peso page")
    }
  }
  // the /es/ card; on the peso page its result, the rate line both ways, the history
  // table's "Ahora", the share image's two alt texts: so the check cannot pass by finding nothing
  ok(seen >= 7, "/es/", `only ${seen} USD/MXN figures found on the Spanish pages`)
}

// ---------------------------------------------------------------------------
// The Portuguese pages (task C7-2)

const PT_FX = { "/pt/dolar-real/": ["USD", "BRL"], "/pt/euro-real/": ["EUR", "BRL"] }
const PTAX_NOTE = "Não é a PTAX do Banco Central do Brasil."

for (const p of PT_PAIRS) {
  const pt = html(p.pt)
  const en = html(p.en)
  if (!pt || !en) continue // reported above

  // logo and menu: written out here, not imported
  const { header, narrow } = headerParts(pt)
  sameMenu(header, narrow, p.pt, "pt")
  const headerLinks = [...header.matchAll(/<a\b[^>]*?href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)].map((m) => `${text(m[2]).replace(/ /g, "")}→${m[1]}`).join(" ")
  const languages = (sets.get(p.en) ?? []).filter(([l]) => l !== "pt").sort((a, b) => LOCALES.indexOf(a[0]) - LOCALES.indexOf(b[0])).map(([l, q]) => `${NAME[l]}→${q}`).join(" ")
  const menu = `CurrencyVersus→/pt/ Moedas→/pt/#moedas Ouro→/pt/#ouro Método→/pt/metodo/ ${languages}`
  ok(headerLinks === menu, p.pt, `header links "${headerLinks}" ≠ "${menu}"`)
  ok(header.includes('<nav aria-label="Menu principal"'), p.pt, "menu not named in Portuguese")

  // breadcrumbs: structured data and the visible trail, Portuguese names
  const list = [...pt.matchAll(/<script type="application\/ld\+json">([^<]*)<\/script>/g)].map((m) => JSON.parse(m[1])).find((j) => j["@type"] === "BreadcrumbList")
  const trail = pt.match(/<nav aria-label="Trilha de navegação"[\s\S]*?<\/nav>/)?.[0]
  if (p.pt === PT_HOME.pt) ok(!list && !trail, p.pt, "the Portuguese home has a breadcrumb trail")
  else {
    const crumbs = ptCrumbs(p.pt)
    const got = list ? list.itemListElement.map((i) => `${i.position}|${i.name}|${i.item}`).join(" ") : "none"
    ok(got === crumbs.map((c, i) => `${i + 1}|${c.name}|${SITE}${c.path}`).join(" "), p.pt, `BreadcrumbList ${got}`)
    ok(crumbs[0].name === "Início" && crumbs[0].path === "/pt/", p.pt, "trail does not start at Início → /pt/")
    const links = trail ? [...trail.matchAll(/<a\b[^>]*?href="([^"]+)"[^>]*>([^<]*)<\/a>/g)].map((m) => `${m[2]}→${m[1]}`).join(" ") : "none"
    ok(links === crumbs.slice(0, -1).map((c) => `${c.name}→${c.path}`).join(" ") && text(trail).includes(crumbs.at(-1).name), p.pt, `visible trail "${links}"`)
  }

  // share image and Open Graph locale
  const img = `${SITE}${p.pt}share.png`
  ok(pt.includes(`<meta property="og:image" content="${img}"/>`) && pt.includes(`<meta name="twitter:image" content="${img}"/>`), p.pt, "og:image / twitter:image is not its share.png")
  ok(pt.includes('<meta property="og:locale" content="pt_BR"/>'), p.pt, "og:locale is not pt_BR")
  const alt = pt.match(/<meta property="og:image:alt" content="([^"]+)"/)?.[1]
  ok(alt && alt !== "CurrencyVersus" && /[áâãçéêíóôõú]/.test(decode(alt)), p.pt, `og:image:alt ${alt ?? "missing"}`)
  const png = path.join(outDir, p.pt, "share.png")
  ok(fs.existsSync(png) && isPng(fs.readFileSync(png)), p.pt, "share.png missing or not a complete 1200x630 PNG")

  // links to the other Portuguese pages
  for (const o of PT_PAGES) if (o.pt !== p.pt) ok(pt.includes(`href="${o.pt}"`), p.pt, `no link to ${o.pt}`)

  // data: present in the static HTML, equal to the English page's
  const t = text(pt)
  const e = text(en)
  const figure = (page, re) => text(html(page) ?? "").match(re)?.[1]
  if (p.pt === PT_HOME.pt) {
    for (const id of ["moedas", "ouro"]) ok(pt.includes(`<section id="${id}"`), p.pt, `no section #${id} for the menu`)
    const main = pt.match(/<main[\s\S]*?<\/main>/)?.[0] ?? ""
    const cards = new Map([...main.matchAll(/<a\b[^>]*?href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)].map((m) => [m[1], text(m[2]).trim()]))
    for (const [href, before, n] of [
      ["/pt/dolar-real/", "Dólar/real US$ 1 = R$ ", figure("/usd-vs-brl/", /1 USD = ([\d,.]+) BRL/)],
      ["/pt/euro-real/", "Euro/real € 1 = R$ ", figure("/eur-vs-brl/", /1 EUR = ([\d,.]+) BRL/)],
      ["/pt/preco-do-ouro/", "Preço do ouro 1 grama de ouro = R$ ", figure("/gold-vs-brl/", /Price per gram ([\d,.]+) BRL/)],
    ]) {
      const card = cards.get(href)?.replace(/ +/g, " ")
      const wanted = n ? before + swapSeparators(n) : null
      ok(wanted && card === wanted, p.pt, `value for ${href}: "${card}", English page gives "${wanted}"`)
    }
    ok(cards.has("/pt/metodo/") && cards.has("/pt/dolar-real/por-ano/"), p.pt, "no link to the method or by-year page")
    ok(t.includes(PTAX_NOTE), p.pt, "no PTAX note next to the real values")
  }
  if (PT_FX[p.pt]) {
    const [base, target] = PT_FX[p.pt]
    const tabs = [...pt.matchAll(/role="tab"[^>]*>([^<]+)<\/button>/g)].map((m) => m[1])
    ok(JSON.stringify(tabs) === JSON.stringify(Object.values(PT_PERIOD_SHORT)) && tabs[6] === "10 anos", p.pt, `chart tabs ${JSON.stringify(tabs)}`)
    ok(/<svg role="img" aria-label="[^"]+"[^>]*>[\s\S]*?<path d="M[\d.]+/.test(pt), p.pt, "no chart line in the static HTML")
    const enRate = e.match(new RegExp(`1 ${base} = ([\\d,.]+) ${target}`))?.[1]
    // every rate line "US$ 1 = R$ … ·" / "(…" on the page, not just one of them
    const shown = [...t.matchAll(new RegExp(`${SYMBOL[base].replace("$", "\\$")} 1 = R\\$ ([\\d,.]+) [·(]`, "g"))].map((m) => m[1])
    ok(enRate && shown.length >= 2 && shown.every((n) => n === swapSeparators(enRate)), p.pt, `rate: English "1 ${base} = ${enRate} ${target}", Portuguese page shows ${JSON.stringify(shown)}`)
    checkHistory(p.pt, pt, en, base, target, "pt")
    // "+14,67%": no space before the sign
    const history = pt.match(/<section aria-labelledby="history-heading"[\s\S]*?<\/section>/)?.[0] ?? ""
    ok(/\d%/.test(history) && !/\d[\s ]%/.test(history), p.pt, "history percentages with a space before %")
    ok(t.includes(PT_TWO_DATES.heading) && t.includes("O mesmo valor em duas datas"), p.pt, "no two-dates tool")
    ok(t.includes(PTAX_NOTE) && t.includes("pode ser diferente da PTAX"), p.pt, "no PTAX note")
  }
  if (p.pt === "/pt/preco-do-ouro/") {
    const enOz = e.match(/1 troy ounce of gold = ([\d,.]+) BRL/)?.[1]
    const enGram = e.match(/Price per gram ([\d,.]+) BRL/)?.[1]
    ok(enOz && t.includes(`1 onça troy de ouro = R$ ${swapSeparators(enOz)}`), p.pt, `price: English "${enOz} BRL" per troy ounce, not on the Portuguese page`)
    ok(enGram && t.includes(`1 grama de ouro = R$ ${swapSeparators(enGram)}`), p.pt, `price: English "${enGram} BRL" per gram, not on the Portuguese page`)
    ok(t.includes("não a PTAX"), p.pt, "no PTAX sentence in the gold page intro")
    ok(!/quilates[^.]{0,60}\d+[.,]\d/.test(t), p.pt, "a figure next to a karat")
  }
  // the PTAX is named, never shown as a figure
  ok(!/PTAX[^.]{0,40}\d+[.,]\d/.test(t), p.pt, "a figure next to PTAX")
}

// ---------------------------------------------------------------------------
// The French pages (task C7-3)

const FR_FX = { "/fr/euro-dollar/": ["EUR", "USD"], "/fr/euro-franc-suisse/": ["EUR", "CHF"] }
const NBSP = String.fromCharCode(0xa0)
const NNBSP = String.fromCharCode(0x202f)
const SWISS_NOTE ="En Suisse, un autre cours peut s’appliquer aux opérations officielles"
// French typography in the raw visible text (tags as line breaks, no-break spaces kept):
// a no-break space, never a plain one, before : ; ? ! and inside « », and in a
// grouped number; never U+202F (the fonts have none; the glyph check below too)
const frenchTypography = (h) => {
  const raw = decode(h.replace(/<script\b[\s\S]*?<\/script>/g, "\n").replace(/<style\b[\s\S]*?<\/style>/g, "\n").replace(/<!-- -->/g, "").replace(/<[^>]+>/g, "\n"))
  const hits = []
  for (const [what, re] of [["plain space before punctuation", / [:;?!]/], ["plain space inside « »", /« | »/], ["plain space in a grouped number", /\d \d{3}(?!\d)/]]) {
    const m = raw.match(re)
    if (m) hits.push(`${what}: "${raw.slice(Math.max(0, m.index - 25), m.index + 10).replace(/\s+/g, " ")}"`)
  }
  return hits
}

for (const p of FR_PAIRS) {
  const fr = html(p.fr)
  const en = html(p.en)
  if (!fr || !en) continue // reported above

  // logo and menu: written out here, not imported
  const { header, narrow } = headerParts(fr)
  sameMenu(header, narrow, p.fr, "fr")
  const headerLinks = [...header.matchAll(/<a\b[^>]*?href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)].map((m) => `${text(m[2]).replace(/ /g, "")}→${m[1]}`).join(" ")
  const languages = (sets.get(p.en) ?? []).filter(([l]) => l !== "fr").sort((a, b) => LOCALES.indexOf(a[0]) - LOCALES.indexOf(b[0])).map(([l, q]) => `${NAME[l]}→${q}`).join(" ")
  const menu = `CurrencyVersus→/fr/ Devises→/fr/#devises Or→/fr/#or Méthode→/fr/methode/ ${languages}`
  ok(headerLinks === menu, p.fr, `header links "${headerLinks}" ≠ "${menu}"`)
  ok(header.includes('<nav aria-label="Menu principal"'), p.fr, "menu not named in French")

  // breadcrumbs: structured data and the visible trail, French names
  const list = [...fr.matchAll(/<script type="application\/ld\+json">([^<]*)<\/script>/g)].map((m) => JSON.parse(m[1])).find((j) => j["@type"] === "BreadcrumbList")
  const trail = fr.match(/<nav aria-label="Fil d’Ariane"[\s\S]*?<\/nav>/)?.[0]
  if (p.fr === FR_HOME.fr) ok(!list && !trail, p.fr, "the French home has a breadcrumb trail")
  else {
    const crumbs = frCrumbs(p.fr)
    const got = list ? list.itemListElement.map((i) => `${i.position}|${i.name}|${i.item}`).join(" ") : "none"
    ok(got === crumbs.map((c, i) => `${i + 1}|${c.name}|${SITE}${c.path}`).join(" "), p.fr, `BreadcrumbList ${got}`)
    ok(crumbs[0].name === "Accueil" && crumbs[0].path === "/fr/", p.fr, "trail does not start at Accueil → /fr/")
    const links = trail ? [...trail.matchAll(/<a\b[^>]*?href="([^"]+)"[^>]*>([^<]*)<\/a>/g)].map((m) => `${decode(m[2])}→${m[1]}`).join(" ") : "none"
    ok(links === crumbs.slice(0, -1).map((c) => `${c.name}→${c.path}`).join(" ") && text(trail).includes(crumbs.at(-1).name), p.fr, `visible trail "${links}"`)
  }

  // share image and Open Graph locale
  const img = `${SITE}${p.fr}share.png`
  ok(fr.includes(`<meta property="og:image" content="${img}"/>`) && fr.includes(`<meta name="twitter:image" content="${img}"/>`), p.fr, "og:image / twitter:image is not its share.png")
  ok(fr.includes('<meta property="og:locale" content="fr_FR"/>'), p.fr, "og:locale is not fr_FR")
  const alt = fr.match(/<meta property="og:image:alt" content="([^"]+)"/)?.[1]
  ok(alt && alt !== "CurrencyVersus" && /[àâçéèêëîïôûùœ’]/.test(decode(alt)), p.fr, `og:image:alt ${alt ?? "missing"}`)
  const png = path.join(outDir, p.fr, "share.png")
  ok(fs.existsSync(png) && isPng(fs.readFileSync(png)), p.fr, "share.png missing or not a complete 1200x630 PNG")

  // links to the other French pages
  for (const o of FR_PAGES) if (o.fr !== p.fr) ok(fr.includes(`href="${o.fr}"`), p.fr, `no link to ${o.fr}`)

  // typography
  for (const hit of frenchTypography(fr)) fail(p.fr, hit)

  // data: present in the static HTML, equal to the English page's
  const t = text(fr)
  const e = text(en)
  const figure = (page, re) => text(html(page) ?? "").match(re)?.[1]
  if (p.fr === FR_HOME.fr) {
    for (const id of ["devises", "or"]) ok(fr.includes(`<section id="${id}"`), p.fr, `no section #${id} for the menu`)
    const main = fr.match(/<main[\s\S]*?<\/main>/)?.[0] ?? ""
    const cards = new Map([...main.matchAll(/<a\b[^>]*?href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)].map((m) => [m[1], text(m[2]).trim()]))
    for (const [href, wanted] of [
      ["/fr/euro-dollar/", (n) => `Euro/dollar 1 € = ${frNum(n)} USD`, figure("/eur-vs-usd/", /1 EUR = ([\d,.]+) USD/)],
      ["/fr/euro-franc-suisse/", (n) => `Euro/franc suisse 1 € = ${frNum(n)} CHF`, figure("/eur-vs-chf/", /1 EUR = ([\d,.]+) CHF/)],
      ["/fr/cours-de-l-or/", (n) => `Cours de l’or 1 once troy d’or = ${frNum(n)} €`, figure("/gold-vs-eur/", /1 troy ounce of gold = ([\d,.]+) EUR/)],
    ].map(([h, f, n]) => [h, n ? f(n) : null])) {
      const card = cards.get(href)?.replace(/ +/g, " ")
      ok(wanted && card === wanted, p.fr, `value for ${href}: "${card}", English page gives "${wanted}"`)
    }
    ok(cards.has("/fr/methode/") && cards.has("/fr/euro-dollar/par-annee/"), p.fr, "no link to the method or by-year page")
  }
  if (FR_FX[p.fr]) {
    const [base, target] = FR_FX[p.fr]
    const tabs = [...fr.matchAll(/role="tab"[^>]*>([^<]+)<\/button>/g)].map((m) => m[1])
    ok(JSON.stringify(tabs) === JSON.stringify(Object.values(FR_PERIOD_SHORT)) && tabs[6] === "10 ans", p.fr, `chart tabs ${JSON.stringify(tabs)}`)
    ok(/<svg role="img" aria-label="[^"]+"[^>]*>[\s\S]*?<path d="M[\d.]+/.test(fr), p.fr, "no chart line in the static HTML")
    const enRate = e.match(new RegExp(`1 ${base} = ([\\d,.]+) ${target}`))?.[1]
    // every rate line "1 € = … USD ·" / "(…" on the page, not just one of them (not the converter's result)
    const shown = [...t.matchAll(new RegExp(`1 € = (\\d[\\d ]*(?:,\\d+)?) ${target} [·(]`, "g"))].map((m) => m[1])
    ok(enRate && shown.length >= 2 && shown.every((n) => n === frNum(enRate)), p.fr, `rate: English "1 ${base} = ${enRate} ${target}", French page shows ${JSON.stringify(shown)}`)
    checkHistory(p.fr, fr, en, base, target, "fr")
    // "+14,67 %": a no-break space before the sign, in the HTML as written
    const history = fr.match(/<section aria-labelledby="history-heading"[\s\S]*?<\/section>/)?.[0] ?? ""
    ok(new RegExp(`\\d${NBSP}%`).test(history) && !new RegExp(`\\d[ ${NNBSP}]?%`).test(history), p.fr, "history percentages without a no-break space before %")
    ok(t.includes(FR_TWO_DATES.heading) && t.includes("Le même montant à deux dates"), p.fr, "no two-dates tool")
    if (target === "CHF") ok(t.includes(SWISS_NOTE) && !/officielles[^.]{0,60}\d+[.,]\d/.test(t), p.fr, "no Swiss-franc note, or a figure in it")
  }
  if (p.fr === "/fr/cours-de-l-or/") {
    const enOz = e.match(/1 troy ounce of gold = ([\d,.]+) EUR/)?.[1]
    const enGram = e.match(/Price per gram ([\d,.]+) EUR/)?.[1]
    ok(enOz && t.includes(`1 once troy d’or = ${frNum(enOz)} €`), p.fr, `price: English "${enOz} EUR" per troy ounce, not on the French page`)
    ok(enGram && t.includes(`1 gramme d’or = ${frNum(enGram)} €`), p.fr, `price: English "${enGram} EUR" per gram, not on the French page`)
    ok(!/carats?[^.]{0,60}\d+[.,]\d/.test(t), p.fr, "a figure next to a karat")
  }
  if (p.fr === "/fr/methode/") ok(fr.includes('id="franc-suisse"') && t.includes(SWISS_NOTE), p.fr, "no Swiss-franc paragraph on the method page")
}

// ---------------------------------------------------------------------------
// hreflang only on pages with versions; the language's words only in its pages' scripts

// Words only that language's modules hold, from the modules themselves.
const MARKERS = {
  tr: [TR_TWO_DATES.heading, TR_TWO_DATES.copy, TR_TWO_DATES.loadError, TR_CHART.periodsLabel, TR_DIRECTION.kind.up, TR_METAL_CONVERTER.troyNote.slice(0, 40), TR_SAVED_DATA, "Ana menü", "Sayfa yolu", "Yıllara göre"],
  es: [ES_TWO_DATES.heading, ES_TWO_DATES.copy, ES_TWO_DATES.loadError, ES_CHART.periodsLabel, ES_DIRECTION.kind.down, ES_METAL_CONVERTER.troyNote.slice(0, 40), ES_SAVED_DATA, "Menú principal", "Ruta de navegación", "Invertir la dirección"],
  pt: [PT_TWO_DATES.heading, PT_TWO_DATES.copy, PT_TWO_DATES.loadError, PT_CHART.periodsLabel, PT_DIRECTION.kind.unchanged, PT_METAL_CONVERTER.troyNote.slice(0, 40), PT_SAVED_DATA, "Trilha de navegação"],
  // not "Menu principal": the Portuguese menu has the same name
  fr: [FR_TWO_DATES.heading, FR_TWO_DATES.copy, FR_TWO_DATES.loadError, FR_CHART.periodsLabel, FR_DIRECTION.kind.unchanged, FR_METAL_CONVERTER.troyNote.slice(0, 40), FR_SAVED_DATA, "Fil d’Ariane"],
}
// pages of a language whose scripts must hold its words (the converters' text)
const MUST_HOLD = { tr: ["/tr/dolar-tl/", "/tr/gram-altin/"], es: ["/es/dolar-peso-mexicano/", "/es/precio-del-oro/"], pt: ["/pt/dolar-real/", "/pt/preco-do-ouro/"], fr: ["/fr/euro-dollar/", "/fr/cours-de-l-or/"] }
// script text as written, with \uXXXX and \xXX escapes read back
const chunkText = new Map()
const scriptText = (src) => {
  if (!chunkText.has(src)) {
    const f = path.join(outDir, src.replace(/^\//, "").split("?")[0])
    const raw = fs.existsSync(f) ? fs.readFileSync(f, "utf8") : ""
    chunkText.set(src, raw.replace(/\\u([0-9a-fA-F]{4})/g, (_, h) => String.fromCharCode(parseInt(h, 16))).replace(/\\x([0-9a-fA-F]{2})/g, (_, h) => String.fromCharCode(parseInt(h, 16))))
  }
  return chunkText.get(src)
}
const holds = (h, lang) => {
  const js = [...new Set([...h.matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]))].map(scriptText).join("\n")
  return MARKERS[lang].filter((w) => js.includes(w))
}
// the families' files: the latin file of site-fonts.ts, the other subsets of fonts.css
const FONTS = path.join(process.cwd(), "src", "app", "fonts")
const families = {}
for (const [, name, body] of fs.readFileSync(path.join(FONTS, "..", "site-fonts.ts"), "utf8").matchAll(/const (\w+) = localFont\(\{([\s\S]*?)\n\}\);/g)) families[name] = [body.match(/src: "\.\/fonts\/([^"]+)"/)[1]]
for (const [, name, file] of fs.readFileSync(path.join(FONTS, "fonts.css"), "utf8").matchAll(/font-family: "(\w+)";[^}]*?url\("\.\/([^"]+)"\)/g)) families[name].push(file)
const coverage = Object.entries(families).map(([name, files]) => [name, new Set(files.flatMap((f) => [...woff2CodePoints(fs.readFileSync(path.join(FONTS, f)))]))])
ok(coverage.length === 3 && coverage.every(([, c]) => c.size > 200), "src/app/fonts", `font families ${coverage.map(([n, c]) => `${n} (${c.size})`).join(", ")}`)
// arrows, ▲▼, the 💡 of a tip, ₹ in the monospace font: drawn by a system font
const FALLBACK = new Set([..."←→▲▼💡₹"])
const glyphs = (rel, h) => {
  const visible = decode(h.replace(/<script\b[\s\S]*?<\/script>/g, " ").replace(/<style\b[\s\S]*?<\/style>/g, " ").replace(/<[^>]+>/g, " ")).replace(/&lt;/g, "<").replace(/&gt;/g, ">")
  const chars = [...new Set(visible)].filter((c) => !/[ \t\n\r]/.test(c) && !FALLBACK.has(c))
  for (const [name, has] of coverage) {
    const missing = chars.filter((c) => !has.has(c.codePointAt(0)))
    ok(missing.length === 0, rel, `${name} has no glyph for ${missing.map((c) => `U+${c.codePointAt(0).toString(16).toUpperCase().padStart(4, "0")}`).join(" ")}`)
  }
}
let scanned = 0
const walk = (d, rel = "/") => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { if (e.isDirectory()) walk(path.join(d, e.name), `${rel}${e.name}/`); else if (e.name === "index.html") {
  const h = fs.readFileSync(path.join(d, e.name), "utf8")
  checks++
  if (!paired.has(rel) && /<link rel="alternate" hrefLang=/.test(h)) fail(rel, "hreflang on a page without versions in other languages")
  const lang = h.match(/^<!DOCTYPE html><html lang="([a-z]+)"/)?.[1] ?? "?"
  scanned++
  glyphs(rel, h)
  for (const other of Object.keys(MARKERS)) {
    if (other === lang) continue
    const found = holds(h, other)
    ok(found.length === 0, rel, `its scripts hold ${other} text: ${found.map((w) => JSON.stringify(w)).join(", ")}`)
  }
} } }
walk(outDir)
for (const [lang, pages] of Object.entries(MUST_HOLD)) for (const p of pages) ok(holds(html(p) ?? "", lang).length > 0, p, `no ${lang} text found in its own scripts: the script check would find nothing anywhere`)
ok(!/<link rel="alternate" hrefLang=/.test(fs.readFileSync(path.join(outDir, "404.html"), "utf8")), "/404.html", "hreflang on the 404")
glyphs("/404.html", fs.readFileSync(path.join(outDir, "404.html"), "utf8"))

console.log(`verify-i18n: ${sets.size} sets of versions (${paired.size} pages), ${TR_PAIRS.length} Turkish, ${ES_PAIRS.length} Spanish, ${PT_PAIRS.length} Portuguese and ${FR_PAIRS.length} French pages in detail, scripts and glyphs of ${scanned} pages, ${checks} checks, ${problems.length} problem(s)`)
if (problems.length) {
  console.log("  " + problems.slice(0, 20).join("\n  "))
  process.exit(1)
}
