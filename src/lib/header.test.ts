// The site header's language button and logo (task D2-1): src/components/Header.tsx.
// The built pages are checked after every build by scripts/verify-i18n.mjs
// (one button per page, its links, the logo's target and name per language).
import { test } from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { TR_HEADER, TR_HOME } from "./tr-pages.ts"
import { ES_HEADER, ES_HOME } from "./es-pages.ts"
import { PT_HEADER, PT_HOME } from "./pt-pages.ts"
import { FR_HEADER, FR_HOME } from "./fr-pages.ts"

const SRC = path.join(path.dirname(fileURLToPath(import.meta.url)), "..")
const read = (...p: string[]) => fs.readFileSync(path.join(SRC, ...p), "utf8")
const header = read("components", "Header.tsx")

// LANGUAGE_MENU_SCRIPT as written in Header.tsx (a .tsx file cannot be imported here)
function menuScript(): string {
  const m = header.match(/export const LANGUAGE_MENU_SCRIPT =\s*('(?:[^'\\]|\\.)*')\s*\+\s*('(?:[^'\\]|\\.)*')/)
  assert.ok(m, "LANGUAGE_MENU_SCRIPT not found")
  return (JSON.parse(`"${m![1].slice(1, -1).replace(/"/g, '\\"')}"`) as string) + (JSON.parse(`"${m![2].slice(1, -1).replace(/"/g, '\\"')}"`) as string)
}

// A page with one header <details>: the script run against it.
function page(open: boolean) {
  const listeners: Record<string, (e: unknown) => void> = {}
  let focused: unknown = null
  const summary = { focus() { focused = summary } }
  const inside = {}
  const details = {
    open,
    querySelector: (s: string) => (s === "summary" ? summary : null),
    contains: (t: unknown) => t === details || t === summary || t === inside,
  }
  const document = { querySelector: (s: string) => (s === "header details[open]" && details.open ? details : null) }
  const addEventListener = (type: string, fn: (e: unknown) => void) => { listeners[type] = fn }
  new Function("document", "addEventListener", menuScript())(document, addEventListener)
  return { details, summary, inside, listeners, focused: () => focused }
}

test("D2-1: Escape closes the open language list and puts focus back on its button; other keys do nothing", () => {
  const p = page(true)
  p.listeners.keydown({ key: "Enter" })
  assert.equal(p.details.open, true)
  p.listeners.keydown({ key: "Escape" })
  assert.equal(p.details.open, false)
  assert.equal(p.focused(), p.summary)
  const closed = page(false)
  closed.listeners.keydown({ key: "Escape" }) // nothing open: no error, no focus moved
  assert.equal(closed.focused(), null)
})

test("D2-1: a click outside closes the list; a click on it or in it does not", () => {
  const p = page(true)
  p.listeners.click({ target: p.inside })
  assert.equal(p.details.open, true)
  p.listeners.click({ target: p.summary })
  assert.equal(p.details.open, true)
  p.listeners.click({ target: {} })
  assert.equal(p.details.open, false)
})

test("D2-1: the script is a few hundred bytes and runs once per document", () => {
  const size = Buffer.byteLength(menuScript())
  assert.ok(size < 400, `${size} bytes`)
  const doc = read("app", "site-document.tsx")
  assert.match(doc, /<script dangerouslySetInnerHTML=\{\{ __html: LANGUAGE_MENU_SCRIPT \}\} \/>/)
  assert.doesNotMatch(header.replace(/\/\/.*$/gm, ""), /<script/) // not once per header
})

