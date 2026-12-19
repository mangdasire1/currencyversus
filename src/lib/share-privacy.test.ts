// Task D1-5: the amount is not written to the address bar until "Share" is
// pressed, then only when "Include the amount" is ticked (off by default) and
// the amount is valid; raw input never reaches an address; nothing sends an
// amount, a date or an address parameter to analytics.
import { test } from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { TR_TWO_DATES } from "./ui-tr.ts"
import { ES_TWO_DATES } from "./ui-es.ts"
import { PT_TWO_DATES } from "./ui-pt.ts"
import { FR_TWO_DATES } from "./ui-fr.ts"

const SRC = path.join(path.dirname(fileURLToPath(import.meta.url)), "..")
const read = (...p: string[]) => fs.readFileSync(path.join(SRC, ...p), "utf8")
const code = (s: string) => s.replace(/^\s*\/\/.*$/gm, "").replace(/\/\*[\s\S]*?\*\//g, "")
const sources = fs.readdirSync(SRC, { recursive: true }).map(String)
  .filter((f) => /\.tsx?$/.test(f) && !f.endsWith(".test.ts"))
  .map((f) => ({ file: f.replace(/\\/g, "/"), text: code(fs.readFileSync(path.join(SRC, f), "utf8")) }))

// The body of `async function share() { … }` in the two-dates tool.
function shareBody(tool: string): string {
  const start = tool.indexOf("async function share() {")
  assert.ok(start >= 0, "share() not found")
  let depth = 0
  for (let i = tool.indexOf("{", start); i < tool.length; i++) {
    if (tool[i] === "{") depth++
    else if (tool[i] === "}" && --depth === 0) return tool.slice(start, i + 1)
  }
  throw new Error("share() not closed")
}

test("D1-5: the address bar is written in one place only — the share button", () => {
  const writers = sources.filter((s) => /history\.(replaceState|pushState)\(|location\.(href|search|hash)\s*=|location\.(assign|replace)\(/.test(s.text)).map((s) => s.file)
  assert.deepEqual(writers, ["components/pilot/TwoDatesTool.tsx"])
  const tool = code(read("components", "pilot", "TwoDatesTool.tsx"))
  assert.equal(tool.match(/replaceState\(/g)?.length, 1)
  assert.match(shareBody(tool), /window\.history\.replaceState\(window\.history\.state, "", sharePath\)/)
  // page navigation (pair pickers) goes to a plain pair address; a view it carries stays in sessionStorage
  const nav = sources.filter((s) => /router\.(push|replace)\(/.test(s.text)).map((s) => s.file)
  assert.deepEqual(nav, ["hooks/usePairNavigation.ts"])
  assert.match(read("hooks", "usePairNavigation.ts"), /router\.push\(nav\.path\)/)
})

test("D1-5: 'Include the amount' is off by default; the link carries the amount only when ticked and valid", () => {
  const tool = code(read("components", "pilot", "TwoDatesTool.tsx"))
  assert.match(tool, /const \[includeAmount, setIncludeAmount\] = useState\(false\)/)
  assert.match(tool, /const sharePath = shareLink\(includeAmount && parsed\.ok\)/)
  assert.match(tool, /checked=\{includeAmount && parsed\.ok\}\s*disabled=\{!parsed\.ok\}/)
  assert.match(tool, /<label className="inline-flex items-center gap-2 min-h-\[44px\]/) // a 44 px target
  assert.match(tool, /\{t \? t\.includeAmount : "Include the amount"\}/)
  assert.equal(TR_TWO_DATES.includeAmount, "Tutarı dahil et")
  for (const t of [ES_TWO_DATES, PT_TWO_DATES, FR_TWO_DATES]) assert.ok(t.includeAmount.length > 0)
  // both pages: the amount is the parsed canonical form or the default — the raw text has no way in
  for (const [file, parsed] of [[["app", "(en)", "[pair]", "PilotPairPageClient.tsx"], "twoField.parsed"], [["components", "pilot", "LocaleFxPage.tsx"], "twoParsed"]] as const) {
    const page = code(read(...file))
    assert.ok(page.includes(`amount: withAmount && ${parsed}.ok ? ${parsed}.canonical : SHARE_DEFAULT_AMOUNT`), file.at(-1))
    assert.doesNotMatch(page, /shareQuery\(\s*\{\s*amount: [^}]*twoDatesAmount/, file.at(-1))
    assert.match(page, /shareLink=\{shareLink\}/, file.at(-1))
  }
})

test("D1-5: no amount, date or address parameter goes to analytics — there is no analytics call at all", () => {
  // The only analytics is Cloudflare Web Analytics, added by the host; the site's
  // code never calls it, never beacons, and writes no address while a view is edited.
  const ANALYTICS = /sendBeacon|\bgtag\(|\bdataLayer\b|\bplausible\(|plausible\.io|\bzaraz\b|__cfBeacon|cloudflareinsights|\bumami\b|\bposthog\b|\bmixpanel\b|\banalytics\.(track|page)\(/i
  assert.deepEqual(sources.filter((s) => ANALYTICS.test(s.text)).map((s) => s.file), [])
  // the page's own requests (http.ts) carry dates for rates, never an amount
  const http = code(read("lib", "http.ts"))
  assert.doesNotMatch(http, /amount/i)
  // and the security policy allows no other place to send anything
  const headers = fs.readFileSync(path.join(SRC, "..", "public", "_headers"), "utf8")
  const connect = headers.match(/connect-src ([^;]+);/)![1].split(/\s+/)
  assert.deepEqual(connect, ["'self'", "https://api.frankfurter.dev", "https://api.gold-api.com", "https://cloudflareinsights.com"])
})
