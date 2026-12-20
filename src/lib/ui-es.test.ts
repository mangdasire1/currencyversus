// Spanish formats and text (task C7-1): format-es.ts, amount-es.ts,
// pilot-format-es.ts, ui-es.ts, history-table-es.ts, es-pages.ts, the Spanish
// share cards and by-year words.
import { test } from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { esNumber, esMoney, esPercent, esDateLong, esDateShort, esUtcTime, esMonthYear } from "./format-es.ts"
import { esAmountErrorMessage } from "./amount-es.ts"
import { parseCommaAmount, commaAmountInput } from "./amount-comma.ts"
import { trParseAmount } from "./amount-tr.ts"
import { esRateLabel, esPairRateLabel, esUsedDayNote, esTwoDatesSentence, esChartAriaLabel, esObservationSentence, esSharedLinkNote, ES_PERIOD_SHORT } from "./pilot-format-es.ts"
import { ES_CHART, ES_TWO_DATES, ES_DIRECTION, ES_METAL_CONVERTER, ES_FX } from "./ui-es.ts"
import { esHistoryTableText } from "./history-table-es.ts"
import { ES_PAGES, ES_HOME, ES_NAV, ES_HEADER, ES_PAIRS, esCrumbs, esSection } from "./es-pages.ts"
import { esCurrencyCard, esGoldCard, esYearlyCard, esHomeCard, esMethodCard } from "./og-card.ts"
import { yearlyText, yearlyTitleEs, yearlyH1Es, yearLabelEs } from "./by-year-text.ts"
import { yearlyPair } from "./by-year.ts"
import { CHART_PERIODS } from "./history.ts"
import { routeCatalog } from "./routes.ts"

const SRC = path.join(path.dirname(fileURLToPath(import.meta.url)), "..")
const read = (...p: string[]) => fs.readFileSync(path.join(SRC, ...p), "utf8")

test("format: decimal comma, dot thousands, ISO code after the number, percent with a no-break space", () => {
  assert.equal(esNumber("4,962.80"), "4.962,80")
  assert.equal(esNumber("18.2345"), "18,2345")
  assert.equal(esNumber("<0.0001"), "<0,0001")
  assert.equal(esMoney("1,234.56", "MXN"), "1.234,56 MXN")
  assert.equal(esMoney("1.16", "USD"), "1,16 USD")
  assert.equal(esMoney("3.5", "EUR"), "3,5 EUR") // no "$" or "€": "$" means pesos in Mexico
  assert.equal(esPercent("+60.07%"), "+60,07\u00a0%")
  assert.equal(esPercent("-5.10%"), "-5,10\u00a0%")
  assert.equal(esPercent("~0%"), "~0\u00a0%")
  assert.equal(esPercent("+1403.57%"), "+1.403,57\u00a0%")
})

test("format: dates as written in Spanish", () => {
  assert.equal(esDateLong("2026-12-05"), "5 de diciembre de 2026")
  assert.equal(esDateLong("1999-01-04"), "4 de enero de 1999")
  assert.equal(esDateShort("2026-12-05"), "05/12/2026")
  assert.equal(esMonthYear("2016-11"), "noviembre de 2016")
  assert.equal(esUtcTime("2026-12-05T13:59:11Z"), "05/12/2026 13:59 UTC")
  assert.equal(esDateLong(null), null)
})

test("amount: the comma policy shared with Turkish, Spanish messages", () => {
  assert.equal(trParseAmount, parseCommaAmount) // one policy, every comma language
  assert.deepEqual(ES_TWO_DATES.parseAmount("1.000,5"), { ok: true, value: 1000.5, canonical: "1000.5", alternative: null })
  assert.deepEqual(ES_TWO_DATES.parseAmount("1,5"), { ok: true, value: 1.5, canonical: "1.5", alternative: null })
  assert.deepEqual(ES_TWO_DATES.parseAmount("1.5"), { ok: false, error: "Use la coma (,) para los decimales, p. ej. 1,5" })
  assert.deepEqual(ES_TWO_DATES.parseAmount(""), { ok: false, error: null })
  assert.deepEqual(ES_TWO_DATES.parseAmount("-3"), { ok: false, error: "Introduzca una cantidad positiva." })
  assert.equal(esAmountErrorMessage("invalid"), "Introduzca un número, p. ej. 100 o 1,5")
  assert.match(esAmountErrorMessage("too-large")!, /^La cantidad es demasiado grande \(máximo 1\.000\.000\.000\.000\.000\)\.$/)
  assert.equal(commaAmountInput("1000.5"), "1000,5")
  // a shared amount in the page's format, without trailing zeros (task D1-2): never "1,000" for one
  assert.equal(ES_FX.amountInput("1000.5"), commaAmountInput("1000.5"))
  assert.equal(ES_FX.amountInput("1.000"), "1")
})

