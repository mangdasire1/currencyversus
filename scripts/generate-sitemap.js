const fs = require("fs")
const path = require("path")

const CODES = [
  "USD","EUR","GBP","JPY","CHF","CAD","AUD","TRY",
  "CNY","INR","BRL","KRW","SEK","MXN","SGD",
]

const BASE_URL = "https://currencyversus.com"

const pairs = []
for (const base of CODES) {
  for (const target of CODES) {
    if (base !== target) {
      pairs.push(`${base.toLowerCase()}-vs-${target.toLowerCase()}`)
    }
  }
}

// Commodity pages: gold/silver vs 15 currencies + gold-vs-silver ratio = 31
const metalPairs = []
for (const metal of ["gold", "silver"]) {
  for (const code of CODES) {
    metalPairs.push(`${metal}-vs-${code.toLowerCase()}`)
  }
}
metalPairs.push("gold-vs-silver")

const urls = [
  `  <url>\n    <loc>${BASE_URL}/</loc>\n    <changefreq>daily</changefreq>\n    <priority>1.0</priority>\n  </url>`,
  ...pairs.map(
    (pair) =>
      `  <url>\n    <loc>${BASE_URL}/${pair}/</loc>\n    <changefreq>daily</changefreq>\n    <priority>0.8</priority>\n  </url>`
  ),
  ...metalPairs.map(
    (pair) =>
      `  <url>\n    <loc>${BASE_URL}/${pair}/</loc>\n    <changefreq>daily</changefreq>\n    <priority>0.8</priority>\n  </url>`
  ),
]

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join("\n")}
</urlset>`

// Written to public/ so `next build` copies it into out/. Runs from
// next.config.ts at build start (see there), so a sitemap exists however the
// build is started. It has no <lastmod>: real dates are added after the
// build by scripts/sitemap-lastmod.mjs (npm run build), which compares page
// content with the previously published manifest. Never stamp every URL
// with the build date.
// Not written into out/ (task D2-0): this runs before any page is built, and
// a build that then fails must leave the last good out/ as it was — the
// sitemap with its <lastmod> dates included. The export copies public/.
const root = path.join(__dirname, "..")
fs.writeFileSync(path.join(root, "public", "sitemap.xml"), sitemap, "utf-8")
console.log(`✓ sitemap.xml generated with ${pairs.length + metalPairs.length + 1} URLs`)
