// Portuguese formats and text (task C7-2): format-pt.ts, amount-pt.ts,
// pilot-format-pt.ts, ui-pt.ts, history-table-pt.ts, pt-pages.ts, the
// Portuguese share cards and by-year words.
import { test } from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { ptNumber, ptMoney, ptPercent, ptDateLong, ptDateShort, ptUtcTime, ptMonthYear, ptCurrency } from "./format-pt.ts"
import { ptAmountErrorMessage } from "./amount-pt.ts"
import { commaAmountInput } from "./amount-comma.ts"
import { ptRateLabel, ptUsedDayNote, ptTwoDatesSentence, ptChartAriaLabel, ptObservationSentence, ptSharedLinkNote, PT_PERIOD_SHORT } from "./pilot-format-pt.ts"
import { PT_CHART, PT_TWO_DATES, PT_DIRECTION, PT_METAL_CONVERTER, PT_FX } from "./ui-pt.ts"
import { ptHistoryTableText } from "./history-table-pt.ts"
import { PT_PAGES, PT_HOME, PT_NAV, PT_HEADER, PT_PAIRS, ptCrumbs, ptSection } from "./pt-pages.ts"
import { ptCurrencyCard, ptGoldCard, ptYearlyCard, ptHomeCard, ptMethodCard } from "./og-card.ts"
import { yearlyText, yearlyTitlePt, yearlyH1Pt, yearlyDescriptionPt, yearLabelPt } from "./by-year-text.ts"
import { yearlyPair } from "./by-year.ts"
import { CHART_PERIODS } from "./history.ts"
import { routeCatalog } from "./routes.ts"

const SRC = path.join(path.dirname(fileURLToPath(import.meta.url)), "..")
const read = (...p: string[]) => fs.readFileSync(path.join(SRC, ...p), "utf8")
const NB = " " // no-break space between a currency symbol and its figure

test("format: decimal comma, dot thousands, symbol in front with a no-break space, percent without a space", () => {
  assert.equal(ptNumber("4,962.80"), "4.962,80")
  assert.equal(ptNumber("5.7035"), "5,7035")
  assert.equal(ptNumber("<0.0001"), "<0,0001")
  assert.equal(ptMoney("5.43", "BRL"), `R$${NB}5,43`)
  assert.equal(ptMoney("1,234.56", "USD"), `US$${NB}1.234,56`)
  assert.equal(ptMoney("3.5", "EUR"), `€${NB}3,5`)
  assert.equal(ptMoney("12.34", "GBP"), `12,34${NB}GBP`) // other currencies by ISO code, after the figure
  assert.equal(ptCurrency("BRL"), "R$")
  assert.equal(ptPercent("+60.07%"), "+60,07%")
  assert.equal(ptPercent("-5.10%"), "-5,10%")
  assert.equal(ptPercent("~0%"), "~0%")
  assert.equal(ptPercent("+1403.57%"), "+1.403,57%")
})

test("format: dates as written in Brazil", () => {
  assert.equal(ptDateLong("2026-12-05"), "5 de dezembro de 2026")
  assert.equal(ptDateLong("2000-01-13"), "13 de janeiro de 2000")
  assert.equal(ptDateLong("2026-03-02"), "2 de março de 2026")
  assert.equal(ptDateShort("2026-12-05"), "05/12/2026")
  assert.equal(ptMonthYear("2016-11"), "novembro de 2016")
  assert.equal(ptUtcTime("2026-12-05T13:59:11Z"), "05/12/2026 13:59 UTC")
  assert.equal(ptDateLong(null), null)
})

test("amount: the comma policy of every comma language, Portuguese messages", () => {
  assert.deepEqual(PT_TWO_DATES.parseAmount("1.000,5"), { ok: true, value: 1000.5, canonical: "1000.5", alternative: null })
  assert.deepEqual(PT_TWO_DATES.parseAmount("1,5"), { ok: true, value: 1.5, canonical: "1.5", alternative: null })
  assert.deepEqual(PT_TWO_DATES.parseAmount("1.5"), { ok: false, error: "Use a vírgula (,) para os decimais, por exemplo 1,5" })
  assert.deepEqual(PT_TWO_DATES.parseAmount(""), { ok: false, error: null })
  assert.deepEqual(PT_TWO_DATES.parseAmount("-3"), { ok: false, error: "Digite um valor positivo." })
  assert.equal(ptAmountErrorMessage("invalid"), "Digite um número, por exemplo 100 ou 1,5")
  assert.match(ptAmountErrorMessage("too-large")!, /^O valor é grande demais \(máximo 1\.000\.000\.000\.000\.000\)\.$/)
  // a shared amount in the page's format, without trailing zeros (task D1-2): never "1,000" for one
  assert.equal(PT_FX.amountInput("1000.5"), commaAmountInput("1000.5"))
  assert.equal(PT_FX.amountInput("1.000"), "1")
})

