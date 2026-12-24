// Task E1, Görev 2: the home page says what the site is for — an amount on two
// dates — in its first screen, with the pair pages' tool and figures.
// scripts/verify-home.mjs checks the built page.
import { test } from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { thenNowSentence, twoDatesSentence } from "./pilot-format.ts"
import { buildPairData, pageView } from "./pair-view.ts"
import { CURRENCIES } from "./currencies.ts"
import { pairFirstDayOf } from "./pair-first-day-of.ts"

const SRC = path.join(path.dirname(fileURLToPath(import.meta.url)), "..")
const read = (...p: string[]) => fs.readFileSync(path.join(SRC, ...p), "utf8").replace(/\r\n/g, "\n")
const home = read("app", "(en)", "HomeClient.tsx")
const wired = read("components", "HomeTwoDates.tsx")
const tool = read("components", "pilot", "TwoDatesTool.tsx")
const table = read("components", "HomeHistoryTable.tsx")

// amount, first value, first day, second value, second day
const figures = (s: string) => {
  const days = s.match(/\d{4}-\d{2}-\d{2}/g)
  const values = s.match(/\d[\d,]*(\.\d+)?(?= [A-Z]{3}\b)/g)
  assert.deepEqual([days?.length, values?.length], [2, 3], s)
  return { days, values }
}

test("E1-2: the home sentence and the pair page's sentence give the same figures and days, for every currency", () => {
  assert.equal(
    thenNowSentence("USD", "TRY", { date: "2016-12-23", rate: 3.5135 }, { date: "2026-12-24", rate: 49.628 }),
    "100 USD was worth 351.35 TRY on 2016-12-23. On 2026-12-24 it was worth 4,962.80 TRY.",
  )
  for (const { code } of CURRENCIES) {
    for (const [a, b] of [[0.006789, 1234.5678], [1.00005, 0.99995]]) {
      const [then, now] = [{ date: "2016-12-23", rate: a }, { date: "2026-12-24", rate: b }]
      assert.deepEqual(
        figures(thenNowSentence("USD", code, then, now)),
        figures(twoDatesSentence(100, "USD", code, { date: then.date, value: 100 * a }, { date: now.date, value: 100 * b })),
        code,
      )
    }
  }
})

test("E1-2: chart, table, sentence and tool name one last day, also after the browser's newer rate arrives (D1b-1)", () => {
  const series = [{ date: "2016-12-22", rate: 0.95 }, { date: "2016-12-23", rate: 0.957 }, { date: "2026-12-22", rate: 0.93 }, { date: "2026-12-23", rate: 0.934 }]
  const newer = { date: "2026-12-24", rate: 0.935 }
  const v = pageView({ build: buildPairData(series, series[3]), client: { series, stale: false, ageMs: null }, latest: newer, settled: true, failed: false })
  const ten = v.chart!.find((p) => p.key === "10y")!
  assert.deepEqual([ten.end?.date, v.now?.date, v.current?.date], ["2026-12-24", "2026-12-24", "2026-12-24"])
  assert.match(thenNowSentence("USD", "EUR", ten.start!, v.current!), /On 2026-12-24 it was worth 93\.50 EUR\.$/)
  // wiring: all from `view`
  assert.match(home, /const tenYearStart = view\.chart\?\.find\(\(p\) => p\.key === "10y"\)\?\.start \?\? null/)
  assert.match(home, /const thenNow = fxPair && tenYearStart && view\.current \? thenNowSentence\(base, target, tenYearStart, view\.current\) : null/)
  assert.match(home, /<HomeTwoDates base=\{base\} target=\{target\} chart=\{view\.chart\} unavailable=\{unavailable\} current=\{view\.current\} period=\{chartPeriod\} firstDay=\{firstDay\} builtAt=\{builtAt\} \/>/)
  assert.match(wired, /defaultUsed=\{tenYear\?\.start \?\? null\}/)
  assert.match(wired, /currentRate=\{current\?\.rate \?\? null\}\n\s*currentDate=\{current\?\.date \?\? null\}/)
})

