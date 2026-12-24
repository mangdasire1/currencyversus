// Post-build check of the home page (task E1, Görev 2):
// - its first sentence is in the static HTML and gives the figures and days of the
//   same sentence on /usd-vs-eur/ (that page's two-dates tool at its defaults);
// - the chart, the table, the sentence and the two-dates tool name one last day;
// - "Compare two dates" leads to the tool on the page, which takes the pair's
//   first ECB day as its first date, as the pair page does;
// - no link to a page of the title test or its control group that was not there
//   before (task C1, until its reading).
//
//   node scripts/verify-home.mjs      (after `next build`)

import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const outDir = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "out")
const problems = []
const ok = (cond, what) => { if (!cond) problems.push(what) }
const html = (p) => fs.readFileSync(path.join(outDir, p, "index.html"), "utf8").replace(/<script[\s\S]*?<\/script>/g, "").replace(/<!-- -->/g, "")
const text = (h) => h.replace(/<[^>]+>/g, "").replace(/&#x27;/g, "'").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim()

const home = html(".")
const pair = html("usd-vs-eur")
const DAY = "\\d{4}-\\d{2}-\\d{2}"

const s = text(home.match(/<p data-then-now=""[^>]*>([\s\S]*?)<\/p>/)?.[1] ?? "").match(new RegExp(`^100 USD was worth ([\\d.,]+) EUR on (${DAY})\\. On (${DAY}) it was worth ([\\d.,]+) EUR\\.$`))
const sentenceIn = (h) => text(h).match(new RegExp(`100 USD was worth ([\\d.,]+) EUR on (${DAY}) and ([\\d.,]+) EUR on (${DAY}) \\(ECB reference rates\\)\\.`))
const onPair = sentenceIn(pair)
const inTool = sentenceIn(home)
ok(s, "the first sentence is not in the static HTML")
ok(onPair && inTool, "the two-dates sentence is missing on the home page or on /usd-vs-eur/")
if (s && onPair && inTool) {
  const said = [s[1], s[2], s[4], s[3]].join(" ")
  ok(said === onPair.slice(1, 5).join(" "), `first sentence ${said}, /usd-vs-eur/ says ${onPair.slice(1, 5).join(" ")}`)
  ok(inTool[0] === onPair[0], `the tool says "${inTool[0]}", on /usd-vs-eur/ "${onPair[0]}"`)
  const day = s[3]
  ok(text(home).includes(`(ECB reference rate of ${day})`), `the table's day is not ${day}`)
  ok(text(home).includes(`Today (ECB ${day})`), `the tool's day is not ${day}`)
  // the two days under the chart; the end is the one on the right
  const chartEnd = home.match(new RegExp(`<span class="ml-auto[^"]*">(${DAY})</span>`))?.[1]
  ok(chartEnd === day, `the chart ends on ${chartEnd}, not ${day}`)
}

const h1 = [...home.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/g)].map((m) => text(m[1]))
ok(h1.length === 1 && h1[0] === "Compare exchange rates, then and now", `H1 ${JSON.stringify(h1)}`)
ok(text(home.match(/<title>([^<]*)<\/title>/)?.[1] ?? "") === "CurrencyVersus — Compare World Currencies", "the title changed")
ok(/<a href="#two-dates"[^>]*>Compare two dates<\/a>/.test(home), 'no "Compare two dates" link')
ok(/<div id="two-dates"/.test(home), "nothing to lead to: no #two-dates")
const mins = (h) => [...h.matchAll(/type="date"[^>]*?min="([^"]*)"/g)].map((m) => m[1])
ok(mins(home).length === 2 && mins(home).join() === mins(pair).join(), `first selectable day ${mins(home)}, on /usd-vs-eur/ ${mins(pair)}`)

// The ten pages of task C1 the home page links to: these three, each once, before E1.
const GUARDED = ["/usd-vs-eur", "/usd-vs-eur/by-year", "/usd-vs-inr", "/metals", "/tr/dolar-tl/yillara-gore", "/tr/euro-tl/yillara-gore", "/usd-vs-aud", "/gbp-vs-usd", "/usd-vs-brl", "/eur-vs-usd/by-year"]
const BEFORE = { "/usd-vs-eur": 1, "/usd-vs-inr": 1, "/metals": 3, "/gbp-vs-usd": 1, "/usd-vs-brl": 1 }
const hrefs = [...home.matchAll(/<a [^>]*?href="([^"#]*)/g)].map((m) => m[1].replace(/[?].*$/, "").replace(/\/$/, ""))
for (const p of GUARDED) {
  const n = hrefs.filter((h) => h === p).length
  ok(n === (BEFORE[p] ?? 0), `${n} links to ${p}/, ${BEFORE[p] ?? 0} before (title test, task C1)`)
}

for (const p of problems) console.error(`  FAIL ${p}`)
console.log(`verify-home: ${s ? s[0] : "no sentence"} — ${problems.length} problem(s)`)
if (problems.length) process.exitCode = 1
