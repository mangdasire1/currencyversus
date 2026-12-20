// The currency pair page's first screen (task D2-4): under the result one
// line of source and date, the core of the warning in view (not folded), the
// longer explanation in a <details>, a link down to the two-dates tool; from
// 1024 px two columns (title, result, converter, source on the left; chart on
// the right). English: PilotPairPageClient + ProvenanceBadge. The other five
// languages: LocaleFxPage. The built pages are measured in a browser (the
// report of task D2-4); these tests hold the order and the wiring in place.
import { test } from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { TR_FX } from "./ui-tr.ts"
import { ES_FX, ES_MX_FX } from "./ui-es.ts"
import { PT_FX } from "./ui-pt.ts"
import { FR_FX } from "./ui-fr.ts"
import { TR_TCMB_NOTE } from "./tr-official.ts"

const SRC = path.join(path.dirname(fileURLToPath(import.meta.url)), "..")
const read = (...p: string[]) => fs.readFileSync(path.join(SRC, ...p), "utf8")
// comments out, so a word in a comment never stands in for the code
const code = (...p: string[]) => read(...p).replace(/\{\/\*[\s\S]*?\*\/\}/g, "").replace(/^\s*\/\/.*$/gm, "")
const GRID = "lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]"

// each needle once, in this order (a closing tag: the next one after the previous needle)
function inOrder(src: string, needles: string[], where: string) {
  let at = -1
  for (const n of needles) {
    const closing = n.startsWith("</")
    const i = src.indexOf(n, closing ? at + 1 : 0)
    assert.ok(i >= 0, `${where}: no ${n}`)
    if (!closing) assert.equal(src.indexOf(n, i + 1), -1, `${where}: ${n} twice`)
    assert.ok(i > at, `${where}: ${n} out of order`)
    at = i
  }
}

