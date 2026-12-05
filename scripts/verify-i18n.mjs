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
// Turkish pages (the home /tr/ and its five pages, src/lib/tr-pages.ts):
// - breadcrumb trail: BreadcrumbList with the Turkish names, and the visible
//   trail with the same links ("Ana sayfa" → /tr/); none on /tr/ itself;
// - logo and menu stay inside the Turkish pages (Döviz, Altın, Yöntem, then
//   the language links), and the menu's sections exist on /tr/;
// - /tr/: the five pages listed, four of them with exactly the English page's figure;
// - its own share.png (1200x630 PNG, complete) in og:image and twitter:image;
// - links to the other four Turkish pages;
// - currency pages: the 7 Turkish chart tabs and the line, and the same rate
//   as the English page in Turkish format ("1 USD = 50.572 TRY" ⇔ "1 dolar = 50,572 TL");
// - currency pages' history table: the English table's seven rows, figure for
//   figure, in Turkish formats, with the same neutral colours and arrows;
// - gold pages: the build-time price in the static HTML, the English page's
//   figure in Turkish format (per gram in TL; per troy ounce in USD).
// JavaScript (task C7-0): a language's words reach only its own pages. No
// page loads a script holding another language's text (English pages hold
// none but English); each language's own pages do hold theirs (so the check
// cannot pass by finding nothing).
import fs from "node:fs"
import path from "node:path"
import { LOCALE_PAGES } from "../src/lib/i18n-pages.ts"
import { LOCALES } from "../src/lib/i18n.ts"
import { TR_HOME, TR_PAGES, TR_PAIRS, trCrumbs } from "../src/lib/tr-pages.ts"
import { trNumber } from "../src/lib/format-tr.ts"
import { TR_PERIOD_SHORT, TR_SAVED_DATA } from "../src/lib/pilot-format-tr.ts"
import { TR_CHART, TR_TWO_DATES, TR_DIRECTION, TR_METAL_CONVERTER } from "../src/lib/ui-tr.ts"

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
const NAME = { en: "English", tr: "Türkçe" }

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
    const header = h.match(/<header[\s\S]*?<\/header>/)?.[0] ?? ""
    const links = [...header.matchAll(/<a href="([^"]+)" hrefLang="([^"]+)" lang="([^"]+)"[^>]*>([^<]*)<\/a>/g)].map((m) => `${m[4]}→${m[1]} (${m[2]}/${m[3]})`).join(" ")
    const wanted = versions.filter(([l]) => l !== lang).map(([l, q]) => `${NAME[l]}→${q} (${l}/${l})`).join(" ")
    ok(links === wanted, p, `language links "${links}" ≠ "${wanted}"`)
  }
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

