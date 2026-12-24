// Task E1, Görev 3: the privacy pages (/privacy/, /tr/gizlilik/) say what the
// code does. When this file fails after a change elsewhere: write the new
// address, storage key or analytics call into BOTH pages, move PRIVACY_UPDATED
// (privacy.ts) to today, then extend the lists here.
import { test } from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { KEPT_HOURS, PRIVACY_UPDATED } from "./privacy.ts"
import { SITE_OWNER_NAME, CONTACT_EMAIL, REPO_URL, ISSUES_URL } from "./site-owner.ts"

const SRC = path.join(path.dirname(fileURLToPath(import.meta.url)), "..")
const ROOT = path.join(SRC, "..")
const read = (...p: string[]) => fs.readFileSync(path.join(SRC, ...p), "utf8").replace(/\r\n/g, "\n")
const code = (s: string) => s.replace(/^\s*\/\/.*$/gm, "").replace(/\/\*[\s\S]*?\*\//g, "")
const sources = fs.readdirSync(SRC, { recursive: true }).map(String)
  .filter((f) => /\.tsx?$/.test(f) && !f.endsWith(".test.ts"))
  .map((f) => ({ file: f.replace(/\\/g, "/"), text: code(fs.readFileSync(path.join(SRC, f), "utf8")) }))
const PAGES = [code(read("app", "(en)", "privacy", "page.tsx")), code(read("app", "(tr)", "tr", "gizlilik", "page.tsx"))]
const ABOUT = [code(read("app", "(en)", "about", "page.tsx")), code(read("app", "(tr)", "tr", "hakkinda", "page.tsx"))]
const UPDATE = "update /privacy/, /tr/gizlilik/ and PRIVACY_UPDATED, then this list"

test("every outside address in the code is known, and those the browser contacts are on both privacy pages", () => {
  // contacted by the visitor's browser → what the privacy pages must say
  const CONTACTED: Record<string, string> = {
    "api.frankfurter.dev": "api.frankfurter.dev",
    "api.gold-api.com": "api.gold-api.com",
    "static.cloudflareinsights.com": "Cloudflare Web Analytics",
    "cloudflareinsights.com": "Cloudflare Web Analytics",
  }
  // never contacted by it: links to click, names in structured data and XML, build-time requests
  const NOT_CONTACTED = ["currencyversus.com", "frankfurter.dev", "gold-api.com", "github.com", "www.cloudflare.com", "developers.cloudflare.com", "schema.org", "www.ecb.europa.eu", "www.sitemaps.org", "www.w3.org", "api.indexnow.org", "www.indexnow.org"]
  const headers = fs.readFileSync(path.join(ROOT, "public", "_headers"), "utf8")
  const found = new Set([...sources.map((s) => s.text), headers].flatMap((t) => [...t.matchAll(/(?:https?|wss?):\/\/([a-z0-9.-]+)/gi)].map((m) => m[1].toLowerCase())))
  const unknown = [...found].filter((h) => !(h in CONTACTED) && !NOT_CONTACTED.includes(h))
  assert.deepEqual(unknown, [], UPDATE)
  for (const [host, words] of Object.entries(CONTACTED)) {
    for (const p of PAGES) assert.ok(p.includes(words), `${host}: ${UPDATE}`)
  }
  // what the security policy lets the browser reach is exactly the contacted list
  const allowed = [...new Set([...headers.matchAll(/https:\/\/([a-z0-9.-]+)/g)].map((m) => m[1]))].sort()
  assert.deepEqual(allowed, Object.keys(CONTACTED).sort(), UPDATE)
})

test("every place the code saves something in the browser is known and on both privacy pages", () => {
  const using = (re: RegExp) => sources.filter((s) => re.test(s.text)).map((s) => s.file).sort()
  assert.deepEqual(using(/\blocalStorage\b(?!<\/span>)/), ["lib/cache.ts"], UPDATE)
  assert.deepEqual(using(/\bsessionStorage\b(?!<\/span>)/), ["hooks/usePairNavigation.ts"], UPDATE)
  assert.deepEqual(using(/document\.cookie|cookieStore|\bindexedDB\b|\bcaches\.|serviceWorker/), [], UPDATE)
  // what is saved: the calls that write, by file and kind
  const writes = sources.filter((s) => s.file !== "lib/cache.ts").flatMap((s) => [...s.text.matchAll(/cacheSet\((.*)\)/g)].map((m) => `${s.file} ${m[1].split(", ").slice(-2).join(" ")}`)).sort()
  assert.deepEqual(writes, ['hooks/usePairView.ts FRESH_TTL.shortHistory "history"', 'lib/api.ts FRESH_TTL.latest "fx"', 'lib/api.ts FRESH_TTL.metal "metal"'], UPDATE)
  const nav = code(read("hooks", "usePairNavigation.ts"))
  assert.deepEqual([...nav.matchAll(/"(cv_\w+)"/g)].map((m) => m[1]), ["cv_swap_notice", "cv_carry_view"], UPDATE)
  assert.match(nav, /export interface CarriedView \{\n?\r?\n?\s*period: string\r?\n\s*date: string\r?\n\}/, UPDATE)
  assert.match(read("lib", "cache.ts"), /const PREFIX = "cv_"/)
  for (const p of PAGES) for (const w of ["localStorage", "sessionStorage", ">cv_<", "KEPT_HOURS.latest", "KEPT_HOURS.series / 24", "KEPT_HOURS.metal"]) assert.ok(p.includes(w), w)
  // hours and days as printed on the pages
  assert.deepEqual(KEPT_HOURS, { latest: 10, series: 120, metal: 2.5 })
})

test("the privacy pages: dated, no legal conclusion, no ads, the amount's one exception named as the tool names it", () => {
  assert.match(PRIVACY_UPDATED, /^\d{4}-\d{2}-\d{2}$/)
  for (const p of PAGES) {
    assert.match(p, /PRIVACY_UPDATED\}|\(PRIVACY_UPDATED\)/)
    assert.doesNotMatch(p, /KVKK|GDPR|compl(y|iant|iance)|uyumlu|reklam|(?<!\p{L})ads?(?!\p{L})|advertis/iu)
    assert.match(p, /<ContactEmail \/>/)
  }
  assert.match(PAGES[0], /&ldquo;Include the amount&rdquo;/)
  assert.match(PAGES[1], /&ldquo;Tutarı dahil et&rdquo;/)
})

