// Post-build check of the title test (task C1, Görev 1; src/lib/title-test.ts).
//
// - The six test pages: <title>, meta description, og:title, og:description,
//   twitter:title, twitter:description and the H1 are the test's words, written
//   out here, not imported, so that a wrong list there fails too. The years and
//   the first day come from the pages: the first day the two-dates tool accepts
//   (min="…"; a by-year page reads it from its pair's page and its year must be
//   the table's first row), the first and last row of a yearly table — never
//   written out (task C1 ek-3: the descriptions name the day).
// - The control group: every other English currency pair page and by-year page
//   keeps the old template; no other page carries a test page's title or H1.
// - Nothing in the output names the test (its name, the module).
// - Titles over 65 characters are listed (not a failure: task C1 asks for a
//   report, not a cut).
//
//   node --experimental-strip-types scripts/verify-title-test.mjs   (after `next build`)

import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { CURRENCIES } from "../src/lib/currencies.ts"

const outDir = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "out")
const NAME = Object.fromEntries(CURRENCIES.map((c) => [c.code, c.name]))
const problems = []
const ok = (cond, page, what) => { if (!cond) problems.push(`${page}: ${what}`) }
const decode = (s) => s.replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
const html = (page) => { const f = path.join(outDir, page, "index.html"); return fs.existsSync(f) ? fs.readFileSync(f, "utf8") : null }
function fields(h) {
  const meta = (key) => { const m = h.match(new RegExp(`<meta (?:name|property)="${key}" content="([^"]*)"/>`)); return m ? decode(m[1]) : null }
  return {
    title: decode(h.match(/<title>([^<]*)<\/title>/)?.[1] ?? ""),
    description: meta("description"),
    ogTitle: meta("og:title"),
    ogDescription: meta("og:description"),
    twitterTitle: meta("twitter:title"),
    twitterDescription: meta("twitter:description"),
    h1: decode((h.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1] ?? "").replace(/<!-- -->/g, "").replace(/<[^>]+>/g, "")),
  }
}
// the two-dates tool's first day ("2000-01-13"), in words: "13 January 2000",
// "3 Ocak 2005"; the yearly table's rows
const firstDay = (h) => h?.match(/\bmin="(\d{4}-\d{2}-\d{2})"/)?.[1] ?? "NaN-NaN-NaN"
const EN_MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]
const TR_MONTHS = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"]
const inWords = (iso, months) => { const [y, m, d] = iso.split("-").map(Number); return `${d} ${months[m - 1]} ${y}` }
const enDay = (iso) => inWords(iso, EN_MONTHS)
const trDay = (iso) => inWords(iso, TR_MONTHS)
const yearOf = (iso) => Number(iso.slice(0, 4))
function tableYears(h) {
  const years = [...h.matchAll(/<th scope="row"[^>]*>(\d{4})/g)].map((m) => Number(m[1]))
  return { first: Math.min(...years), last: Math.max(...years) }
}

const S = " | CurrencyVersus"
const TEST = {
  "/usd-vs-eur/": (h) => {
    return { title: `USD to EUR by Date: Converter and Historical Chart`, description: `Convert US dollars to euros at today's ECB reference rate or on any date since ${enDay(firstDay(h))}. Compare two dates and see charts from 1 month to 10 years.`, h1: "US Dollar to Euro by Date" }
  },
  "/usd-vs-eur/by-year/": (h) => {
    const { first, last } = tableYears(h)
    const day = firstDay(html("/usd-vs-eur/"))
    ok(yearOf(day) === first, "/usd-vs-eur/by-year/", `first day ${day} of /usd-vs-eur/ is not in the table's first year ${first}`)
    return { title: `USD to EUR by Year (${first}–${last}): Yearly Average and Year-End Rates`, description: `Yearly average and year-end US dollar to euro rates for every year since ${enDay(day)}, with each year's low and high, from the European Central Bank's daily reference rates. Also as a CSV file.`, h1: "US Dollar to Euro by Year" }
  },
  "/usd-vs-inr/": (h) => {
    return { title: `USD to INR Converter and Historical Rates by Date`, description: `Convert US dollars to Indian rupees at today's ECB reference rate or on any date since ${enDay(firstDay(h))}, and compare the rate on two dates.`, h1: "US Dollar to Indian Rupee" }
  },
  "/metals/": () => ({ title: `Precious Metal Prices Today: Gold, Silver, Platinum, Palladium`, description: "Gold, silver, platinum and palladium prices per troy ounce and per gram. Spot prices from gold-api.com, shown with the provider's update time.", h1: "Precious metal prices: gold, silver, platinum and palladium" }),
  "/tr/dolar-tl/yillara-gore/": (h) => {
    const { first, last } = tableYears(h)
    const day = firstDay(html("/usd-vs-try/"))
    ok(yearOf(day) === first, "/tr/dolar-tl/yillara-gore/", `first day ${day} of /usd-vs-try/ is not in the table's first year ${first}`)
    return { title: `Yıllara göre dolar kuru (${first}–${last}): yıl sonu ve ortalama`, description: `${trDay(day)}'ten bu yana her yılın yıl sonu, ortalama, en düşük ve en yüksek dolar/TL kuru, Avrupa Merkez Bankası'nın (ECB) günlük referans kurlarından. CSV dosyası olarak da indirilebilir. TCMB kuru değildir.`, h1: "Yıllara göre dolar kuru" }
  },
  "/tr/euro-tl/yillara-gore/": (h) => {
    const { first, last } = tableYears(h)
    const day = firstDay(html("/eur-vs-try/"))
    ok(yearOf(day) === first, "/tr/euro-tl/yillara-gore/", `first day ${day} of /eur-vs-try/ is not in the table's first year ${first}`)
    return { title: `Yıllara göre euro kuru (${first}–${last}): yıl sonu ve ortalama`, description: `${trDay(day)}'ten bu yana her yılın yıl sonu, ortalama, en düşük ve en yüksek euro/TL kuru, Avrupa Merkez Bankası'nın (ECB) günlük referans kurlarından. CSV dosyası olarak da indirilebilir. TCMB kuru değildir.`, h1: "Yıllara göre euro kuru" }
  },
}

