// Each currency's first ECB publication day, once per build (task D1b-3).
// Run by next.config.ts at the start of `next build` (and `next dev`); the
// result goes to the build workers in CV_CURRENCY_FIRST_DAYS
// (src/lib/first-days.ts). Prints the JSON on stdout and nothing else; its
// progress goes to stderr. Exits 1 if the days cannot be computed: the build
// then stops rather than publish pair pages without their first day.

import { loadCurrencyFirstDays } from "../src/lib/first-days.ts"
import { fetchSpanChecked } from "../src/lib/ecb-span.ts"
import { CURRENCIES } from "../src/lib/currencies.ts"
import { eurSymbols } from "../src/lib/ecb.ts"

// The same provider and symbols as src/lib/build-data.ts.
const BASE_URL = "https://api.frankfurter.dev/v1"
const CODES = CURRENCIES.map((c) => c.code)
const SYMBOLS = eurSymbols(CODES).join(",")

const t0 = Date.now()
try {
  const { days, spans } = await loadCurrencyFirstDays(new Date(), async (range) => {
    const t = Date.now()
    // a plain process: no Next data cache here, every attempt goes to the provider
    const plain = (url) => fetch(url)
    const { rates, bytes } = await fetchSpanChecked(`${BASE_URL}/${range.start}..${range.end}?symbols=${SYMBOLS}`, range, {
      first: plain,
      again: plain,
      onRetry: (n, why) => console.error(`[first-days] ECB series ${range.start}..${range.end}: attempt ${n} (${why})`),
    })
    console.error(`[first-days] ECB series ${range.start}..${range.end} OK ${(bytes / 1024).toFixed(0)} KB ${Date.now() - t} ms`)
    return rates
  }, CODES)
  const late = Object.entries(days).filter(([, d]) => d > "1999-01-04").map(([c, d]) => `${c} ${d}`)
  console.error(`[first-days] ${CODES.length} currencies from ${spans.length} span(s) in ${Date.now() - t0} ms; after the euro's first day: ${late.join(", ") || "none"}`)
  process.stdout.write(JSON.stringify(days))
} catch (err) {
  console.error(`[first-days] FAILED: ${err instanceof Error ? err.message : String(err)}`)
  process.exit(1)
}
