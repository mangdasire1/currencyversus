// Metal converters: what the page read, and "1 or 1,000?" (task D1b-2), as on
// the currency pages (task D1-2). Before, the gold pages read "1,000" as one
// gram and "1.000" as a thousand (or the other way round in English) without
// a word, although the parser knew the other reading.
import { test } from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { parseMetalAmount, solveMetalAmount, metalReadText } from "./metal-amount.ts"
import type { ConverterQuote } from "./metal-amount.ts"
import { applyAmountChoice } from "./amount-input.ts"
import type { MetalConverterText } from "./ui-text.ts"
import { TR_METAL_CONVERTER } from "./ui-tr.ts"
import { ES_METAL_CONVERTER } from "./ui-es.ts"
import { PT_METAL_CONVERTER } from "./ui-pt.ts"
import { FR_METAL_CONVERTER } from "./ui-fr.ts"
import { frNumber, NBSP } from "./format-fr.ts"

const SRC = path.join(path.dirname(fileURLToPath(import.meta.url)), "..")
const read = (...p: string[]) => fs.readFileSync(path.join(SRC, ...p), "utf8")

const PRICE = 4000 // made-up price per troy ounce: only the arithmetic is tested
const fr1000 = frNumber("1,000")

// language, its converter text, the gold page's currency, and for "1,000" and
// "1.000": the reading the page uses, what it says it read (weight, value),
// and the two options it offers
const CASES: Array<[string, MetalConverterText | undefined, string, Record<string, [number, string, string, string[]]>]> = [
  ["en", undefined, "USD", {
    "1,000": [1000, "= 1,000 grams", "= 1,000 USD", ["1 gram", "1,000 grams"]],
    "1.000": [1, "= 1 gram", "= 1 USD", ["1 gram", "1,000 grams"]],
  }],
  ["tr", TR_METAL_CONVERTER, "TRY", {
    "1,000": [1, "= 1 gram", "= 1 TL", ["1 gram", "1.000 gram"]],
    "1.000": [1000, "= 1.000 gram", "= 1.000 TL", ["1 gram", "1.000 gram"]],
  }],
  ["es", ES_METAL_CONVERTER, "EUR", {
    "1,000": [1, "= 1 gramo", "= 1 EUR", ["1 gramo", "1.000 gramos"]],
    "1.000": [1000, "= 1.000 gramos", "= 1.000 EUR", ["1 gramo", "1.000 gramos"]],
  }],
  ["pt", PT_METAL_CONVERTER, "BRL", {
    "1,000": [1, "= 1 grama", "= R$ 1", ["1 grama", "1.000 gramas"]],
    "1.000": [1000, "= 1.000 gramas", "= R$ 1.000", ["1 grama", "1.000 gramas"]],
  }],
  ["fr", FR_METAL_CONVERTER, "EUR", {
    "1,000": [1, `= 1${NBSP}gramme`, "= 1 €", [`1${NBSP}gramme`, `${fr1000}${NBSP}grammes`]],
    "1.000": [1000, `= ${fr1000}${NBSP}grammes`, `= ${fr1000} €`, [`1${NBSP}gramme`, `${fr1000}${NBSP}grammes`]],
  }],
]
const WHICH: Record<string, string> = {
  en: "Which amount did you mean?",
  tr: "Hangi tutarı kastettiniz?",
  es: "¿Qué cantidad quiso escribir?",
  pt: "Qual valor você quis digitar?",
  fr: "Quel montant vouliez-vous saisir ?",
}
// the value side's money as the page writes it: a no-break space before € (French), after R$ (Portuguese)
const money = (lang: string, s: string) => (lang === "fr" ? s.replace(" €", `${NBSP}€`) : lang === "pt" ? s.replace("R$ ", `R$${NBSP}`) : s)

test("D1b-2: \"1,000\" and \"1.000\" on the metal converters — read the page's way, said under the field, and asked, in five languages", () => {
  for (const [lang, t, code, cases] of CASES) {
    const quote: ConverterQuote = { kind: "money", code }
    for (const [raw, [value, weightRead, valueRead, options]] of Object.entries(cases)) {
      const where = `${lang} ${raw}`
      const { parsed, ask } = applyAmountChoice(raw, parseMetalAmount(t, raw), null)
      assert.ok(parsed.ok, where)
      assert.equal(ask, true, `${where}: the page asks`)
      assert.equal(parsed.value, value, where)
      // the converter computes with what it says it read
      assert.equal(solveMetalAmount(parsed, "weight", "g", quote, PRICE).weight, value, where)
      const w = metalReadText(t, "weight", "g", quote)
      const v = metalReadText(t, "value", "g", quote)
      assert.equal(w.read(parsed.canonical, code), weightRead, `${where} weight`)
      assert.equal(v.read(parsed.canonical, code), money(lang, valueRead), `${where} value`)
      assert.equal(w.which, WHICH[lang], where)
      assert.equal(v.which, WHICH[lang], where)
      const offered = [parsed.canonical, parsed.alternative!.canonical].sort((a, b) => Number(a) - Number(b)).map((c) => w.option(c, code))
      assert.deepEqual(offered, options, `${where} options`)
    }
  }
})

