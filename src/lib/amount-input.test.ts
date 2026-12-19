// The amount field in the page's number format (task D1-2, Astra review
// 18 Dec 2026): on /es/dolar-peso-mexicano/ "1,000" was read as one dollar,
// "1.50" and "1,234.56" were refused. One table per page format: the reading,
// the warning, or the question "1 or 1,000?".
import { test } from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { readAmount, applyAmountChoice, amountInputText, groupedEnglish } from "./amount-input.ts"
import { enParseAmount, EN_AMOUNT_READ } from "./amount-en.ts"
import { TR_FX } from "./ui-tr.ts"
import { ES_FX, ES_MX_FX } from "./ui-es.ts"
import { PT_FX } from "./ui-pt.ts"
import { FR_FX } from "./ui-fr.ts"
import { readShareState } from "./share-state.ts"
import type { ParsedAmount } from "./ui-text.ts"

const SRC = path.join(path.dirname(fileURLToPath(import.meta.url)), "..")
const read = (...p: string[]) => fs.readFileSync(path.join(SRC, ...p), "utf8")
const NBSP = "\u00a0"

const INPUTS = ["1000", "1,000", "1.000", "1,5", "1.50", "1,234.56", "1.234,56", "1 234,56", "1'000.50"] as const

// number: read as that value. [n, alt]: read as n, the page asks "n or alt?".
// "warn": refused with this message (a suggestion in the page's format where there is one).
type Expect = number | [number, number] | { warn: string }

const DOT: Record<(typeof INPUTS)[number], Expect> = {
  "1000": 1000,
  "1,000": [1000, 1],
  "1.000": [1, 1000],
  "1,5": { warn: "comma" },
  "1.50": 1.5,
  "1,234.56": 1234.56,
  "1.234,56": { warn: "1,234.56" },
  "1 234,56": { warn: "1,234.56" },
  "1'000.50": { warn: "1,000.5" },
}
const COMMA = (group: string): Record<(typeof INPUTS)[number], Expect> => ({
  "1000": 1000,
  "1,000": [1, 1000],
  "1.000": [1000, 1],
  "1,5": 1.5,
  "1.50": { warn: "dot" },
  "1,234.56": { warn: `1${group}234,56` },
  "1.234,56": 1234.56,
  "1 234,56": group === "." ? { warn: "1.234,56" } : 1234.56,
  "1'000.50": { warn: `1${group}000,5` },
})

const PAGES: [string, (raw: string) => ParsedAmount, (raw: string) => ParsedAmount, Record<string, Expect>, Record<string, string>][] = [
  ["en /usd-vs-mxn/", enParseAmount, enParseAmount, DOT, { comma: "Use a dot (.) for decimals, e.g. 1.5" }],
  ["es-MX /es/dolar-peso-mexicano/", ES_MX_FX.parseAmount, ES_MX_FX.twoDates.parseAmount, DOT, { comma: "Use el punto (.) para los decimales, p. ej. 1.5" }],
  ["es /es/euro-dolar/", ES_FX.parseAmount, ES_FX.twoDates.parseAmount, COMMA("."), { dot: "Use la coma (,) para los decimales, p. ej. 1,5" }],
  ["tr", TR_FX.parseAmount, TR_FX.twoDates.parseAmount, COMMA("."), { dot: "Ondalık için virgül (,) kullanın, ör. 1,5" }],
  ["pt", PT_FX.parseAmount, PT_FX.twoDates.parseAmount, COMMA("."), { dot: "Use a vírgula (,) para os decimais, por exemplo 1,5" }],
  ["fr", FR_FX.parseAmount, FR_FX.twoDates.parseAmount, COMMA(NBSP), { dot: "Utilisez la virgule (,) pour les décimales, par exemple 1,5" }],
]

test("D1-2 the table: every page format, nine inputs — a reading, a warning or the question", () => {
  for (const [page, converter, twoDates, table, hints] of PAGES) {
    for (const raw of INPUTS) {
      const want = table[raw]
      const where = `${page} ${JSON.stringify(raw)}`
      for (const parse of [converter, twoDates]) {
        const got = parse(raw)
        // the converter and the two-dates tool follow the same rules
        assert.deepEqual(got, converter(raw), where)
        if (typeof want === "number") {
          assert.ok(got.ok, where)
          assert.equal(got.value, want, where)
          assert.equal(got.alternative, null, `${where}: no question`)
        } else if (Array.isArray(want)) {
          assert.ok(got.ok, where)
          assert.equal(got.value, want[0], `${where}: the page's reading`)
          assert.equal(got.alternative?.value, want[1], `${where}: the other reading is offered`)
        } else {
          assert.equal(got.ok, false, where)
          const msg = got.ok ? "" : (got.error ?? "")
          assert.ok(msg.includes(hints[want.warn] ?? want.warn), `${where}: ${msg}`)
        }
      }
    }
  }
})

test("D1-2 the question: a pick holds for that text only; the page's reading until then", () => {
  const p = ES_MX_FX.parseAmount("1,000")
  assert.deepEqual(applyAmountChoice("1,000", p, null), { parsed: p, ask: true })
  const one = applyAmountChoice("1,000", p, { raw: "1,000", canonical: "1" })
  assert.equal(one.ask, false)
  assert.equal(one.parsed.ok && one.parsed.value, 1)
  const thousand = applyAmountChoice("1,000", p, { raw: "1,000", canonical: "1000" })
  assert.equal(thousand.ask, false)
  assert.equal(thousand.parsed.ok && thousand.parsed.value, 1000)
  // typing again asks again
  const q = ES_MX_FX.parseAmount("2,000")
  assert.equal(applyAmountChoice("2,000", q, { raw: "1,000", canonical: "1" }).ask, true)
  // nothing to ask for an unambiguous amount
  assert.equal(applyAmountChoice("1000", ES_MX_FX.parseAmount("1000"), null).ask, false)
})