test("five languages' pair page: H1, converter and result, source line, warning, folded details, compare link; chart in the second column", () => {
  const page = code("components", "pilot", "LocaleFxPage.tsx")
  inOrder(page, [
    `className="flex flex-col gap-8 ${GRID}`,
    `<h1 `, `{title}</h1>`,
    "<section aria-label={t.converter}",
    "{resultText}",
    "</section>",
    "<p data-source-line=\"\">{t.sourceLine(fxDate)}</p>",
    "<div data-warning=\"\"", "{warning}</div>",
    "<a href=\"#two-dates\"", "{t.compareLink}",
    "<details ", "<summary ", "{t.aboutHeading}", "</summary>", "{about}", "</details>",
    "<PairChart ",
    "<div id=\"two-dates\"", "<TwoDatesTool",
    "{after}",
    "<PilotHistoryTable",
  ], "LocaleFxPage")
  // the warning is rendered once, outside the details
  assert.equal(page.split("{warning}").length, 2, "{warning} rendered more than once")
  assert.doesNotMatch(page, /<details\b[^>]*\sopen\b/, "the details start closed")
  // the left column closes after the details, the chart sits alone in the right one
  assert.match(page, /<\/details>\s*<\/div>\s*<\/div>\s*<div className="min-w-0">\s*\{chart && <PairChart /)
  assert.match(page, /export interface LocaleFxPageProps \{[\s\S]*?\btitle: string\b[\s\S]*?\bwarning: React\.ReactNode\b/)
})

test("every pair page in the five languages: the shell has no H1 of its own, the page passes title, intro, warning", () => {
  const shell = code("components", "LocalePageShell.tsx")
  assert.match(shell, /\{title !== null && <h1 /)
  const pages = [
    ["(tr)", "tr", "dolar-tl"], ["(tr)", "tr", "euro-tl"],
    ["(es)", "es", "euro-dolar"], ["(es)", "es", "dolar-peso-mexicano"],
    ["(pt)", "pt", "dolar-real"], ["(pt)", "pt", "euro-real"],
    ["(fr)", "fr", "euro-dollar"], ["(fr)", "fr", "euro-franc-suisse"],
  ]
  for (const [group, lang, slug] of pages) {
    const src = code("app", group, lang, slug, "page.tsx")
    assert.match(src, /PageShell path=\{PATH\} title=\{null\} width="max-w-3xl lg:max-w-6xl">/, `${lang}/${slug}`)
    assert.match(src, /FxPage[\s\S]*?\btitle=(?:"[^"]+"|\{"[^"]+"\})[\s\S]*?\bintro=\{/, `${lang}/${slug}`)
    // a country note (FIX, PTAX, Switzerland): one bold sentence in view, its explanation folded
    const note = src.match(/\bnote=\{\s*<p>\s*([\s\S]*?)\s*<\/p>\s*\}/)
    if (note) {
      assert.match(note[1], /^<strong style=\{\{ color: PV\.text \}\}>[^<]+<\/strong>$/, `${lang}/${slug}: more than the core in view`)
      assert.match(src, /\bnoteMore=\{<p>[^<]+<\/p>\}/, `${lang}/${slug}: no folded explanation`)
    }
  }
  const notes = pages.filter(([g, l, s]) => /\bnote=\{/.test(code("app", g, l, s, "page.tsx"))).map(([, l, s]) => `${l}/${s}`)
  assert.deepEqual(notes, ["es/dolar-peso-mexicano", "pt/dolar-real", "pt/euro-real", "fr/euro-franc-suisse"])
  for (const [file, dir] of [["EsFxPage.tsx", "es"], ["PtFxPage.tsx", "pt"], ["FrFxPage.tsx", "fr"]]) {
    assert.match(code("components", dir, file), /about=\{\s*<>\s*\{noteMore\}/, `${file}: noteMore not folded`)
  }
  for (const [file, dir] of [["TrFxPage.tsx", "tr"], ["EsFxPage.tsx", "es"], ["PtFxPage.tsx", "pt"], ["FrFxPage.tsx", "fr"]]) {
    const src = code("components", dir, file)
    // the bold core sentence is the warning, the ECB description is folded
    const warning = src.match(/warning=\{([\s\S]*?)\n      \}/)?.[1] ?? ""
    const about = src.match(/about=\{([\s\S]*?)\n      \}/)?.[1] ?? ""
    assert.match(warning, /<strong /, `${file}: the core is not in the warning`)
    assert.doesNotMatch(about, /<strong /, `${file}: the core is folded`)
    assert.match(about, /(?:ECB|BCE)/, `${file}: the explanation is not folded`)
    assert.doesNotMatch(warning, /16:00/, `${file}: the long explanation is not folded`)
  }
})

test("source line and compare link texts: the date in the page's language, the same words on the two Spanish formats", () => {
  assert.equal(TR_FX.sourceLine("2026-12-18"), "ECB günlük referans kuru · 18 Aralık 2026")
  // short enough for one line at 390 px with the longest month (measured: task D2-4)
  assert.equal(ES_FX.sourceLine("2026-12-18"), "Referencia diaria del BCE · 18 de diciembre de 2026")
  assert.equal(ES_MX_FX.sourceLine("2026-12-18"), ES_FX.sourceLine("2026-12-18"))
  assert.equal(PT_FX.sourceLine("2026-12-18"), "Referência diária do BCE · 18 de dezembro de 2026")
  assert.equal(FR_FX.sourceLine("2026-12-18"), "Cours de référence de la BCE · 18 décembre 2026")
  for (const t of [TR_FX, ES_FX, PT_FX, FR_FX]) assert.match(t.sourceLine(null), / · —$/)
  assert.deepEqual([TR_FX, ES_FX, ES_MX_FX, PT_FX, FR_FX].map((t) => t.compareLink), [
    "İki tarihi karşılaştır", "Comparar dos fechas", "Comparar dos fechas", "Comparar duas datas", "Comparer deux dates",
  ])
})

test("English pair page: title, converter, source line and the mid-market warning on the left, the chart on the right", () => {
  const page = code("app", "(en)", "[pair]", "PilotPairPageClient.tsx")
  inOrder(page, [
    `<main className="flex-1 w-full max-w-3xl lg:max-w-6xl`,
    `className="flex flex-col gap-8 ${GRID}`,
    "<h1 ",
    "<PilotConverter",
    "<ProvenanceBadge",
    "<a href=\"#two-dates\"", "</ProvenanceBadge>",
    "<PairChart ",
    "<ShareImageLink image={shareImage} kind=\"chart\" />",
    "<div id=\"two-dates\"", "<TwoDatesTool",
    "{yearlyHref && (",
    "<PilotHistoryTable",
    "<RelatedLinks ",
    "id=\"about-heading\"",
  ], "PilotPairPageClient")
  assert.match(page, /<\/ProvenanceBadge>\s*<\/div>\s*<div className="flex flex-col gap-4 min-w-0">\s*\{chart && <PairChart /)
  const badge = code("components", "pilot", "ProvenanceBadge.tsx")
  inOrder(badge, [
    "<p data-source-line=\"\"", "ECB daily reference rate · {formatBadgeDate(fxDate)",
    "<p data-warning=\"\">", "The figures are mid-market values", "</p>",
    "{children}",
    "<details className", "<summary ", "Where this comes from", "</summary>",
    "Rates are the European Central Bank", "Rate date: {fxDate", "Check for updates", "</details>",
  ], "ProvenanceBadge")
  assert.doesNotMatch(badge, /<details\b[^>]*\sopen\b/, "the details start closed")
})

test("the built pages are checked after every build (scripts/verify-pair-layout.mjs)", () => {
  const scripts = JSON.parse(fs.readFileSync(path.join(SRC, "..", "package.json"), "utf8")).scripts
  assert.match(scripts.build, /&& npm run verify:pair-layout &&/)
  assert.equal(scripts["verify:pair-layout"], "node scripts/verify-pair-layout.mjs")
})

test("D2b-2: the Turkish pair pages say official transactions use TCMB's rate, in view with the warning, no TCMB figure", () => {
  const src = code("components", "tr", "TrFxPage.tsx")
  const warning = src.match(/warning=\{([\s\S]*?)\n      \}/)?.[1] ?? ""
  const flat = warning.replace(/\s+/g, " ")
  assert.ok(flat.includes("<strong style={{ color: PV.text }}>{TR_TCMB_NOTE}</strong>"), "no TCMB note in the warning")
  assert.doesNotMatch(src.match(/about=\{([\s\S]*?)\n      \}/)?.[1] ?? "", /TCMB/)
  assert.doesNotMatch(src, /TCMB[^<]{0,60}\d+[.,]\d/)
  // the by-year page says the same sentence (task D2b ek-1): one constant, hedged
  assert.match(read("lib", "by-year-text.ts"), /official: `\$\{TR_TCMB_NOTE\} Bu sayfa TCMB kurunu göstermez\.`/)
  assert.equal(TR_TCMB_NOTE, "Vergi, muhasebe ve resmî işlemlerde geçerli kur çoğunlukla TCMB'nin açıkladığı kurdur; buradaki ECB kuru ondan farklı olabilir.")
  assert.doesNotMatch(read("lib", "by-year-text.ts"), /"Resmi /)
})
