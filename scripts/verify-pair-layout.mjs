// The currency pair pages' first screen, in out/ (task D2-4). Fails the build
// on any problem. On every English fiat pair page (210) and the eight pair
// pages in the other languages, in the static HTML, in this order:
//   H1 → the result (the converter's aria-live block) → one source line
//   ("ECB günlük referans kuru · 18 Aralık 2026") → the warning's core
//   ("… değildir"; the country note: TCMB, FIX, PTAX, Switzerland) outside any
//   <details> → the link down to the two-dates tool → the folded explanation
//   (a closed <details>) → the chart's tabs → the two-dates tool (#two-dates) →
//   the history table.
// The words are written out here, not imported, so a wrong text fails too.
// Where things sit on screen at 390 and 1366 px is measured in a browser (the
// report of task D2-4), not here.
import fs from "node:fs"
import path from "node:path"

const outDir = path.resolve(process.cwd(), process.argv[2] ?? "out")
const problems = []
let checks = 0
const ok = (cond, page, what) => { checks++; if (!cond) problems.push(`${page}: ${what}`) }
const decode = (s) => s.replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&")
const text = (h) => decode(h.replace(/<!-- -->/g, "").replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim()

const DATE = / · \d{1,2} (?:de )?\p{L}+ (?:de )?\d{4}$/u
const LANG = {
  en: { source: "ECB daily reference rate · ", core: "The figures are mid-market values: bank margins, transfer fees and card fees are not included, so the rate you are offered will differ." },
  tr: { source: "ECB günlük referans kuru · ", core: "Canlı piyasa kuru değildir; bir bankanın ya da döviz bürosunun alış/satış kuru da değildir." },
  es: { source: "Referencia diaria del BCE · ", core: "No es un tipo de mercado en tiempo real ni el tipo de compra o venta de un banco o una casa de cambio." },
  pt: { source: "Referência diária do BCE · ", core: "Não é uma cotação de mercado em tempo real nem a taxa de compra ou venda de um banco ou de uma casa de câmbio." },
  fr: { source: "Cours de référence de la BCE · ", core: "Ce n’est ni un cours de marché en temps réel ni le cours d’achat ou de vente d’une banque ou d’un bureau de change." },
}
// the country notes stay in view with the core (task D2-4)
const NOTE = {
  "tr/dolar-tl": "Vergi, muhasebe ve resmî işlemlerde geçerli kur çoğunlukla TCMB'nin açıkladığı kurdur; buradaki ECB kuru ondan farklı olabilir.",
  "tr/euro-tl": "Vergi, muhasebe ve resmî işlemlerde geçerli kur çoğunlukla TCMB'nin açıkladığı kurdur; buradaki ECB kuru ondan farklı olabilir.",
  "es/dolar-peso-mexicano": "No es el tipo de cambio FIX del Banco de México.",
  "pt/dolar-real": "Não é a PTAX do Banco Central do Brasil.",
  "pt/euro-real": "Não é a PTAX do Banco Central do Brasil.",
  "fr/euro-franc-suisse": "En Suisse, un autre cours peut s’appliquer aux opérations officielles",
}
// and their explanation is folded (only the core in view)
const FOLDED = {
  "es/dolar-peso-mexicano": "Este tipo se calcula a partir de los tipos de referencia del BCE",
  "pt/dolar-real": "Esta taxa é calculada a partir das taxas de referência do BCE",
  "pt/euro-real": "Esta é a taxa de referência que o BCE publica para o real",
  "fr/euro-franc-suisse": "C’est le cours de référence de la BCE.",
}
const LOCALE_PAIRS = ["tr/dolar-tl", "tr/euro-tl", "es/euro-dolar", "es/dolar-peso-mexicano", "pt/dolar-real", "pt/euro-real", "fr/euro-dollar", "fr/euro-franc-suisse"]
const EN_PAIRS = fs.readdirSync(outDir).filter((d) => /^[a-z]{3}-vs-[a-z]{3}$/.test(d) && fs.existsSync(path.join(outDir, d, "index.html")))
if (EN_PAIRS.length !== 210) problems.push(`English fiat pair pages: ${EN_PAIRS.length}, expected 210`)

const count = (s, n) => s.split(n).length - 1
for (const page of [...EN_PAIRS, ...LOCALE_PAIRS]) {
  const lang = page.includes("/") ? page.split("/")[0] : "en"
  const html = fs.readFileSync(path.join(outDir, page, "index.html"), "utf8")
  const body = html.slice(html.indexOf("<body"))
  // after the header (its language button is a <details> too)
  const main = body.slice(body.indexOf("<main"))
  const at = (needle, from = 0) => main.indexOf(needle, from)
  for (const n of ["<h1", "data-source-line=", "data-warning=", '<a href="#two-dates"', 'id="two-dates"']) ok(count(main, n) === 1, page, `${n} ${count(main, n)} times`)
  const h1 = at("<h1")
  const result = at('aria-live="polite"')
  const source = at("data-source-line=")
  const warning = at("data-warning=")
  const link = at('<a href="#two-dates"')
  const details = at("<details", warning)
  const tabs = at('role="tablist"')
  const tool = at('id="two-dates"')
  const table = at("<table")
  const order = [["H1", h1], ["result", result], ["source line", source], ["warning", warning], ["compare link", link], ["details", details], ["chart tabs", tabs], ["two-dates tool", tool], ["history table", table]]
  for (let i = 0; i < order.length; i++) {
    ok(order[i][1] >= 0, page, `no ${order[i][0]}`)
    if (i > 0) ok(order[i][1] > order[i - 1][1], page, `${order[i][0]} before ${order[i - 1][0]}`)
  }
  // nothing in the first screen's warning is folded: no <details> open around it
  const before = main.slice(0, warning)
  ok(count(before, "<details") === count(before, "</details>"), page, "the warning is inside a <details>")
  ok(!/^<details\b[^>]*\sopen[\s=>]/.test(main.slice(details, at(">", details) + 1)), page, "the explanation starts open")
  // the source line: words and a date in the page's language
  const sourceText = text(main.slice(source, at("</p>", source)).replace(/^[^>]*>/, ""))
  ok(sourceText.startsWith(LANG[lang].source), page, `source line "${sourceText}"`)
  ok(DATE.test(sourceText), page, `source line without a date: "${sourceText}"`)
  // the core (and the country note) between the warning's start and the link
  const shown = text(main.slice(warning, link).replace(/^[^>]*>/, ""))
  ok(shown.includes(LANG[lang].core), page, `the core is not in view: "${shown.slice(0, 120)}"`)
  if (NOTE[page]) ok(shown.includes(NOTE[page]), page, `the country note is not in view: "${shown.slice(0, 200)}"`)
  if (FOLDED[page]) {
    ok(!shown.includes(FOLDED[page]), page, "the country note's explanation is not folded")
    ok(text(main.slice(details, at("</details>", details))).includes(FOLDED[page]), page, "the country note's explanation is not in the details")
  }
  ok(text(main.slice(h1, at("</h1>", h1))).length > 0, page, "empty H1")
}

if (problems.length) {
  console.error(`verify-pair-layout: ${problems.length} problem(s)`)
  for (const p of problems.slice(0, 40)) console.error(`  ${p}`)
  process.exit(1)
}
console.log(`verify-pair-layout: ${EN_PAIRS.length} English and ${LOCALE_PAIRS.length} other-language pair pages, ${checks} checks — H1, result, source line, warning (not folded), compare link, closed details, chart, two-dates tool, history table, in that order`)
