// Number and date formats by page language (tasks C3-2, C7-0): one
// language's formatting (src/lib/locale-format.ts and its language specs)
// must not leak into another language's page. Reads the visible text of every
// built page and sorts it by <html lang>. Fails the build on any hit, and on a
// page whose language has no rules here.
//
// Every page — no month name of another language (written out here, not
// imported: a wrong spec must not agree with itself). Then, by language:
// English page (lang="en") — none of:
//   a comma-decimal number with both separators  4.962,80 (tr)
//   a comma-decimal figure with a currency        49,62 TL
//   a Turkish percentage                          %60,07
//   "TL" as a currency label                      4.962,80 TL
// Turkish page (lang="tr") — none of:
//   an English number with both separators        4,962.80
//   an ISO date in the text                       2026-11-21 (Turkish pages write 21.11.2026)
//   an English month abbreviation + year          Nov 2026
//   an English percentage                         60.07%
//   a percentage without grouping                 %1403,57 (Turkish writes %1.403,57)
//   a Spanish percentage or date                  60,07 %   05/12/2026
// Spanish page (lang="es", task C7-1) — none of:
//   an English number with both separators        4,962.80
//   an ISO date in the text                       2026-12-05 (Spanish pages write 05/12/2026)
//   an English month abbreviation + year          Dec 2026
//   a percentage without the space                60,07% / 60.07% (Spanish writes 60,07 %)
//   a Turkish percentage or date                  %60,07   05.12.2026
//   "TL" as a currency label
// Portuguese page (lang="pt", task C7-2) — none of:
//   an English number with both separators        4,962.80
//   an ISO date in the text                       2026-12-05 (Portuguese pages write 05/12/2026)
//   an English month abbreviation + year          Dec 2026
//   an English percentage                         60.07%
//   a percentage with a space                     60,07 % (Portuguese writes 60,07%)
//   a Turkish percentage or date                  %60,07   05.12.2026
//   "TL" as a currency label; a figure before R$   5,43 R$ (Portuguese writes R$ 5,43)
// French page (lang="fr", task C7-3) — none of:
//   an English number with both separators        4,962.80
//   a dot-grouped number                          1.234,56 (French groups with a space: 1 234,56)
//   an ISO date in the text                       2026-12-05 (French pages write 05/12/2026)
//   an English month abbreviation + year          Dec 2026
//   a percentage without the space                60,07% (French writes 60,07 %)
//   a Turkish percentage or date                  %60,07   05.12.2026
//   "TL" as a currency label; € or $ before the figure   €1,5 (French writes 1,5 €)
// and English pages get none of the Spanish, Portuguese or French percentages either.
//
// The number format belongs to the page, not to its language (task D1-2):
// /es/dolar-peso-mexicano/ writes Mexico's 1,234.56. It gets the Spanish
// rules with the number turned round — none of:
//   a Spain number with both separators           4.962,80
//   a percentage without grouping                 1403.57 % (it writes 1,403.57 %)
import fs from "node:fs"
import path from "node:path"

const outDir = path.resolve(process.cwd(), process.argv[2] ?? "out")

// Month names of each page language other than English (English pages print
// abbreviations, caught below by "English month").
// (named in the problem: "Turkish month")
const LANGUAGE = { tr: "Turkish", es: "Spanish", pt: "Portuguese", fr: "French" }
const MONTHS = {
  tr: ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"],
  es: ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"],
  pt: ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"],
  fr: ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"],
}
// letter boundaries by Unicode: \b would not see the edge of "Şubat" or "Kasım"
const word = (list) => new RegExp(`(?<!\\p{L})(?:${list.join("|")})(?!\\p{L})`, "u")