function checkHistory(page, trHtml, enHtml, base) {
  const t = historyTable(trHtml)
  const e = historyTable(enHtml)
  ok(t && e, page, "no history table in the static HTML")
  if (!t || !e) return
  ok(t.columns.join("|") === "Dönem|O zaman|Kullanılan gün|Değişim", page, `history columns "${t.columns.join("|")}"`)
  const now = e.text.match(new RegExp(`Now: 1 ${base} = ([\\d,.]+) TRY \\(ECB reference rate of ([\\d-]+)\\)`))
  const nowTr = now && `Şimdi: 1 ${base === "USD" ? "dolar" : "euro"} = ${swapSeparators(now[1])} TL (ECB referans kuru, ${dotted(now[2])})`
  ok(nowTr && t.text.includes(nowTr), page, `history "Şimdi" line is not "${nowTr}"`)
  ok(t.rows.length === 7 && e.rows.length === 7, page, `history rows: ${t.rows.length}, English ${e.rows.length}`)
  if (t.rows.length !== 7 || e.rows.length !== 7) return
  e.rows.forEach(([period, then, day, change], i) => {
    const row = `history row "${TR_PERIODS[i]}"`
    const [trPeriod, trThen, trDay, trChange] = t.rows[i]
    ok(period.text.startsWith(EN_PERIODS[i]) && trPeriod.text.startsWith(TR_PERIODS[i]), page, `${row}: period "${trPeriod.text}"`)
    ok(/\d/.test(trThen.text) || trPeriod.text.includes("veri yalnızca"), page, `${row}: no value`)
    ok(trThen.text === swapSeparators(then.text), page, `${row}: then "${trThen.text}", English "${then.text}"`)
    ok(trDay.text === dotted(day.text).replace(/\bfor /, "istenen: "), page, `${row}: used day "${trDay.text}", English "${day.text}"`)
    const m = change.text.match(/^(?:([▲▼]) ?)?([+-]?)(\d+)\.(\d\d)% ?(up|down|unchanged)$/)
    const wanted = m
      ? `${m[1] ? m[1] + " " : ""}${m[2]}%${m[3].replace(/\B(?=(\d{3})+$)/g, ".")},${m[4]} ${{ up: "yükseliş", down: "düşüş", unchanged: "değişmedi" }[m[5]]}`
      : change.text
    ok(trChange.text === wanted, page, `${row}: change "${trChange.text}", expected "${wanted}"`)
    const neutral = !m ? null : m[5] === "up" ? "#D99A4E" : m[5] === "down" ? "#52B6C4" : "#9AA1AE"
    ok(colour(trChange) === colour(change) && (!neutral || colour(trChange) === neutral), page, `${row}: colour ${colour(trChange)}, expected ${neutral}`)
  })
}

for (const p of TR_PAIRS) {
  const tr = html(p.tr)
  const en = html(p.en)
  if (!tr || !en) continue // reported above

  // logo and menu: written out here, not imported, so that a wrong TR_NAV fails too
  const header = tr.match(/<header[\s\S]*?<\/header>/)?.[0] ?? ""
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
// hreflang only on pages with versions; the language's words only in its pages' scripts

// Words only that language's modules hold, from the modules themselves.
const MARKERS = {
  tr: [TR_TWO_DATES.heading, TR_TWO_DATES.copy, TR_TWO_DATES.loadError, TR_CHART.periodsLabel, TR_DIRECTION.kind.up, TR_METAL_CONVERTER.troyNote.slice(0, 40), TR_SAVED_DATA, "Ana menü", "Sayfa yolu", "Yıllara göre"],
}
// pages of a language whose scripts must hold its words (the converters' text)
const MUST_HOLD = { tr: ["/tr/dolar-tl/", "/tr/gram-altin/"] }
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
let scanned = 0
const walk = (d, rel = "/") => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { if (e.isDirectory()) walk(path.join(d, e.name), `${rel}${e.name}/`); else if (e.name === "index.html") {
  const h = fs.readFileSync(path.join(d, e.name), "utf8")
  checks++
  if (!paired.has(rel) && /<link rel="alternate" hrefLang=/.test(h)) fail(rel, "hreflang on a page without versions in other languages")
  const lang = h.match(/^<!DOCTYPE html><html lang="([a-z]+)"/)?.[1] ?? "?"
  scanned++
  for (const other of Object.keys(MARKERS)) {
    if (other === lang) continue
    const found = holds(h, other)
    ok(found.length === 0, rel, `its scripts hold ${other} text: ${found.map((w) => JSON.stringify(w)).join(", ")}`)
  }
} } }
walk(outDir)
for (const [lang, pages] of Object.entries(MUST_HOLD)) for (const p of pages) ok(holds(html(p) ?? "", lang).length > 0, p, `no ${lang} text found in its own scripts: the script check would find nothing anywhere`)
ok(!/<link rel="alternate" hrefLang=/.test(fs.readFileSync(path.join(outDir, "404.html"), "utf8")), "/404.html", "hreflang on the 404")

console.log(`verify-i18n: ${sets.size} sets of versions (${paired.size} pages), ${TR_PAIRS.length} Turkish pages in detail, scripts of ${scanned} pages, ${checks} checks, ${problems.length} problem(s)`)
if (problems.length) {
  console.log("  " + problems.slice(0, 20).join("\n  "))
  process.exit(1)
}
