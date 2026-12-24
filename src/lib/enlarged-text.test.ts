// Nothing runs out of the page sideways with the browser's text at 200%
// (task D2b-3), and nothing changes where it already fitted. The built
// pages were measured at 320 and 390 px with 200% text (every page) and
// compared pixel for pixel at 100% text from 320 to 1366 px; these tests
// keep the means in place:
//   - a figure, a heading or a label that would not fit its box gets smaller,
//     never below its size at 100% text and never split
//     (font-size max(<100% px>, min(<rem>, <n>cqi)), n from the longest word in em);
//   - line heights are unitless, a hair above the Tailwind fraction (4/3 -> 1.3334):
//     calc(1/0.75) gives 15.984 px in Chrome where text-xs gives 16, a 1 px change;
//   - two things sharing a row stack when they do not fit (flex-wrap);
//   - a word of text wider than its box breaks (break-words) as a last resort,
//     on the boxes where that happened only: a page-wide rule split a date on
//     the Turkish by-year list at 320 px with 100% text.
import { test } from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const SRC = path.join(path.dirname(fileURLToPath(import.meta.url)), "..")
const read = (...p: string[]) => fs.readFileSync(path.join(SRC, ...p), "utf8").replace(/\r\n/g, "\n")
const chart = read("components", "pilot", "PairChart.tsx")
const ratio = read("app", "(en)", "[pair]", "MetalRatioPageClient.tsx")
const home = read("app", "(en)", "HomeClient.tsx")
const history = read("components", "HomeHistoryTable.tsx")
const metal = read("app", "(en)", "[pair]", "MetalPageClient.tsx")
const pair = read("app", "(en)", "[pair]", "PilotPairPageClient.tsx")
const lists = { es: read("components", "es", "EsHomeList.tsx"), fr: read("components", "fr", "FrHomeList.tsx"), pt: read("components", "pt", "PtHomeList.tsx") }

// max(<floor>px, min(<size>rem, <n>cqi)): the floor is the size at 100% text (16 px a rem)
function fluid(cls: string): { floor: number | null; rem: number; cqi: number } {
  const m = cls.match(/text-\[length:(?:max\((\d+)px,)?min\(([\d.]+)rem,(\d+)cqi\)\)?\]/)
  assert.ok(m, `no fluid size in ${cls}`)
  return { floor: m![1] ? Number(m![1]) : null, rem: Number(m![2]), cqi: Number(m![3]) }
}

test("D2b-3: the change, high and low figures shrink only when their card is narrower than them, never below text-xl at 100%", () => {
  const m = chart.match(/const STAT_FIGURE = "([^"]+)"/)
  assert.ok(m, "STAT_FIGURE")
  const f = fluid(m![1])
  assert.equal(f.rem, 1.25, "text-xl where it fits")
  assert.equal(f.floor, f.rem * 16, "never below the size at 100% text")
  assert.match(m![1], /leading-\[1\.4\]/, "text-xl's line height")
  assert.equal(chart.match(/<p className=\{`mt-1 \$\{STAT_FIGURE\}`\}/g)?.length, 2, "the change card and the low/high cards")
  assert.doesNotMatch(chart, /<p className="mt-1 text-xl"/)
  assert.equal(chart.match(/className="@container rounded-xl p-4"/g)?.length, 2, "each card is the figure's container")
})

test("D2b-3: the chart's two dates share a row where they fit and stack where they do not, the last one on the right", () => {
  assert.match(chart, /<div className="mt-3 flex flex-wrap justify-between gap-x-4 text-xs"[^>]*>\s*<span className=\{keepDates \? END_DATE : undefined\}>\{day\(first\?\.date\)[^\n]*\n\s*<span className=\{keepDates \? `ml-auto \$\{END_DATE\}` : "ml-auto"\}>\{day\(last\?\.date\)/)
})

test("D2b-3: the gold/silver ratio fits its card, and its three tiles stack where three in a row would not hold their figures", () => {
  assert.match(ratio, /<div className="@container glass-card p-4 sm:p-8 flex flex-col items-center gap-4 text-center">/)
  const p = ratio.match(/<p className="(text-\[length:[^"]+)">\s*\{ratio !== null \? formatRatio\(ratio\)/)
  assert.ok(p, "the ratio figure")
  const f = fluid(p![1])
  assert.equal(f.rem, 4.5, "text-7xl where it fits")
  assert.match(p![1], /leading-none/, "text-7xl's line height")
  assert.doesNotMatch(ratio, /className="[^"]*\btext-7xl\b/)
  assert.match(ratio, /w-full mt-2 grid grid-cols-1 @min-\[23rem\]:grid-cols-3 gap-3/)
  assert.match(ratio, /<div className="flex flex-wrap items-center gap-3">\s*<MetalIcon code="XAU"/, "the title row: the second coin moves under rather than out of the page")
})