test("rate line, sentences and chart text", () => {
  // the ECB's significant digits, as on /usd-vs-mxn/; the peso pair in Mexico's format (task D2-5)
  assert.equal(esPairRateLabel("USD", "MXN", 18.2345), "1 USD = 18.235 MXN")
  assert.equal(esPairRateLabel("MXN", "USD", 0.05484), "1 MXN = 0.05484 USD")
  assert.equal(esPairRateLabel("EUR", "USD", 1.1642), "1 EUR = 1,1642 USD")
  assert.equal(esRateLabel("EUR", "USD", 1.1642), "1 EUR = 1,1642 USD")
  assert.equal(esUsedDayNote("2026-11-21", "2026-11-20"), "El 21 de noviembre de 2026 fue sábado; por eso se usa la última publicación anterior, del 20 de noviembre de 2026.")
  assert.equal(esUsedDayNote("2026-12-25", "2026-12-24"), "El 25 de diciembre de 2026 fue un día sin publicación del BCE (festivo); por eso se usa la última publicación anterior, del 24 de diciembre de 2026.")
  assert.equal(esUsedDayNote("2026-11-20", "2026-11-20"), null)
  assert.equal(
    esTwoDatesSentence(100, "USD", "MXN", { date: "1999-01-04", value: 9.3570 * 100 }, { date: "2026-12-05", value: 1823.45 }),
    "100 USD equivalían a 935,70 MXN el 4 de enero de 1999 y a 1.823,45 MXN el 5 de diciembre de 2026 (tipos de referencia del BCE).",
  )
  const p = { points: [{ date: "2016-12-01", rate: 20.5 }, { date: "2026-12-04", rate: 18.25 }], changePct: -10.97, start: null, end: null }
  assert.equal(esChartAriaLabel("USD", "MXN", p), "USD/MXN bajó de 20,500 a 18,250 entre diciembre de 2016 y diciembre de 2026; variación -10,97\u00a0%")
  assert.equal(esObservationSentence({ sampling: "weekly", observations: 1234 }), "La línea usa 1.234 observaciones semanales. El mínimo y el máximo son los valores extremos de los tipos de referencia diarios del periodo, no niveles intradía.")
  assert.deepEqual(CHART_PERIODS.map((x) => ES_CHART.period(x.key)), ["1 mes", "3 meses", "6 meses", "1 año", "3 años", "5 años", "10 años"])
  assert.equal(Object.keys(ES_PERIOD_SHORT).length, CHART_PERIODS.length)
  assert.equal(ES_CHART.heading("USD", "MXN"), "Evolución del tipo USD/MXN")
  assert.equal(ES_CHART.direction, ES_DIRECTION)
  assert.deepEqual(ES_DIRECTION.kind, { up: "subida", down: "bajada", unchanged: "sin cambios" })
  assert.match(esSharedLinkNote({ from: true, to: false }, ["period"], 3), /^Abierto desde un enlace compartido\. .* Se ignoraron las partes no válidas del enlace \(periodo\)\.$/)
})