test("rate line, sentences and chart text", () => {
  assert.equal(ptRateLabel("USD", "BRL", 5.70351), `US$${NB}1 = R$${NB}5,7035`) // the ECB's significant digits, as on /usd-vs-brl/
  assert.equal(ptRateLabel("EUR", "BRL", 6.1604), `€${NB}1 = R$${NB}6,1604`)
  assert.equal(ptUsedDayNote("2026-11-21", "2026-11-20"), "O dia 21 de novembro de 2026 caiu em um sábado; por isso é usada a última publicação anterior, de 20 de novembro de 2026.")
  assert.equal(ptUsedDayNote("2026-12-25", "2026-12-24"), "O dia 25 de dezembro de 2026 foi um dia sem publicação do BCE (feriado); por isso é usada a última publicação anterior, de 24 de dezembro de 2026.")
  assert.equal(ptUsedDayNote("2026-11-20", "2026-11-20"), null)
  assert.equal(
    ptTwoDatesSentence(100, "USD", "BRL", { date: "2000-01-13", value: 179.5 }, { date: "2026-12-05", value: 570.35 }),
    `US$${NB}100 equivaliam a R$${NB}179,50 em 13 de janeiro de 2000 e a R$${NB}570,35 em 5 de dezembro de 2026 (taxas de referência do BCE).`,
  )
  const p = { points: [{ date: "2016-12-01", rate: 3.4 }, { date: "2026-12-04", rate: 5.7 }], changePct: 67.65, start: null, end: null }
  assert.equal(ptChartAriaLabel("USD", "BRL", p), "USD/BRL subiu de 3,4000 para 5,7000 entre dezembro de 2016 e dezembro de 2026; variação de +67,65%")
  assert.equal(ptObservationSentence({ sampling: "weekly", observations: 1234 }), "A linha usa 1.234 observações semanais. A mínima e a máxima são os valores extremos das taxas de referência diárias do período, não níveis intradiários.")
  assert.deepEqual(CHART_PERIODS.map((x) => PT_CHART.period(x.key)), ["1 mês", "3 meses", "6 meses", "1 ano", "3 anos", "5 anos", "10 anos"])
  assert.equal(Object.keys(PT_PERIOD_SHORT).length, CHART_PERIODS.length)
  assert.equal(PT_CHART.heading("USD", "BRL"), "Evolução da cotação USD/BRL")
  assert.equal(PT_CHART.direction, PT_DIRECTION)
  assert.deepEqual(PT_DIRECTION.kind, { up: "alta", down: "queda", unchanged: "sem variação" })
  assert.match(ptSharedLinkNote({ from: true, to: false }, ["period"], 3), /^Aberto a partir de um link compartilhado\. .* As partes inválidas do link foram ignoradas \(período\)\.$/)
})

test("two dates, metal converter, history table: Portuguese words, singular and plural units", () => {
  assert.equal(PT_TWO_DATES.range("1999-01-04", "2026-12-05"), "Escolha uma data entre 4 de janeiro de 1999 e 5 de dezembro de 2026.")
  assert.equal(PT_TWO_DATES.today("04/12/2026"), "Hoje (BCE 04/12/2026)")
  assert.match(PT_TWO_DATES.notAReturn, /Não é uma rentabilidade de investimento/)
  assert.equal(PT_METAL_CONVERTER.sentence("1", 1, "g", "Ouro", "695,93", "BRL"), `1 grama de ouro = R$${NB}695,93`)
  assert.equal(PT_METAL_CONVERTER.sentence("2,5", 2.5, "ozt", "Ouro", "54.115", "BRL"), `2,5 onças troy de ouro = R$${NB}54.115`)
  assert.equal(PT_METAL_CONVERTER.sentence("1", 1, "kg", "Ouro", "695.930", "BRL"), `1 quilograma de ouro = R$${NB}695.930`)
  assert.equal(PT_METAL_CONVERTER.unitLabel("oz"), "onça (28,35 g)")
  assert.equal(PT_METAL_CONVERTER.heading("Ouro", "R$"), "Valor do ouro pelo peso (R$)")
  assert.match(PT_METAL_CONVERTER.troyNote, /^A onça troy \(31,1035 g\)/)
  assert.equal(PT_METAL_CONVERTER.spotNote, null)
  const h = ptHistoryTableText("USD", "BRL")
  assert.deepEqual(h.columns, ["Período", "Na época", "Dia usado", "Variação"])
  assert.equal(h.now(`US$${NB}1 = R$${NB}5,7035`, "2026-12-04"), `Agora: US$${NB}1 = R$${NB}5,7035 (taxa de referência do BCE, 04/12/2026)`)
  assert.equal(h.change, PT_DIRECTION)
  assert.equal(PT_FX.history("EUR", "BRL").heading, "EUR/BRL: comparação com datas anteriores")
})