test("D1b-2: the reader's pick is what the converter computes with; typing again asks again", () => {
  for (const [lang, t, code] of CASES) {
    const quote: ConverterQuote = { kind: "money", code }
    const raw = "1.000"
    const first = parseMetalAmount(t, raw)
    assert.ok(first.ok && first.alternative, lang)
    // pick the other reading for this exact text in this field (the component keys it by side)
    const other = first.alternative.canonical
    const picked = applyAmountChoice(`weight:${raw}`, first, { raw: `weight:${raw}`, canonical: other })
    assert.equal(picked.ask, false, lang)
    assert.equal(solveMetalAmount(picked.parsed, "weight", "g", quote, PRICE).weight, Number(other), lang)
    // the same text in the value field is a new question
    assert.equal(applyAmountChoice(`value:${raw}`, first, { raw: `weight:${raw}`, canonical: other }).ask, true, lang)
  }
})

test("D1b-2: plain amounts are not questioned; another format is refused with the page's way of writing it", () => {
  for (const [lang, t, code] of CASES) {
    const quote: ConverterQuote = { kind: "money", code }
    const plain = lang === "en" ? "2.5" : "2,5"
    const r = applyAmountChoice(plain, parseMetalAmount(t, plain), null)
    assert.ok(r.parsed.ok && r.parsed.value === 2.5 && r.ask === false, lang)
    const wrong = parseMetalAmount(t, lang === "en" ? "1.234,5" : "1,234.5")
    assert.equal(wrong.ok, false, lang)
    const sol = solveMetalAmount(wrong, "weight", "g", quote, PRICE)
    assert.equal(sol.weight, null, lang)
    assert.ok(sol.error && sol.error.includes(lang === "en" ? "1,234.5" : lang === "fr" ? frNumber("1,234.5") : "1.234,5"), `${lang}: ${sol.error}`)
  }
})

test("D1b-2: the gold/silver page reads a weight on both sides; units in their own words", () => {
  const quote: ConverterQuote = { kind: "weight", code: "XAG", name: "Silver" }
  assert.equal(metalReadText(undefined, "value", "g", quote).read("1000", "XAG"), "= 1,000 grams of silver")
  assert.equal(metalReadText(undefined, "weight", "ozt", quote).read("1", "XAU"), "= 1 troy ounce")
  assert.equal(TR_METAL_CONVERTER.weightAmount("2.5", "ozt"), "2,5 troy ons")
  assert.equal(TR_METAL_CONVERTER.weightAmount("1000", "kg"), "1.000 kilogram") // the name, not the control's "kg"
  assert.equal(ES_METAL_CONVERTER.weightAmount("1", "kg"), "1 kilogramo")
  assert.equal(PT_METAL_CONVERTER.weightAmount("1000", "kg"), "1.000 quilogramas")
  assert.equal(FR_METAL_CONVERTER.weightAmount("1.5", "ozt"), `1,5${NBSP}once troy`) // French: singular below 2
})

test("D1b-2 wiring: every metal converter shows what it read and asks; one component on every metal page", () => {
  const c = read("components", "MetalUnitConverter.tsx")
  assert.match(c, /const read = useAmountChoice\(`\$\{side\}:\$\{text\}`, parseMetalAmount\(t, text\)\)/)
  assert.match(c, /const sol = solveMetalAmount\(parsed, side, unit, quote, pricePerTroyOunce\)/)
  assert.match(c, /<AmountReadout\s+id=\{readId\}\s+raw=\{text\}\s+parsed=\{parsed\}\s+ask=\{read\.ask\}\s+onChoose=\{read\.choose\}/)
  assert.match(c, /text=\{readText\}/)
  assert.match(c, /aria-describedby=\{side !== which \? undefined : sol\.error \? `\$\{id\}-error` : parsed\.ok \? readId : undefined\}/)
  assert.doesNotMatch(c, /solveConverter\(/) // no second reading of the text
  for (const page of [
    ["app", "(en)", "[pair]", "MetalPageClient.tsx"], ["app", "(en)", "[pair]", "MetalRatioPageClient.tsx"],
    ["components", "tr", "TrGoldPage.tsx"], ["components", "es", "EsGoldPage.tsx"], ["components", "pt", "PtGoldPage.tsx"], ["components", "fr", "FrGoldPage.tsx"],
  ]) {
    assert.match(read(...page), /<MetalUnitConverter\b/, page.join("/"))
  }
})