const EN_NUMBER = ["English number", /\d{1,3}(?:,\d{3})+\.\d+/]
const ISO_DATE = ["ISO date", /\b\d{4}-\d{2}-\d{2}\b/]
const EN_MONTH = ["English month", /\b(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s\d{4}\b/]
const EN_PERCENT = ["English percentage", /\d(?:\.\d+)?%/]
const TR_PERCENT = ["Turkish percentage", /[+\-−~]?%\d/]
const ES_PERCENT = ["Spanish percentage", /\d\s%/]
const TL_LABEL = ["TL label", /\d\sTL\b/]
const PT_PERCENT = ["Portuguese percentage", /\d,\d+%/]

const RULES = {
  en: [
    ["Turkish number", /\d{1,3}(?:\.\d{3})+,\d+|\b\d+,\d+\s?(?:TL|\$|€)/],
    TR_PERCENT,
    TL_LABEL,
    ES_PERCENT,
    PT_PERCENT,
  ],
  tr: [EN_NUMBER, ISO_DATE, EN_MONTH, EN_PERCENT, ["ungrouped percentage", /%\d{4,}/], ES_PERCENT, ["Spanish date", /\b\d{2}\/\d{2}\/\d{4}\b/]],
  es: [EN_NUMBER, ISO_DATE, EN_MONTH, ["percentage without the space", /\d%/], TR_PERCENT, TL_LABEL, ["Turkish date", /\b\d{2}\.\d{2}\.\d{4}\b/], ["ungrouped percentage", /\d{4,}(?:,\d+)?\s%/]],
  pt: [EN_NUMBER, ISO_DATE, EN_MONTH, ["English percentage", /\d\.\d{1,2}%/], ["percentage with a space", /\d\s%/], TR_PERCENT, TL_LABEL, ["Turkish date", /\b\d{2}\.\d{2}\.\d{4}\b/], ["ungrouped percentage", /\d{4,}(?:,\d+)?%/], ["figure before R$", /(?<![\d/.,])\d[\d.,]*\sR\$/]],
  fr: [EN_NUMBER, ["dot-grouped number", /\d{1,3}(?:\.\d{3})+,\d/], ISO_DATE, EN_MONTH, ["percentage without the space", /\d%/], TR_PERCENT, TL_LABEL, ["Turkish date", /\b\d{2}\.\d{2}\.\d{4}\b/], ["ungrouped percentage", /(?<!\d)\d{4,}(?:,\d+)?\s%/], ["symbol before the figure", /(?<!\d\s?)[€$]\s?\d/]],
}
// Pages whose number format is not their language's (task D1-2), by file;
// elsewhere in Spanish, a figure next to MXN is checked by Mexico's rules
// (task D2-5: the format belongs to the pair).
const NUMBER_FORMAT = { [path.join("es", "dolar-peso-mexicano", "index.html")]: "es-MX" }
const MX_RULES = () => [
  ...RULES.es.filter(([what]) => what !== EN_NUMBER[0] && what !== "ungrouped percentage"),
  ["Spain number", /\d{1,3}(?:\.\d{3})+,\d+/],
  ["ungrouped percentage", /\d{4,}(?:\.\d+)?\s%/],
]

// A month name the page's own language writes the same way is not foreign
// there (Spanish and Portuguese share "abril", "agosto").
for (const lang of Object.keys(RULES)) {
  for (const [other, names] of Object.entries(MONTHS)) {
    if (other === lang) continue
    const foreign = names.filter((n) => !(MONTHS[lang] ?? []).includes(n))
    if (foreign.length) RULES[lang].push([`${LANGUAGE[other]} month`, word(foreign)])
  }
}

const files = []
const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else if (e.name.endsWith(".html")) files.push(p) } }
walk(outDir)

const count = Object.fromEntries(Object.keys(RULES).map((l) => [l, 0]))
const problems = []
for (const f of files) {
  const html = fs.readFileSync(f, "utf8")
  const lang = html.match(/^<!DOCTYPE html><html lang="([a-z]+)"/)?.[1]
  if (!lang) continue // Next's internal _not-found shell
  if (!RULES[lang]) { problems.push(`${path.relative(outDir, f)}: lang="${lang}" has no format rules in verify-locale`); continue }
  count[lang]++
  const text = html.replace(/<script\b[\s\S]*?<\/script>/g, " ").replace(/<style\b[\s\S]*?<\/style>/g, " ").replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ").replace(/&#x27;/g, "'").replace(/&amp;/g, "&").replace(/\s+/g, " ")
  const mx = NUMBER_FORMAT[path.relative(outDir, f)] === "es-MX"
  const rules = mx ? MX_RULES() : RULES[lang]
  // a figure of the peso pair on another Spanish page (the /es/ card, task D2-5)
  // is in Mexico's format: checked by Mexico's rule, then out of Spain's
  let checked = text
  if (lang === "es" && !mx) {
    for (const m of text.matchAll(/(?:1 USD = )?\d[\d.,]*\s?MXN/g)) {
      const hit = MX_RULES().find(([, re]) => re.test(m[0]))
      if (hit) problems.push(`${path.relative(outDir, f)} (lang es, peso pair): ${hit[0]} "${m[0]}"`)
    }
    checked = text.replace(/\d[\d.,]*\s?MXN/g, "MXN")
  }
  for (const [what, re] of rules) {
    const m = checked.match(re)
    if (m) problems.push(`${path.relative(outDir, f)} (lang ${lang}): ${what} "${checked.slice(Math.max(0, m.index - 30), m.index + m[0].length + 30).trim()}"`)
  }
}

console.log(`verify-locale: ${Object.entries(count).map(([l, n]) => `${n} ${l}`).join(", ")} pages, ${problems.length} problem(s)`)
if (problems.length) {
  console.log("  " + problems.slice(0, 15).join("\n  "))
  process.exit(1)
}
