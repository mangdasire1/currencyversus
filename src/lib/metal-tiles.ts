// Quick Stats tiles on the metal pages (task D2b ek-2): a value such as
// "6,345,678 KRW" or "3,417.2 EUR" wraps only at its spaces, never inside a
// figure or a currency code. Where its longest word is wider than the tile, the
// figure gets smaller in that tile only; where it fits, it stays text-sm (14 px
// at 100% text). Pure — tested in metal-tiles.test.ts.

// JetBrains Mono: every glyph, bold too, advances 0.6 em
export const MONO_ADVANCE_EM = 0.6
// a hair of room for rounding (em)
export const SLACK_EM = 0.1

// The value's longest unbreakable word, in characters ("6,345,678 KRW" → 9).
export function longestWord(value: string): number {
  return Math.max(0, ...value.split(" ").map((w) => w.length))
}

// CSS font-size for the value: text-sm, or the size at which its longest word
// fills the tile's width (cqi of the tile, an @container), whichever is smaller.
export function tileValueFontSize(value: string): string {
  const em = longestWord(value) * MONO_ADVANCE_EM + SLACK_EM
  return `min(0.875rem, ${Math.floor(10000 / em) / 100}cqi)`
}