test("two dates, metal converter, history table: Spanish words, singular and plural units", () => {
  assert.equal(ES_TWO_DATES.range("1999-01-04", "2026-12-05"), "Elija una fecha entre el 4 de enero de 1999 y el 5 de diciembre de 2026.")
  assert.equal(ES_TWO_DATES.today("04/12/2026"), "Hoy (BCE 04/12/2026)")
  assert.match(ES_TWO_DATES.notAReturn, /No es una rentabilidad de inversión/)
  assert.equal(ES_METAL_CONVERTER.sentence("1", 1, "ozt", "Oro", "4.215,3", "USD"), "1 onza troy de oro = 4.215,3 USD")
  assert.equal(ES_METAL_CONVERTER.sentence("2,5", 2.5, "g", "Oro", "338,9", "USD"), "2,5 gramos de oro = 338,9 USD")
  assert.equal(ES_METAL_CONVERTER.sentence("1", 1, "kg", "Oro", "135.520", "USD"), "1 kilogramo de oro = 135.520 USD")
  assert.equal(ES_METAL_CONVERTER.unitLabel("oz"), "onza (28,35 g)")
  assert.equal(ES_METAL_CONVERTER.heading("Oro", "USD"), "Valor del oro según el peso (USD)")
  assert.match(ES_METAL_CONVERTER.troyNote, /^La onza troy \(31,1035 g\)/)
  assert.equal(ES_METAL_CONVERTER.spotNote, null)
  const h = esHistoryTableText("USD", "MXN")
  assert.deepEqual(h.columns, ["Periodo", "Entonces", "Día usado", "Variación"])
  assert.equal(h.now("1 USD = 18,2345 MXN", "2026-12-04"), "Ahora: 1 USD = 18,2345 MXN (tipo de referencia del BCE, 04/12/2026)")
  assert.equal(h.change, ES_DIRECTION)
  assert.equal(ES_FX.history("EUR", "USD").heading, "EUR/USD: comparación con fechas anteriores")
})

test("pages: six Spanish pages paired with exact English equivalents, ASCII addresses, menu and trail", () => {
  const catalog = new Set(routeCatalog())
  for (const p of ES_PAGES) {
    assert.match(p.es, /^\/es\/[a-z-]+\/$/, p.es)
    assert.ok(p.en === "/method/" || catalog.has(p.en.slice(1, -1)), p.en)
    assert.ok(fs.existsSync(path.join(SRC, "app", "(es)", ...p.es.split("/").filter(Boolean), "page.tsx")), p.es)
  }
  assert.equal(ES_PAIRS.length, 6)
  assert.deepEqual(ES_HOME, { es: "/es/", en: "/" })
  assert.deepEqual(ES_NAV.map((n) => [n.label, n.href]), [["Divisas", "/es/#divisas"], ["Oro", "/es/#oro"], ["Método", "/es/metodo/"]])
  assert.deepEqual(ES_HEADER, { nav: ES_NAV, home: "/es/", navLabel: "Menú principal", lang: "es", languageLabel: "Idioma", logoLabel: "CurrencyVersus, página de inicio", menuLabel: "Menú" })
  assert.deepEqual(esCrumbs("/es/precio-del-oro/"), [{ name: "Inicio", path: "/es/" }, { name: "Precio del oro", path: "/es/precio-del-oro/" }])
  assert.deepEqual(esCrumbs("/es/euro-dolar/por-ano/"), [{ name: "Inicio", path: "/es/" }, { name: "Euro/dólar", path: "/es/euro-dolar/" }, { name: "Por año", path: "/es/euro-dolar/por-ano/" }])
  assert.equal(esSection("/es/euro-dolar/por-ano/"), "currencies")
  assert.equal(esSection("/es/metodo/"), "method")
  assert.throws(() => esCrumbs("/es/"))
})