test("pages: six Portuguese pages paired with exact English equivalents, ASCII addresses, menu and trail", () => {
  const catalog = new Set(routeCatalog())
  for (const p of PT_PAGES) {
    assert.match(p.pt, /^\/pt\/[a-z-]+\/$/, p.pt)
    assert.ok(p.en === "/method/" || catalog.has(p.en.slice(1, -1)), p.en)
    assert.ok(fs.existsSync(path.join(SRC, "app", "(pt)", ...p.pt.split("/").filter(Boolean), "page.tsx")), p.pt)
  }
  assert.equal(PT_PAIRS.length, 6)
  assert.deepEqual(PT_HOME, { pt: "/pt/", en: "/" })
  assert.deepEqual(PT_NAV.map((n) => [n.label, n.href]), [["Moedas", "/pt/#moedas"], ["Ouro", "/pt/#ouro"], ["Método", "/pt/metodo/"]])
  assert.deepEqual(PT_HEADER, { nav: PT_NAV, home: "/pt/", navLabel: "Menu principal", lang: "pt", languageLabel: "Idioma", logoLabel: "CurrencyVersus, página inicial", menuLabel: "Menu" })
  assert.deepEqual(ptCrumbs("/pt/preco-do-ouro/"), [{ name: "Início", path: "/pt/" }, { name: "Preço do ouro", path: "/pt/preco-do-ouro/" }])
  assert.deepEqual(ptCrumbs("/pt/dolar-real/por-ano/"), [{ name: "Início", path: "/pt/" }, { name: "Dólar/real", path: "/pt/dolar-real/" }, { name: "Por ano", path: "/pt/dolar-real/por-ano/" }])
  assert.equal(ptSection("/pt/dolar-real/por-ano/"), "currencies")
  assert.equal(ptSection("/pt/metodo/"), "method")
  assert.throws(() => ptCrumbs("/pt/"))
})

test("share cards: Portuguese formats, the PTAX line on the real cards, no karat, every card names its source", () => {
  const tenYear = { key: "10y", points: [{ date: "2016-12-01", rate: 3.4 }, { date: "2026-12-04", rate: 5.7 }], changePct: 67.65 } as unknown as Parameters<typeof ptCurrencyCard>[4]
  const usd = ptCurrencyCard("USD", "BRL", 5.70351, "2026-12-04", tenYear)
  assert.equal(usd.title, "Dólar / real")
  assert.equal(usd.figure, `US$${NB}1 = R$${NB}5,7035`)
  assert.equal(usd.change?.text, "+67,65%")
  assert.equal(usd.range, "dezembro de 2016 – dezembro de 2026")
  assert.deepEqual(usd.dataLines, ["Taxa de referência do BCE, 04/12/2026", "Não é a PTAX do Banco Central do Brasil"])
  assert.match(usd.alt, /Não é a PTAX do Banco Central do Brasil\. CurrencyVersus$/)
  const eur = ptCurrencyCard("EUR", "BRL", 6.1604, "2026-12-04", null)
  assert.equal(eur.title, "Euro / real")
  assert.equal(eur.dataLines[1], "Não é a PTAX do Banco Central do Brasil")
  const gold = ptGoldCard(`1 grama de ouro = R$${NB}695,93`, "2026-12-05T13:59:11Z", "2026-12-04")
  assert.deepEqual(gold.dataLines, [
    "Horário do preço 05/12/2026 13:59 UTC (fornecedor)",
    "Convertido pela taxa de referência do BCE de 04/12/2026",
    "Valor teórico; não é preço de joalheria nem de banco",
  ])
  for (const c of [usd, eur, gold, ptHomeCard(), ptMethodCard()]) {
    assert.match(c.source, /Banco Central Europeu|gold-api\.com|\?$/)
    assert.doesNotMatch(JSON.stringify(c), /quilate/)
  }
  const y = ptYearlyCard("USD", "BRL", "dólar/real", { points: [{ date: "2000-12-29", rate: 1.95 }, { date: "2026-12-04", rate: 5.7 }], firstYear: 2000, lastYear: 2026, latestDate: "2026-12-04" })
  assert.equal(y.title, "Dólar/real por ano")
  assert.equal(y.range, "2000 – 2026")
  assert.equal(y.dataLines[1], "Não é a PTAX do Banco Central do Brasil")
})