test("D1-2 what the page read, in its format, under the field", () => {
  assert.equal(EN_AMOUNT_READ.read("1000", "USD"), "= 1,000 USD")
  assert.equal(ES_MX_FX.amountRead.read("1000", "USD"), "= 1,000 USD")
  assert.equal(ES_MX_FX.amountRead.read("1234.56", "USD"), "= 1,234.56 USD")
  assert.equal(ES_FX.amountRead.read("1000", "EUR"), "= 1.000 EUR")
  assert.equal(PT_FX.amountRead.read("1000", "USD"), `= US$${NBSP}1.000`)
  assert.equal(FR_FX.amountRead.read("1000", "EUR"), `= 1${NBSP}000${NBSP}€`)
  assert.equal(TR_FX.amountRead.read("1000.5", "USD"), "= 1.000,5 $")
  assert.equal(ES_MX_FX.amountRead.option("1", "USD"), "1 USD")
  assert.equal(groupedEnglish("1234567.25"), "1,234,567.25")
})

test("D1-2 the Mexico page writes 1,234.56 everywhere; the other Spanish pages 1.234,56", () => {
  assert.equal(ES_MX_FX.rateLabel("USD", "MXN", 18.2345), "1 USD = 18.235 MXN") // 5 significant digits (USD leg)
  assert.equal(ES_FX.rateLabel("USD", "MXN", 18.2345), "1 USD = 18,235 MXN")
  assert.equal(ES_MX_FX.money("1,234.56", "MXN"), "1,234.56 MXN")
  assert.equal(ES_MX_FX.chart.number("1,234.56"), "1,234.56")
  assert.equal(ES_MX_FX.chart.direction.percent("+60.07%"), `+60.07${NBSP}%`)
  assert.equal(ES_FX.chart.direction.percent("+60.07%"), `+60,07${NBSP}%`)
  assert.equal(ES_MX_FX.history("USD", "MXN").rate("1,234.5"), "1,234.5")
  assert.match(ES_MX_FX.twoDates.sentence(1000, "USD", "MXN", { date: "2016-12-16", value: 20500 }, { date: "2026-12-18", value: 18235.5 }), /^1,000 USD equivalían a 20,500.00 MXN .* y a 18,235.50 MXN /)
  // a shared amount shown in the page's format, never as "1,000" for one
  assert.equal(ES_MX_FX.amountInput("1000.5"), "1000.5")
  assert.equal(ES_FX.amountInput("1000.5"), "1000,5")
  assert.equal(amountInputText("1.000", "comma"), "1")
  // the review packet says so; the old note of a single Spanish format is gone
  const packet = read("..", "docs", "review", "es.md")
  assert.match(packet, /dolar-peso-mexicano[^\n]*1,234\.56/)
  // the pair decides, not the page (task D2-5: ui-es.test.ts)
  assert.match(read("components", "es", "EsFxPage.tsx"), /text=\{esFxTextFor\(props\.base, props\.target\)\}/)
})

test("D1-2 French: Swiss 1'000.50 is refused with the page's writing; 1'000,50 is read", () => {
  for (const raw of ["1'000.50", "1’000.50"]) {
    const p = FR_FX.parseAmount(raw)
    assert.equal(p.ok, false, raw)
    assert.equal(p.ok ? null : p.error, `Sur cette page, écrivez-le ainsi : 1${NBSP}000,5`)
  }
  for (const raw of ["1'000,50", "1’000,50"]) assert.equal(FR_FX.parseAmount(raw).ok && (FR_FX.parseAmount(raw) as { value: number }).value, 1000.5, raw)
})

test("D1-2 a shared link: written the English way, kept canonical, shown in the page's format without a question", () => {
  const D = { period: "10y", from: "2016-12-18", periods: ["10y"], today: "2026-12-19", earliest: "1999-01-04" }
  assert.equal(readShareState("?amount=1,000", D).state.amount, "1000")
  assert.equal(readShareState("?amount=1.000", D).state.amount, "1")
  assert.equal(readShareState("?amount=2500.50", D).state.amount, "2500.5")
  // the page sets the reading it already knows
  for (const f of [read("components", "pilot", "LocaleFxPage.tsx"), read("app", "(en)", "[pair]", "PilotPairPageClient.tsx")]) {
    assert.match(f, /twoField\.settle\(/)
  }
  const shown = ES_FX.amountInput("12.345") // "12,345": the comma page's own pattern for a decimal
  const p = ES_FX.parseAmount(shown)
  assert.deepEqual(applyAmountChoice(shown, p, { raw: shown, canonical: "12.345" }).ask, false)
})

test("D1-2 wiring: both converters and both two-dates tools show the reading and the question", () => {
  const readout = /<AmountReadout\s/
  assert.match(read("components", "pilot", "LocaleFxPage.tsx"), readout)
  assert.match(read("components", "pilot", "PilotConverter.tsx"), readout)
  assert.match(read("components", "pilot", "TwoDatesTool.tsx"), readout)
  // the result line shows what was read, never the raw text
  assert.doesNotMatch(read("components", "pilot", "LocaleFxPage.tsx"), /amount\.trim\(\)\}/)
  // English pages load no other language's words
  for (const f of ["amount-en.ts", "amount-input.ts"]) assert.doesNotMatch(read("lib", f), /from "\.\/(ui|format|amount)-(tr|es|pt|fr)/)
  assert.equal(readAmount("", "dot", (x) => x).ok, false)
})