test("D2-1: one language button: <details>/<summary> with the page's language code, the links inside it, no button without other versions", () => {
  // the row from 390 px (task C1-2: below it, the menu button — its own test below)
  const code = header.replace(/\/\/.*$/gm, "").replace(/<details className="min-\[390px\]:hidden">[\s\S]*?<\/details>/, "")
  assert.match(code, /\{languageLinks\.length > 0 && \(\s*<li>\s*(\{\/\*[\s\S]*?\*\/\}\s*)?<details>\s*<summary/)
  const summary = code.match(/<summary[\s\S]*?<\/summary>/)?.[0] ?? ""
  assert.match(summary, /min-h-\[44px\] min-w-\[44px\]/)
  assert.match(summary, /focus-visible:outline-2/)
  assert.match(summary, /<span className="sr-only sm:not-sr-only"[^>]*>\{languageLabel\}<\/span>/) // the word from 640 px
  assert.match(summary, /<span className="font-semibold">\{lang\.toUpperCase\(\)\}<\/span>/) // the code always
  assert.doesNotMatch(summary, /Globe/) // a language's short name, not a globe
  // the links: after the summary, inside the details, real <a href> with hreflang and lang
  const list = code.match(/<\/summary>([\s\S]*?)<\/details>/)?.[1] ?? ""
  assert.match(list, /<a\s+href=\{link\.href\}\s+hrefLang=\{link\.lang\}\s+lang=\{link\.lang\}/)
  assert.match(list, /className="absolute right-4 top-full/) // under the header, at its right content edge
  assert.equal((code.match(/languageLinks\.map/g) ?? []).length, 1) // and nowhere else
})

test("D2-1: one row at 320 px (logo's name where it fits, D2b-1; narrow padding), yet free to wrap with enlarged text", () => {
  // flex-wrap, not flex-nowrap: at 200 % text a no-wrap row made the page scroll sideways
  assert.match(header, /<header className=\{`[^`]*flex flex-wrap items-center justify-between/)
  assert.match(header, /<nav aria-label=\{navLabel\} className="-mr-1 sm:-mr-3">[\s\S]*?<\/details>\s*<ul className="flex flex-wrap items-center max-\[390px\]:hidden">/)
  assert.doesNotMatch(header, /flex-nowrap/)
  // the open list is placed against the header, not the button (which may wrap to the left), and never wider than it
  assert.match(header, /<header className=\{`relative /)
  assert.match(header, /<details>/)
  assert.equal((header.match(/<details className/g) ?? []).length, 1) // the menu button below 390 px (task C1-2) only
  assert.match(header, /<ul className="absolute right-4 top-full -mt-1 w-max max-w-\[calc\(100%-2rem\)\]/)
  // the logo's name (task D2b-1): shown wherever it fits beside the menu, else it wraps to a
  // clipped second line and the icon stays; no width threshold, no script
  assert.match(header, /<div className="flex-1 min-w-\[44px\] h-\[2\.75rem\] overflow-hidden">\s*<Link href=\{home\} aria-label=\{logoLabel\} className="flex flex-wrap items-center gap-x-2 max-w-full w-fit min-h-\[44px\] min-w-\[44px\]">\s*<span className="flex items-center h-\[2\.75rem\]">/)
  assert.match(header, /<span data-wordmark="" className="whitespace-nowrap text-\[0\.9375rem\] sm:text-lg font-bold tracking-tight"[^>]*>\s*Currency<span[^>]*>Versus<\/span>/)
  assert.doesNotMatch(header, /sr-only sm:not-sr-only text-lg/)
  assert.match(header, /className="inline-flex items-center justify-center min-h-\[44px\] min-w-\[44px\] px-1 sm:px-3 text-sm whitespace-nowrap/)
})

test("D2 note: the logo leads to each language's own home and is named in that language", () => {
  assert.match(header, /<Link href=\{home\} aria-label=\{logoLabel\} className="[^"]*min-h-\[44px\] min-w-\[44px\]/)
  assert.match(header, /home = "\/",/)
  assert.match(header, /lang = "en",\s+languageLabel = "Language",\s+logoLabel = "CurrencyVersus home",/)
  const cases: Array<[{ home: string; lang: string; languageLabel: string; logoLabel: string }, string, string, string, string]> = [
    [TR_HEADER, TR_HOME.tr, "tr", "Dil", "CurrencyVersus ana sayfası"],
    [ES_HEADER, ES_HOME.es, "es", "Idioma", "CurrencyVersus, página de inicio"],
    [PT_HEADER, PT_HOME.pt, "pt", "Idioma", "CurrencyVersus, página inicial"],
    [FR_HEADER, FR_HOME.fr, "fr", "Langue", "CurrencyVersus, page d’accueil"],
  ]
  for (const [h, home, lang, word, logo] of cases) {
    assert.equal(h.home, `/${lang}/`, lang)
    assert.equal(h.home, home, lang)
    assert.equal(h.lang, lang)
    assert.equal(h.languageLabel, word, lang)
    assert.equal(h.logoLabel, logo, lang)
    assert.ok(h.logoLabel.startsWith("CurrencyVersus"), `${lang}: the visible name first`)
  }
})

test("C1-2: below 390 px one menu button holds the links and the language versions; from 390 px the row as before", () => {
  const code = header.replace(/\/\/.*$/gm, "")
  const menu = code.match(/<details className="min-\[390px\]:hidden">([\s\S]*?)<\/details>/)?.[1] ?? ""
  assert.ok(menu, "no menu button")
  // shown below 390 px only, the row from 390 px only: one of the two at every width
  assert.match(code, /<ul className="flex flex-wrap items-center max-\[390px\]:hidden">/)
  const summary = menu.match(/<summary\s+className="([^"]*)"[\s\S]*?<\/summary>/)
  assert.ok(summary, "no summary")
  for (const c of ["min-h-[44px]", "min-w-[44px]", "items-center", "focus-visible:outline-2"]) assert.ok(summary[1].split(" ").includes(c), c)
  assert.match(summary[0], /<span className="font-semibold">\{menuLabel\}<\/span>/)
  // the page's links, marked current, then its versions in other languages, all 44 px
  assert.match(menu, /\{nav\.map\(\(\{ key, href, label \}\) => \(\s*<li key=\{key\}>\s*<Link\s+href=\{href\}\s+aria-current=\{current === key \? "page" : undefined\}\s+className="flex items-center min-h-\[44px\] min-w-\[44px\]/)
  assert.match(menu, /\{languageLinks\.length > 0 && \([\s\S]*?\{languageLabel\}[\s\S]*?<a href=\{link\.href\} hrefLang=\{link\.lang\} lang=\{link\.lang\} className="flex items-center min-h-\[44px\] min-w-\[44px\]/)
  assert.match(menu, /<ul className="absolute right-4 top-full -mt-1 w-max max-w-\[calc\(100%-2rem\)\]/)
  // the word in each language
  assert.match(code, /menuLabel = "Menu",/)
  assert.deepEqual([TR_HEADER, ES_HEADER, PT_HEADER, FR_HEADER].map((h) => h.menuLabel), ["Menü", "Menú", "Menu", "Menu"])
})