test("share cards: Spanish formats, the FIX line on the peso card only, no karat, every card names its source", () => {
  const tenYear = { key: "10y", points: [{ date: "2016-12-01", rate: 20.5 }, { date: "2026-12-04", rate: 18.25 }], changePct: -10.97 } as unknown as Parameters<typeof esCurrencyCard>[4]
  const mxn = esCurrencyCard("USD", "MXN", 18.2345, "2026-12-04", tenYear)
  assert.equal(mxn.title, "Dólar / peso mexicano")
  assert.equal(mxn.figure, "1 USD = 18,235 MXN")
  assert.equal(mxn.change?.text, "-10,97\u00a0%")
  assert.equal(mxn.range, "diciembre de 2016 – diciembre de 2026")
  assert.deepEqual(mxn.dataLines, ["Tipo de referencia del BCE, 04/12/2026", "No es el tipo FIX del Banco de México"])
  assert.match(mxn.alt, /No es el tipo FIX del Banco de México\. CurrencyVersus$/)
  const eur = esCurrencyCard("EUR", "USD", 1.1642, "2026-12-04", null)
  assert.equal(eur.title, "Euro / dólar")
  assert.deepEqual(eur.dataLines, ["Tipo de referencia del BCE, 04/12/2026"])
  const gold = esGoldCard("1 onza troy de oro = 4.215,3 USD", "2026-12-05T13:59:11Z")
  assert.deepEqual(gold.dataLines, ["Hora del precio 05/12/2026 13:59 UTC (proveedor)", "Valor teórico; no es precio de joyería ni de banco"])
  for (const c of [mxn, eur, gold, esHomeCard(), esMethodCard()]) {
    assert.match(c.source, /Banco Central Europeo|gold-api\.com|\?$/)
    assert.doesNotMatch(JSON.stringify(c), /quilate/)
  }
  const y = esYearlyCard("EUR", "USD", "euro/dólar", { points: [{ date: "1999-12-30", rate: 1.0046 }, { date: "2026-12-04", rate: 1.1642 }], firstYear: 1999, lastYear: 2026, latestDate: "2026-12-04" })
  assert.equal(y.title, "Euro/dólar por año")
  assert.equal(y.range, "1999 – 2026")
})

test("by-year words in Spanish; the page wiring", () => {
  const p = yearlyPair("EUR", "USD")!
  assert.deepEqual(p.es, { path: "/es/euro-dolar/por-ano/", pairPath: "/es/euro-dolar/", name: "euro/dólar" })
  const rows = [{ year: 1999 }, { year: 2026 }] as unknown as Parameters<typeof yearlyTitleEs>[1]
  assert.equal(yearlyTitleEs(p, rows), "Euro/dólar por año (1999–2026): cierre, media, mínimo y máximo")
  assert.equal(yearlyH1Es(p), "Euro/dólar por año")
  const t = yearlyText(p, "es", 1999)
  assert.deepEqual(t.columns, ["Año", "Cierre", "Media", "Mínimo", "Máximo", "Variación"])
  assert.equal(t.official, null)
  assert.match(t.warning, /no es una rentabilidad de inversión/)
  assert.equal(yearLabelEs({ year: 2026, first: "2026-01-02", end: { date: "2026-12-04" }, current: true, partialStart: false } as Parameters<typeof yearLabelEs>[0]), "2026 (hasta el 04/12/2026)")
  assert.equal(yearLabelEs({ year: 1999, first: "1999-01-04", end: { date: "1999-12-30" }, current: false, partialStart: true } as Parameters<typeof yearLabelEs>[0]), "1999 (desde el 04/01/1999)")
  const page = read("app", "(es)", "es", "euro-dolar", "por-ano", "page.tsx")
  assert.match(page, /<YearlyView pair=\{pair\} rows=\{rows\} lang="es" \/>/)
  assert.match(page, /esPageMetadata\(PATH, yearlyTitleEs\(pair, rows\), yearlyDescriptionEs\(pair, rows\)\)/)
})

