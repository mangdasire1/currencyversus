// Saved data is said to be saved: the Turkish pages, and the English pair,
// metal and ratio pages (which already did).
import { test } from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { computeConversion } from "./conversion.ts"

const SRC = path.join(path.dirname(fileURLToPath(import.meta.url)), "..")
const read = (...p: string[]) => fs.readFileSync(path.join(SRC, ...p), "utf8").replace(/\r\n/g, "\n")

test("stale status: either source failing marks the Turkish pages' conversions, an unused source does not", () => {
  const fx = (base: string, stale: boolean) => ({ base, quote: "TRY", rate: 50, date: "2026-11-20", fetchedAt: null, stale, staleAgeMs: null })
  const metals = (stale: boolean) => ({ XAU: { metal: "XAU", usdPerOz: 3539, priceTime: null, fetchedAt: null, stale, staleAgeMs: null } })
  for (const base of ["USD", "EUR"]) {
    assert.equal(computeConversion({ base, quote: "TRY", fx: fx(base, true) }).status, "stale", base)
    assert.equal(computeConversion({ base, quote: "TRY", fx: fx(base, false) }).status, "ready", base)
  }
  const gram = (fxStale: boolean, metalStale: boolean) => computeConversion({ base: "XAU", quote: "TRY", fx: fx("USD", fxStale), metals: metals(metalStale) }).status
  assert.deepEqual([gram(false, false), gram(true, false), gram(false, true)], ["ready", "stale", "stale"])
  assert.equal(computeConversion({ base: "XAU", quote: "USD", fx: fx("USD", true), metals: metals(false) }).status, "ready") // ons: no FX leg
  assert.equal(computeConversion({ base: "XAU", quote: "USD", metals: metals(true) }).status, "stale")
})

test("Turkish pages: one saved-data note, under the result on the four detail pages and on /tr/", () => {
  const note = read("components", "tr", "TrStaleNote.tsx")
  assert.match(note, /<p role="status"[^>]*color: PV\.up[^>]*>\s*\{TR_SAVED_DATA\}\s*<\/p>/)
  assert.match(read("lib", "pilot-format-tr.ts"), /export const TR_SAVED_DATA = "Güncel veri alınamadı; kayıtlı değerler gösteriliyor\."/)
  // the currency pages: the shared one-pair page (task C7-1), same markup as TrStaleNote, the pack's words
  const fx = read("components", "pilot", "LocaleFxPage.tsx")
  assert.match(fx, /const stale = forThisPair && conv\.status === "stale"\n/)
  assert.match(fx, /\{t\.rateLabel\(target, base, 1 \/ rate\)\}\n\s*<\/p>\n\s*\)\}\n\s*<\/div>\n\s*\{stale && \(\s*<p role="status" className="text-sm" style=\{\{ color: PV\.up \}\}>\s*\{t\.saved\}\s*<\/p>\s*\)\}\n\s*<\/section>/)
  assert.match(note, /<p role="status" className="text-sm" style=\{\{ color: PV\.up \}\}>/)
  assert.match(read("lib", "ui-tr.ts"), /  saved: TR_SAVED_DATA,/)
  const gold = read("components", "tr", "TrGoldPage.tsx")
  assert.match(gold, /resultNote=\{\s*<>\s*\{resultNote\}[\s\S]*?\{perOz\.status === "stale" && <TrStaleNote \/>\}\s*<\/>/)
  assert.match(read("components", "tr", "TrHomeList.tsx"), /\{stale && <TrStaleNote \/>\}/)
})

