// Which characters a font can draw (tasks C3-4, C7-3). Pure parsing — tested
// in tr-share.test.ts and fonts.test.ts.
//
// The share images (share-image.tsx) are drawn by next/og with its built-in
// font, Geist Regular, shipped inside the next package
// (next/dist/compiled/@vercel/og/Geist-Regular.ttf). For a character the font
// lacks, the renderer would try to download a font while the site builds.
// Instead, every character of a card is looked up in the font's cmap first,
// and a missing one stops the build with its name.
//
// The pages use the site's own fonts (src/app/fonts/*.woff2): a character
// none of a family's files has is drawn by a system font instead. The build
// reads their cmaps too (woff2CodePoints) and checks every page's text
// (scripts/verify-i18n.mjs, "glyphs").

import { brotliDecompressSync } from "node:zlib"

// Code points mapped by a TrueType/OpenType font (cmap subtables of format 4
// and 12, which cover every font used here).
export function cmapCodePoints(font: Uint8Array): Set<number> {
  const v = new DataView(font.buffer, font.byteOffset, font.byteLength)
  const tables = v.getUint16(4)
  let cmap = -1
  for (let i = 0; i < tables; i++) {
    const r = 12 + i * 16
    if (String.fromCharCode(font[r], font[r + 1], font[r + 2], font[r + 3]) === "cmap") cmap = v.getUint32(r + 8)
  }
  if (cmap < 0) throw new Error("font has no cmap table")
  const has = new Set<number>()
  const subtables = v.getUint16(cmap + 2)
  for (let i = 0; i < subtables; i++) {
    const off = cmap + v.getUint32(cmap + 4 + i * 8 + 4)
    const format = v.getUint16(off)
    if (format === 4) {
      const segX2 = v.getUint16(off + 6)
      const ends = off + 14
      const starts = ends + segX2 + 2
      for (let s = 0; s < segX2 / 2; s++) {
        const end = v.getUint16(ends + 2 * s)
        for (let c = v.getUint16(starts + 2 * s); c <= end && c !== 0xffff; c++) has.add(c)
      }
    } else if (format === 12) {
      const groups = v.getUint32(off + 12)
      for (let g = 0; g < groups; g++) {
        const p = off + 16 + g * 12
        for (let c = v.getUint32(p), end = v.getUint32(p + 4); c <= end; c++) has.add(c)
      }
    }
  }
  return has
}

// Distinct characters of `text` the font cannot draw. Only the ordinary space,
// tab and line breaks need no glyph: other spaces do (the no-break space
// U+00A0, the narrow no-break space U+202F, which Geist and the site's fonts
// lack), and a font without one would make the renderer look for another
// (task C7-0).
export function missingGlyphs(text: string, has: Set<number>): string[] {
  return [...new Set([...text])].filter((c) => !/[ \t\n\r]/.test(c) && !has.has(c.codePointAt(0)!))
}

// The 63 table tags a WOFF2 file names by index (WOFF2 spec, 5.1).
const WOFF2_TAGS = [
  "cmap", "head", "hhea", "hmtx", "maxp", "name", "OS/2", "post", "cvt ", "fpgm", "glyf", "loca", "prep", "CFF ", "VORG", "EBDT",
  "EBLC", "gasp", "hdmx", "kern", "LTSH", "PCLT", "VDMX", "vhea", "vmtx", "BASE", "GDEF", "GPOS", "GSUB", "EBSC", "JSTF", "MATH",
  "CBDT", "CBLC", "COLR", "CPAL", "SVG ", "sbix", "acnt", "avar", "bdat", "bloc", "bsln", "cvar", "fdsc", "feat", "fmtx", "fvar",
  "gvar", "hsty", "just", "lcar", "mort", "morx", "opbd", "prop", "trak", "Zapf", "Silf", "Glat", "Gloc", "Feat", "Sill",
]

// Code points mapped by a WOFF2 font (the site's .woff2 files). WOFF2 stores
// the tables one after another in a single Brotli stream; cmap is never
// transformed, so it is read as is and handed to cmapCodePoints.
export function woff2CodePoints(font: Uint8Array): Set<number> {
  const v = new DataView(font.buffer, font.byteOffset, font.byteLength)
  if (v.getUint32(0) !== 0x774f4632) throw new Error("not a WOFF2 font")
  let p = 48 // after the header
  const base128 = () => {
    let n = 0
    for (let i = 0; i < 5; i++) {
      const b = font[p++]
      n = n * 128 + (b & 0x7f)
      if (!(b & 0x80)) return n
    }
    throw new Error("WOFF2: bad UIntBase128")
  }
  const tables: { tag: string; length: number }[] = []
  for (let i = v.getUint16(12); i > 0; i--) {
    const flags = font[p++]
    let tag = WOFF2_TAGS[flags & 0x3f]
    if ((flags & 0x3f) === 0x3f) {
      tag = String.fromCharCode(font[p], font[p + 1], font[p + 2], font[p + 3])
      p += 4
    }
    const version = flags >> 6
    let length = base128()
    // glyf and loca are transformed at version 0, every other table at any other version
    if ((tag === "glyf" || tag === "loca") === (version === 0)) length = base128()
    tables.push({ tag, length })
  }
  const data = brotliDecompressSync(font.subarray(p, p + v.getUint32(20)))
  let offset = 0
  for (const t of tables) {
    if (t.tag === "cmap") {
      // a one-table font around it: the layout cmapCodePoints reads
      const sfnt = new Uint8Array(28 + t.length)
      const w = new DataView(sfnt.buffer)
      w.setUint16(4, 1)
      sfnt.set([0x63, 0x6d, 0x61, 0x70], 12) // "cmap"
      w.setUint32(20, 28)
      sfnt.set(data.subarray(offset, offset + t.length), 28)
      return cmapCodePoints(sfnt)
    }
    offset += t.length
  }
  throw new Error("WOFF2: no cmap table")
}