test("E1-2: the pair pages' tool, not a copy: after the converter and chart, before the table, currency pairs only", () => {
  assert.match(wired, /import \{ TwoDatesTool \} from "@\/components\/pilot\/TwoDatesTool"/)
  assert.doesNotMatch(wired, /<input|useEffect|fetch/)
  const order = ["<CurrencyConverter\n", "<PairChart ", 'id="two-dates"', "<HomeHistoryTable\n", 'id="metals"'].map((s) => home.indexOf(s))
  assert.ok(order.every((n) => n > 0), String(order))
  assert.deepEqual([...order].sort((a, b) => a - b), order)
  assert.match(home, /\{fxPair && firstDay && \(\n\s*<div id="two-dates"/)
  // a new pair starts a new tool: a rate loaded for a date is the old pair's
  assert.match(wired, /key=\{`\$\{base\}-\$\{target\}`\}/)
  // the amount and the dates outlive a pair change: no placeholder takes this
  // component's place while the new pair's rates load
  assert.match(home, /className="glass-card p-4 sm:p-6 scroll-mt-4">\n\s*<HomeTwoDates /)
  // the link opens the pair's page; the address bar keeps the home page's address
  assert.match(wired, /pairPath\(base, target\) \+\n\s*shareQuery\(/)
  assert.match(tool, /if \(!onOtherPage\) window\.history\.replaceState\(/)
  assert.equal((tool.match(/replaceState\(/g) ?? []).length, 1)
  for (const f of ["PilotPairPageClient.tsx"]) assert.doesNotMatch(read("app", "(en)", "[pair]", f), /onOtherPage|keepDates/) // the pair pages stay as they are
  assert.doesNotMatch(read("components", "pilot", "LocaleFxPage.tsx"), /onOtherPage|keepDates/)
})

test("E1-2: the first day rule holds for every pair the converter can show", () => {
  const days = Object.fromEntries(CURRENCIES.map(({ code }) => [code, code === "TRY" ? "2005-01-03" : code === "INR" ? "2000-01-13" : "1999-01-04"]))
  assert.equal(pairFirstDayOf(days, "USD", "TRY"), "2005-01-03")
  assert.equal(pairFirstDayOf(days, "TRY", "INR"), "2005-01-03")
  assert.equal(pairFirstDayOf(days, "INR", "USD"), "2000-01-13")
  assert.equal(pairFirstDayOf(days, "USD", "XAU"), null)
  assert.match(home, /const firstDay = fxPair \? pairFirstDayOf\(firstDays, base, target\) : null/)
  assert.match(read("app", "(en)", "page.tsx"), /firstDays=\{getBuildTimeFirstDays\(\)\}/)
  assert.match(wired, /earliest=\{firstDay\}\n\s*earliestNote=\{base === "TRY" \|\| target === "TRY" \? EN_LIRA_DATA : null\}/)
})

test("E1-2: one body font, nothing under 12 px, on the home page's own components", () => {
  assert.match(home, /className="plain-page [^"]*" style=\{SANS\}>/)
  for (const f of ["app/(en)/HomeClient.tsx", "components/HomeHistoryTable.tsx", "components/HomeMetalCard.tsx", "components/CurrencyConverter.tsx", "components/CurrencySelect.tsx", "components/HomeTwoDates.tsx", "components/DataFreshness.tsx"]) {
    const s = read(...f.split("/"))
    assert.doesNotMatch(s, /\btext-\[(\d|1[01])px\]/, `${f}: text under 12 px`)
    assert.doesNotMatch(s, /\bfont-body\b/, `${f}: another body font`)
  }
})

test("E1-2: the table on phones: rates and dates on one line; all six columns from 640 px", () => {
  assert.equal((table.match(/text-xs whitespace-nowrap/g) ?? []).length, 4, "period, unavailable period, then, low/high")
  assert.match(table, /const STACKED_ROW = "@max-\[14rem\]:flex /)
  assert.doesNotMatch(table, /[^-]overflow-x-auto">\s*<table className="[^"]*min-w/)
})

test("E1-2: shorter: no \"How It Works\"; two paragraphs that lead to the method page; full names; the provider's own address", () => {
  assert.doesNotMatch(home, /How It Works|step: "01"|shortName/)
  const about = home.slice(home.indexOf("What is Currency<wbr />Versus?"), home.indexOf("<footer"))
  assert.equal((about.match(/<p>/g) ?? []).length, 2)
  assert.match(about, /<Link href="\/method\/"/)
  assert.match(home, /\{bc\?\.name\} \/ \{tc\?\.name\}/)
  assert.match(home, /href="https:\/\/frankfurter\.dev"/)
  assert.doesNotMatch(home, /frankfurter\.app/)
})

test("E1-2: enlarged text: a day or an amount shrinks to its box instead of splitting, never below its size at 100% text", () => {
  const chart = read("components", "pilot", "PairChart.tsx")
  // widest text of each, in em: a day 10 x 0.6 (monospace); two of them side by side under the chart;
  // "95.73 EUR" 9 x 0.6. The box label's day has tracking-widest: 10 x (0.6 + 0.1).
  const sizes = [[chart, "TILE_DATE", 12, 6], [chart, "END_DATE", 12, 12], [tool, "BOX_DAY", 12, 7], [tool, "BOX_FIGURE", 24, 5.4]] as const
  for (const [src, name, px, em] of sizes) {
    const m = src.match(new RegExp(`const ${name} = "[^"]*text-\\[length:max\\((\\d+)px,min\\(([\\d.]+)rem,(\\d+)cqi\\)\\)\\]`))
    assert.ok(m, name)
    assert.equal(Number(m[1]), px, name)
    assert.equal(Number(m[2]) * 16, px, name)
    assert.ok(Number(m[3]) * em <= 100, `${name}: ${m[3]}cqi x ${em} em`)
  }
})