const long = []
const testTitles = new Map()
for (const [page, expected] of Object.entries(TEST)) {
  const h = html(page)
  ok(h, page, "missing")
  if (!h) continue
  const f = fields(h)
  const want = expected(h)
  ok(!/NaN|Infinity/.test(want.title + want.description), page, "no year found in the page")
  ok(f.title === want.title, page, `title "${f.title}", expected "${want.title}"`)
  ok(f.description === want.description, page, `description "${f.description}", expected "${want.description}"`)
  ok(f.ogTitle === want.title && f.twitterTitle === want.title, page, `og/twitter title "${f.ogTitle}" / "${f.twitterTitle}"`)
  ok(f.ogDescription === want.description && f.twitterDescription === want.description, page, `og/twitter description "${f.ogDescription}"`)
  ok(f.h1 === want.h1, page, `H1 "${f.h1}", expected "${want.h1}"`)
  ok(!/\b(live|real-time|realtime|best)\b|canlı|en iyi/i.test(f.title + " " + f.description), page, "a claim in the title or description")
  testTitles.set(f.title, page)
  testTitles.set(f.h1, page)
  if ([...f.title].length > 65) long.push(`${page} ${[...f.title].length}`)
}

// the control group: every other page
let control = 0
const walk = (d, rel = "/") => {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    if (e.isDirectory() && !e.name.startsWith("_next")) walk(path.join(d, e.name), `${rel}${e.name}/`)
    else if (e.name === "index.html" && !TEST[rel]) {
      const h = fs.readFileSync(path.join(d, e.name), "utf8")
      const f = fields(h)
      control++
      for (const v of [f.title, f.h1]) ok(!testTitles.has(v), rel, `carries "${v}" of ${testTitles.get(v)}`)
      const pair = rel.match(/^\/([a-z]{3})-vs-([a-z]{3})\/(by-year\/)?$/)
      const B = pair?.[1].toUpperCase(), T = pair?.[2].toUpperCase()
      if (pair && NAME[B] && NAME[T] && !pair[3]) {
        ok(f.title === `${B} to ${T} Exchange Rate — Convert ${B} to ${T}${S}`, rel, `title "${f.title}" is not the old template`)
        ok(f.ogTitle === `${B} vs ${T} — Exchange Rate Comparison`, rel, `og:title "${f.ogTitle}" is not the old template`)
        ok(f.h1 === `${NAME[B]} to ${NAME[T]}`, rel, `H1 "${f.h1}" is not the old template`)
      }
      if (pair && pair[3]) {
        ok(f.title.startsWith(`${B} to ${T} by year (`) && f.title.endsWith("): year-end, average, high and low"), rel, `title "${f.title}" is not the old template`)
        ok(f.h1 === `${NAME[B]} to ${NAME[T]} by year`, rel, `H1 "${f.h1}" is not the old template`)
      }
    }
  }
}
walk(outDir)

// nothing in the output names the test
const named = []
const scan = (d) => {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const f = path.join(d, e.name)
    if (e.isDirectory()) scan(f)
    else if (/\.(html|txt|js|json|xml)$/.test(e.name) && /C1-2026-12|title-test|TITLE_TEST/.test(fs.readFileSync(f, "utf8"))) named.push(path.relative(outDir, f))
  }
}
scan(outDir)
ok(named.length === 0, "out/", `the test is named in ${named.slice(0, 5).join(", ")}`)

for (const p of problems) console.error(`verify-title-test: ${p}`)
console.log(`verify-title-test: ${Object.keys(TEST).length} test pages, ${control} control pages, ${problems.length} problem(s)${long.length ? `; titles over 65 characters: ${long.join(", ")}` : ""}`)
if (problems.length) process.exit(1)