test("the owner and the address are written in one file; no name until the owner gives one, no other e-mail address anywhere", () => {
  assert.equal(SITE_OWNER_NAME, null)
  assert.equal(CONTACT_EMAIL, "contact@currencyversus.com")
  for (const p of ABOUT) {
    assert.equal((p.match(/SITE_OWNER_NAME/g) ?? []).length, 3) // import, the condition, the name
    assert.match(p, /\{SITE_OWNER_NAME && \(?\s*<p/) // nothing at all while it is null
    assert.match(p, /<OutLink href=\{REPO_URL\}>/)
    assert.match(p, /<OutLink href=\{ISSUES_URL\}>/)
    assert.match(p, /<ContactEmail \/>/)
  }
  assert.equal(REPO_URL, "https://github.com/mangdasire1/currencyversus")
  assert.equal(ISSUES_URL, `${REPO_URL}/issues`)
  const files = ["src", "scripts", "public", "workers", ".github"].flatMap((d) =>
    fs.readdirSync(path.join(ROOT, d), { recursive: true }).map((f) => path.join(ROOT, d, String(f))).filter((f) => /\.(tsx?|mjs|js|jsonc?|ya?ml|txt|md|css)$|_headers$/.test(f) && !f.includes("node_modules") && fs.statSync(f).isFile()))
  for (const f of files) {
    const addresses = [...fs.readFileSync(f, "utf8").matchAll(/[\w.+-]+@[\w-]+(?:\.[\w-]+)*\.[a-z]{2,}\b/gi)].map((m) => m[0]).filter((a) => a !== CONTACT_EMAIL && !/@example\.(com|org)$/.test(a))
    assert.equal(addresses.length, 0, `an e-mail address in ${path.relative(ROOT, f)}`)
  }
  // Cloudflare's address rewriting is switched off around ours, by its documented comments
  assert.match(read("components", "InfoText.tsx"), /<!--email_off--><a href="mailto:\$\{CONTACT_EMAIL\}"[^`]*<\/a><!--\/email_off-->/)
})

test("About: each check it names is one the build or the daily monitor runs", () => {
  const build = JSON.parse(fs.readFileSync(path.join(ROOT, "package.json"), "utf8")).scripts.build as string
  for (const s of ["verify:by-year", "verify:i18n", "verify:metals"]) assert.ok(build.includes(`npm run ${s} &&`), s)
  const monitor = fs.readFileSync(path.join(ROOT, ".github", "workflows", "production-monitor.yml"), "utf8")
  assert.match(monitor, /check-production\.mjs/)
  assert.match(monitor, /cron: "\d+ \d+ \* \* \*"/) // every day
})