test("D2b-3: the home metal cards: name and unit, price and \"/ oz\" stack when they do not fit; the price shrinks, never below text-2xl at 100%", () => {
  assert.match(home, /className="@container glass-card p-5 flex flex-col gap-3/)
  assert.match(home, /<div className="flex flex-wrap items-center justify-between gap-x-2">\s*<div className="flex items-center gap-2">\s*<MetalIcon/)
  const m = home.match(/<div className="flex flex-wrap items-baseline gap-x-2">[\s\S]*?<span className="([^"]+)">\s*\{usd !== null \? formatCardUsd/)
  assert.ok(m, "the price row")
  const f = fluid(m![1])
  assert.equal(f.rem, 1.5)
  assert.equal(f.floor, f.rem * 16)
  assert.match(m![1], /leading-\[1\.3334\]/, "text-2xl's line height")
})

test("D2b-3: the home headings: their longest word fits rather than breaks, never below the size at 100% text; the history table's heading row", () => {
  const h1 = home.match(/<div className="@container">\s*<h1 className="([^"]+)">\s*Compare exchange rates, <span/)
  assert.ok(h1, "the h1 and its column as container")
  const [base, md] = h1![1].split(" md:")
  for (const [cls, rem] of [[base, 1.875], [md, 2.25]] as const) {
    const f = fluid(cls)
    assert.equal(f.rem, rem, "text-3xl / md:text-4xl where they fit")
    assert.equal(f.floor, rem * 16)
    assert.ok(f.cqi <= 100 / 4.72, "\"exchange\" (4.72 em) fits the column")
  }
  assert.match(h1![1], /\bbreak-words\b/, "a last resort")
  const h2 = home.match(/<div className="@container glass-card p-6 md:p-8 flex flex-col gap-4">[\s\S]*?<h2 className="([^"]+)">\s*What is Currency<wbr \/>Versus\?/)
  assert.ok(h2, "the h2 breaks between Currency and Versus, its card the container")
  const f2 = fluid(h2![1])
  assert.equal(f2.rem, 1.25)
  assert.equal(f2.floor, 20)
  assert.ok(f2.cqi <= 100 / 4.43, "\"Currency\" (4.43 em) fits the card")
  assert.match(h2![1], /leading-\[1\.4\]/, "text-xl's line height")
  assert.match(history, /<div className="flex flex-wrap items-center justify-between gap-x-3">\s*<h2[^>]*>\s*Historical Comparison/)
})

test("D2b-3: the Spanish, French and Portuguese home cards: the amount keeps its currency on its line and shrinks rather than run out, never below text-lg at 100%", () => {
  for (const [lang, src] of Object.entries(lists)) {
    assert.match(src, /<Link href=\{href\} className="@container flex flex-col gap-1 min-h-\[44px\] rounded-xl p-4"/, lang)
    const m = src.match(/<span className="(text-\[length:[^"]+) font-semibold break-words"/)
    assert.ok(m, `${lang}: the amount`)
    const f = fluid(m![1])
    assert.equal(f.rem, 1.125, lang)
    assert.equal(f.floor, f.rem * 16, lang)
    assert.match(m![1], /leading-\[1\.5556\]/, `${lang}: text-lg's line height`)
    assert.match(src, /<span className="whitespace-nowrap">\{amount\}<\/span>/, `${lang}: the amount is not split from its currency`)
  }
})

test("D2b-3: the metal tile labels fit their tile; words wider than their box break in the currency notes, and nowhere page-wide", () => {
  const label = metal.match(/className=\{`@container flex flex-col gap-1 p-3 rounded-xl bg-white\/5 border border-white\/5[^`]*`\}\s*>[\s\S]*?<span className="([^"]+)">\s*\{label\}/)
  assert.ok(label, "the metal tile label, its tile the container")
  const fl = fluid(label![1])
  assert.equal(fl.rem, 0.75)
  assert.equal(fl.floor, 12)
  assert.ok(fl.cqi <= 100 / 5.2, "\"PROVIDER\" (5.2 em) fits the tile")
  assert.match(label![1], /leading-\[1\.3334\] text-slate-500 font-mono uppercase tracking-wider break-words/)
  assert.match(pair, /<ul className="list-disc pl-5 text-sm flex flex-col gap-1 break-words"/)
  const css = read("app", "globals.css")
  assert.doesNotMatch(css.replace(/\/\*[\s\S]*?\*\//g, ""), /overflow-wrap|word-break/, "a page-wide rule splits figures that were not overflowing before")
})