test("wiring: lang=\"es\" root layout; every Spanish page uses its metadata, shell and share image; FIX note on the peso page only", () => {
  assert.match(read("app", "(es)", "layout.tsx"), /<SiteDocument lang="es" webAppSchema=\{false\}>/)
  for (const p of [ES_HOME, ...ES_PAGES]) {
    const dir = ["app", "(es)", ...p.es.split("/").filter(Boolean)]
    const page = read(...dir, "page.tsx")
    assert.ok(page.includes(`const PATH = "${p.es}"`), p.es)
    assert.match(page, /return esPageMetadata\(PATH, TITLE, DESCRIPTION\)/)
    assert.match(page, /<EsPageShell path=\{PATH\}/)
    assert.ok(read(...dir, "share.png", "route.tsx").includes(`esShareImage("${p.es}")`), p.es)
  }
  assert.match(read("components", "es", "EsPageShell.tsx"), /return <LocalePageShell lang="es" \{\.\.\.props\} \/>/)
  // the page's number format, not the language's (task D1-2): Mexico's on the peso page only
  // the pair's format, not the page's (task D2-5): no page chooses it
  assert.match(read("components", "es", "EsFxPage.tsx"), /text=\{esFxTextFor\(props\.base, props\.target\)\}/)
  for (const page of ["dolar-peso-mexicano", "euro-dolar"]) assert.doesNotMatch(read("app", "(es)", "es", page, "page.tsx"), /numberLocale|ES_MX/)
  const peso = read("app", "(es)", "es", "dolar-peso-mexicano", "page.tsx").replace(/\s+/g, " ")
  // the core always shown, its explanation folded with the rest (task D2-4)
  assert.ok(peso.includes("<strong style={{ color: PV.text }}>No es el tipo de cambio FIX del Banco de México.</strong> </p> } noteMore={<p>Este tipo se calcula a partir de los tipos de referencia del BCE"))
  assert.ok(peso.includes("puede diferir del FIX"))
  assert.doesNotMatch(read("app", "(es)", "es", "euro-dolar", "page.tsx"), /FIX/)
  const gold = read("app", "(es)", "es", "precio-del-oro", "page.tsx").replace(/\s+/g, " ")
  assert.ok(gold.includes("<strong>valor teórico</strong> del oro puro a partir del precio al contado"))
  assert.doesNotMatch(gold, /quilates[^.<]{0,60}\d+[.,]\d/)
  assert.match(read("components", "es", "EsGoldPage.tsx"), /initialUnit="ozt"/)
  assert.match(read("components", "es", "EsGoldPage.tsx"), /<li>1 gramo de oro = \{per\("g"\)\}<\/li>/)
})

test("D2-5 USD/MXN in Mexico's format wherever it appears in Spanish: the pair decides, not the page", async () => {
  const { esPairFormat, ES_FORMAT, ES_MX_FORMAT } = await import("./format-es.ts")
  const { esFxTextFor, ES_MX_FX } = await import("./ui-es.ts")
  // the rule: a pair with the peso, either way round, in Mexico's 1,234.56
  assert.equal(esPairFormat("USD", "MXN"), ES_MX_FORMAT)
  assert.equal(esPairFormat("MXN", "USD"), ES_MX_FORMAT)
  assert.equal(esPairFormat("EUR", "MXN"), ES_MX_FORMAT)
  assert.equal(esPairFormat("EUR", "USD"), ES_FORMAT)
  assert.equal(esFxTextFor("USD", "MXN"), ES_MX_FX)
  assert.equal(esFxTextFor("EUR", "USD"), ES_FX)
  // the home card (/es/): each card its pair's format, from the one rule
  const home = read("components", "es", "EsHomeList.tsx")
  assert.match(home, /value=\{eur\.rate !== null \? esPairRateLabel\("EUR", "USD", eur\.rate\) : "—"\}/)
  assert.match(home, /value=\{mxn\.rate !== null \? esPairRateLabel\("USD", "MXN", mxn\.rate\) : "—"\}/)
  assert.doesNotMatch(home, /\besRateLabel\b/)
  // the share image: the pair's format, not a page path
  const share = read("lib", "share-image.tsx")
  assert.match(share, /return esCurrencyCard\(base, target, [^\n]*, esPairFormat\(base, target\)\)\n/)
  assert.doesNotMatch(share, /ES_MX_FORMAT|=== "\/es\/dolar-peso-mexicano\/"/)
  // what the image says: "1 USD = 18.235 MXN", "+14.67 %"
  const ten = { key: "10y", changePct: 14.67, points: [], start: null, end: null, requestedStart: "2016-12-04" } as never
  const card = esCurrencyCard("USD", "MXN", 18.2345, "2026-12-04", ten, esPairFormat("USD", "MXN"))
  assert.match(card.alt, /1 USD = 18\.235 MXN, \+14\.67\u00a0% en 10 años/)
  assert.doesNotMatch(JSON.stringify(card), /18,235|14,67/)
})