test("English pair, metal and ratio pages: the warning they show for saved data", () => {
  assert.match(read("app", "(en)", "[pair]", "PilotPairPageClient.tsx"), /stale=\{forThisPair && conv\.status === "stale"\}/)
  // on the source line, outside the details, so it is always visible
  const badge = read("components", "pilot", "ProvenanceBadge.tsx")
  assert.match(badge, /<p data-source-line[^>]*>(?:(?!<\/p>)[\s\S])*\{stale && <SavedDataNote ageMs=\{staleAgeMs\} \/>\}(?:(?!<\/p>)[\s\S])*<\/p>/)
  assert.ok(badge.indexOf("<SavedDataNote ageMs") < badge.indexOf("<details className"), "the saved-data note comes before the details")
  assert.match(read("app", "(en)", "[pair]", "MetalPageClient.tsx"), /\{perOz\.status === "stale" && \(\s*<DataFreshness /)
  assert.match(read("components", "DataFreshness.tsx"), /\{conv\.status === "stale" && \([\s\S]{0,120}Showing cached data/)
  const ratio = read("app", "(en)", "[pair]", "MetalRatioPageClient.tsx")
  assert.match(ratio, /const isStale = goldStale \|\| silverStale/)
  assert.match(ratio, /\{isStale && \([\s\S]{0,120}Showing cached data/)
})

test("home: each metal card says so for its own saved price, with the pair pages' component", () => {
  const note = read("components", "SavedDataNote.tsx")
  assert.match(note, /<span style=\{\{ color: PV\.up \}\}>Showing saved data\{ageMs !== null \? ` \(\$\{formatAge\(ageMs\)\}\)` : ""\}<\/span>/)
  const home = read("app", "(en)", "HomeClient.tsx")
  assert.match(home, /const metalRates = \{ XAU: gold, XAG: silver, XPT: platinum, XPD: palladium \}/)
  assert.match(home, /const \{ stale, staleAgeMs \} = metalRates\[code\]/)
  assert.match(home, /\{stale && usd !== null && \(\s*<div className="text-sm">\s*<SavedDataNote ageMs=\{staleAgeMs\} \/>/)
  assert.match(home, /stale=\{metalRates\[metalOnSide as MetalCode\]\.stale\}\s*staleAgeMs=\{metalRates\[metalOnSide as MetalCode\]\.staleAgeMs\}/)
  assert.match(read("components", "HomeMetalCard.tsx"), /\{stale && usdPerOz !== null && \(\s*<p className="text-sm">\s*<SavedDataNote ageMs=\{staleAgeMs\} \/>/)
  // one wording, one place
  for (const f of [["app", "(en)", "HomeClient.tsx"], ["components", "HomeMetalCard.tsx"], ["components", "pilot", "ProvenanceBadge.tsx"]]) {
    assert.doesNotMatch(read(...f), /Showing saved data/, f.join("/"))
  }
})

test("history tables: the saved-rows warning next to the rows, in both languages and on the home page", () => {
  const pilot = read("components", "pilot", "PilotHistoryTable.tsx")
  // the pair pages' table shows the page's one view; its saved flag comes with it (usePairView, task D1-1)
  assert.match(pilot, /const comparisons = tableComparisons\(rows, now\)/)
  for (const page of [read("components", "pilot", "LocaleFxPage.tsx"), read("app", "(en)", "[pair]", "PilotPairPageClient.tsx")]) {
    assert.match(page, /stale=\{view\.stale\}\s*staleAgeMs=\{view\.staleAgeMs\}/)
  }
  assert.match(pilot, /\{stale &&\s*\(t \? \(\s*<p role="status" className="text-sm" style=\{\{ color: PV\.up \}\}>\{t\.saved\}<\/p>\s*\) : \(\s*<p className="text-sm">\s*<SavedDataNote ageMs=\{staleAgeMs\} \/>/)
  assert.match(read("lib", "history-table-tr.ts"), /saved: TR_SAVED_DATA,/)
  const home = read("components", "HomeHistoryTable.tsx")
  // the home table shows the home page's one view and its saved flag (task D1b-1)
  assert.match(read("app", "(en)", "HomeClient.tsx"), /stale=\{view\.stale\}\s*staleAgeMs=\{view\.staleAgeMs\}/)
  assert.match(home, /\{stale && \(\s*<p className="text-sm">\s*<SavedDataNote ageMs=\{staleAgeMs\} \/>/)
})
