// The metal pages' Quick Stats tiles (task D2b ek-2): no figure, currency code
// or date is ever split in the middle, at 320–430 px with 100% and 200% text.
// The tile's width is worked out from the page's own classes (read from the
// source, so a changed padding, gap or column rule changes the sum); a word fits
// when its width (characters × 0.6 em, JetBrains Mono) is no wider than the
// tile's content box at the font size the page gives it.

import { test } from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { tileValueFontSize, longestWord, MONO_ADVANCE_EM, SLACK_EM } from "./metal-tiles.ts"

const SRC = path.join(path.dirname(fileURLToPath(import.meta.url)), "..")
const page = fs.readFileSync(path.join(SRC, "app", "(en)", "[pair]", "MetalPageClient.tsx"), "utf8")
const stats = page.slice(page.indexOf("{/* Quick Stats */}"), page.indexOf("{/* Quick Stats */}") + 4000)

// values of the kind the tiles show: price per oz and per gram in every target
// currency (KRW and JPY are the longest), USD, the provider's time; and longer
// ones than today's, so that a rise in prices still fits
const VALUES = [
  "6,345,678 KRW", "10,345,678 KRW", "201,234 KRW", "678,123 JPY", "21,802 JPY", "385,123 INR",
  "3,417.2 EUR", "109.87 EUR", "4,330.5 USD", "42.906 USD", "1,326.3 USD", "0.98765 GBP",
  "2026-12-20 12:28 UTC", "—", "123,456,789 KRW",
]
const WIDTHS = Array.from({ length: 111 }, (_, i) => 320 + i) // 320–430 px

const rem = (cls: string, re: RegExp) => {
  const m = stats.match(re) ?? page.match(re)
  assert.ok(m, `no ${cls} class`)
  return Number(m[1]) * 0.25 // Tailwind spacing: n × 0.25rem
}

function layout(vw: number, root: number) {
  const mainPad = rem("main px-", /<main className="[^"]*\bpx-(\d+)\b/) * root
  const cardPad = rem("card p-", /className="@container glass-card p-(\d+)\b/) * root
  const gap = rem("grid gap-", /className=\{`grid [^`]*\bgap-(\d+)`\}/) * root
  const tilePad = rem("tile p-", /className=\{`@container flex flex-col gap-1 p-(\d+)\b/) * root
  const cols2 = stats.match(/className=\{`grid grid-cols-1 @min-\[(\d+)rem\]:grid-cols-2 /)
  assert.ok(cols2, "the tiles' columns do not follow the card's width in rem")
  const card = vw - 2 * mainPad - 2 * cardPad
  const cols = card >= Number(cols2[1]) * root ? 2 : 1
  const tile = (card - (cols - 1) * gap) / cols
  return { cols, content: tile - 2 * tilePad - 2 } // 1 px border each side
}

// the font size tileValueFontSize gives, in px, inside a tile `content` px wide
function fontPx(value: string, content: number, root: number) {
  const m = tileValueFontSize(value).match(/^min\(0\.875rem, ([\d.]+)cqi\)$/)
  assert.ok(m, tileValueFontSize(value))
  return Math.min(0.875 * root, (Number(m[1]) / 100) * content)
}

test("D2b ek-2: the tile value wraps only at its spaces — no break-all, break-words or overflow-wrap, the size from tileValueFontSize", () => {
  assert.doesNotMatch(page, /break-all|break-anywhere/)
  const value = stats.match(/<span className="([^"]*)"( style=\{\{[^}]*\}\})?>\s*\{value\}/)
  assert.ok(value, "no value span")
  assert.doesNotMatch(value[1], /break-|wrap-|hyphens/)
  assert.match(value[1], /\btext-sm\b/) // its line height
  assert.equal(value[2], " style={{ fontSize: tileValueFontSize(value) }}")
  assert.match(stats, /className=\{`@container flex flex-col gap-1 p-3 /) // the tile is the cqi container
})

test("D2b ek-2: no figure, currency code or date is split inside a tile, 320–430 px, 100% and 200% text", () => {
  const split: string[] = []
  for (const root of [16, 32]) {
    for (const vw of WIDTHS) {
      const { cols, content } = layout(vw, root)
      for (const v of VALUES) {
        const f = fontPx(v, content, root)
        for (const w of v.split(" ")) {
          if (w.length * MONO_ADVANCE_EM * f > content + 0.01) split.push(`${vw}px ${root / 16 * 100}% ${cols} col: "${w}" ${(w.length * MONO_ADVANCE_EM * f).toFixed(1)} > ${content.toFixed(1)}`)
        }
      }
    }
  }
  assert.deepEqual(split.slice(0, 5), [])
})

test("D2b ek-2: where the value fitted at 100% text it is unchanged: two tiles a row, 14 px", () => {
  for (const vw of WIDTHS) {
    const { cols, content } = layout(vw, 16)
    assert.equal(cols, 2, `${vw}px`)
    for (const v of VALUES.filter((v) => (longestWord(v) * MONO_ADVANCE_EM + SLACK_EM) * 14 <= content)) assert.equal(fontPx(v, content, 16), 14, `${vw}px "${v}"`)
  }
  // four a row from 640 px, as before, whenever the card is 33rem wide (it is 34rem
  // and more at 100% text, a scroll bar included)
  assert.match(stats, /"sm:@min-\[33rem\]:grid-cols-4"/)
  // at 200% text the figures are never smaller than at 100% for today's values
  for (const vw of WIDTHS) {
    const { content } = layout(vw, 32)
    for (const v of ["6,345,678 KRW", "678,123 JPY", "3,417.2 EUR", "2026-12-20 12:28 UTC"]) assert.ok(fontPx(v, content, 32) >= 14, `${vw}px "${v}" ${fontPx(v, content, 32)}`)
  }
})

test("D2b ek-2: longestWord and tileValueFontSize", () => {
  assert.equal(longestWord("6,345,678 KRW"), 9)
  assert.equal(longestWord("—"), 1)
  assert.equal(longestWord("2026-12-20 12:28 UTC"), 10)
  assert.equal(tileValueFontSize("6,345,678 KRW"), "min(0.875rem, 18.18cqi)") // 100 / (9 × 0.6 + 0.1)
})

test("C1-3: on a USD page no tile repeats the price per oz — three tiles, three a row from 640 px; elsewhere four", () => {
  // the price in USD only where the page is not in USD
  assert.match(stats, /\.\.\.\(target === "USD"\s*\? \[\]\s*: \[\{\s*label: "Price in USD",/)
  // three a row from 640 px on a USD page, four elsewhere; below, the last of three across both columns
  assert.match(stats, /\$\{target === "USD" \? "sm:@min-\[33rem\]:grid-cols-3" : "sm:@min-\[33rem\]:grid-cols-4"\}/)
  assert.match(stats, /target === "USD" && label === "Provider update" \? " @min-\[13rem\]:col-span-2 sm:@min-\[33rem\]:col-span-1" : ""/)
  // and the build checks every metal page's tiles
  const verify = fs.readFileSync(path.join(SRC, "..", "scripts", "verify-metals.mjs"), "utf8")
  assert.match(verify, /const wanted = target === "USD" \? "Price per oz, Price per gram, Provider update" : "Price per oz, Price per gram, Price in USD, Provider update"/)
  assert.match(verify, /if \(labels !== wanted\) problems\.push\(`Quick Stats tiles/)
})