test("by-year words in Portuguese, PTAX note in hedged words; the page wiring", () => {
  const p = yearlyPair("USD", "BRL")!
  assert.deepEqual(p.pt, { path: "/pt/dolar-real/por-ano/", pairPath: "/pt/dolar-real/", name: "dólar/real" })
  const rows = [{ year: 2000 }, { year: 2026 }] as unknown as Parameters<typeof yearlyTitlePt>[1]
  assert.equal(yearlyTitlePt(p, rows), "Dólar/real por ano (2000–2026): fechamento, média, mínima e máxima")
  assert.equal(yearlyH1Pt(p), "Dólar/real por ano")
  assert.match(yearlyDescriptionPt(p, rows), /^O dólar\/real de cada ano desde 2000, .* Não é a PTAX\.$/)
  const t = yearlyText(p, "pt", 2000)
  assert.deepEqual(t.columns, ["Ano", "Fechamento", "Média", "Mínima", "Máxima", "Variação"])
  assert.equal(t.official, "Esta taxa é calculada a partir das taxas de referência do BCE; não é a PTAX do Banco Central do Brasil e pode ser diferente dela. Esta página não mostra a PTAX.")
  assert.doesNotMatch(t.official!, /[Rr]esolução|[Cc]ircular|[Ll]ei |obrigat/) // no regulation named, no claim of what is required
  assert.match(t.warning, /não é uma rentabilidade de investimento/)
  assert.equal(yearLabelPt({ year: 2026, first: "2026-01-02", end: { date: "2026-12-04" }, current: true, partialStart: false } as Parameters<typeof yearLabelPt>[0]), "2026 (até 04/12/2026)")
  assert.equal(yearLabelPt({ year: 2000, first: "2000-01-13", end: { date: "2000-12-29" }, current: false, partialStart: true } as Parameters<typeof yearLabelPt>[0]), "2000 (desde 13/01/2000)")
  const page = read("app", "(pt)", "pt", "dolar-real", "por-ano", "page.tsx")
  assert.match(page, /<YearlyView pair=\{pair\} rows=\{rows\} lang="pt" \/>/)
  assert.match(page, /ptPageMetadata\(PATH, yearlyTitlePt\(pair, rows\), yearlyDescriptionPt\(pair, rows\)\)/)
})

test("wiring: lang=\"pt\" root layout; every Portuguese page uses its metadata, shell and share image; PTAX note on both real pages", () => {
  assert.match(read("app", "(pt)", "layout.tsx"), /<SiteDocument lang="pt" webAppSchema=\{false\}>/)
  for (const p of [PT_HOME, ...PT_PAGES]) {
    const dir = ["app", "(pt)", ...p.pt.split("/").filter(Boolean)]
    const page = read(...dir, "page.tsx")
    assert.ok(page.includes(`const PATH = "${p.pt}"`), p.pt)
    assert.match(page, /return ptPageMetadata\(PATH, TITLE, DESCRIPTION\)/)
    assert.match(page, /<PtPageShell path=\{PATH\}/)
    assert.ok(read(...dir, "share.png", "route.tsx").includes(`ptShareImage("${p.pt}")`), p.pt)
  }
  assert.match(read("components", "pt", "PtPageShell.tsx"), /return <LocalePageShell lang="pt" \{\.\.\.props\} \/>/)
  assert.match(read("components", "pt", "PtFxPage.tsx"), /text=\{PT_FX\}/)
  for (const f of ["dolar-real", "euro-real"]) {
    const page = read("app", "(pt)", "pt", f, "page.tsx").replace(/\s+/g, " ")
    assert.ok(page.includes("Não é a PTAX do Banco Central do Brasil.</strong>"), f)
    assert.ok(page.includes("pode ser diferente da PTAX"), f)
  }
  const gold = read("app", "(pt)", "pt", "preco-do-ouro", "page.tsx").replace(/\s+/g, " ")
  assert.ok(gold.includes("<strong>valor teórico</strong> do ouro puro a partir do preço à vista"))
  assert.doesNotMatch(gold, /quilate[^.<]{0,60}\d+[.,]\d/)
  assert.match(read("components", "pt", "PtGoldPage.tsx"), /initialUnit="g"/)
  assert.match(read("components", "pt", "PtGoldPage.tsx"), /<li>1 grama de ouro = \{per\("g"\)\}<\/li>/)
})
