// French formats and text (task C7-3): format-fr.ts, amount-fr.ts,
// pilot-format-fr.ts, ui-fr.ts, history-table-fr.ts, fr-pages.ts, the French
// share cards and by-year words. Every space French puts in a number or before
// ";:?!%€" is U+00A0: the site's fonts and the image font have no U+202F
// (fonts.test.ts, tr-share.test.ts).
import { test } from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { frNumber, frMoney, frPercent, frDateLong, frDateShort, frUtcTime, frMonthYear, frCurrency, NBSP } from "./format-fr.ts"
import { frAmountErrorMessage } from "./amount-fr.ts"
import { commaAmountInput } from "./amount-comma.ts"
import { frRateLabel, frUsedDayNote, frTwoDatesSentence, frChartAriaLabel, frObservationSentence, frSharedLinkNote, FR_PERIOD_SHORT, FR_SAVED_DATA } from "./pilot-format-fr.ts"
import { FR_CHART, FR_TWO_DATES, FR_DIRECTION, FR_METAL_CONVERTER, FR_FX } from "./ui-fr.ts"
import { frHistoryTableText } from "./history-table-fr.ts"
import { FR_PAGES, FR_HOME, FR_NAV, FR_HEADER, FR_PAIRS, frCrumbs, frSection } from "./fr-pages.ts"
import { frCurrencyCard, frGoldCard, frYearlyCard, frHomeCard, frMethodCard } from "./og-card.ts"
import { yearlyText, yearlyTitleFr, yearlyH1Fr, yearlyDescriptionFr, yearLabelFr } from "./by-year-text.ts"
import { yearlyPair } from "./by-year.ts"
import { CHART_PERIODS } from "./history.ts"
import { routeCatalog } from "./routes.ts"

const SRC = path.join(path.dirname(fileURLToPath(import.meta.url)), "..")
const read = (...p: string[]) => fs.readFileSync(path.join(SRC, ...p), "utf8")
const N = String.fromCharCode(0xa0) // the no-break space
const NARROW = String.fromCharCode(0x202f)
// French typography: a no-break space (never a plain one, never U+202F) before ; : ? !
const typographyProblems = (s: string) => [...s.matchAll(/(.{0,20})( | )([;:?!])/g)].map((m) => m[0])

test("format: decimal comma, no-break-space thousands, € after the figure, a no-break space before %", () => {
  assert.equal(NBSP, N)
  assert.equal(frNumber("4,962.80"), `4${N}962,80`)
  assert.equal(frNumber("1.1634"), "1,1634")
  assert.equal(frNumber("1,234,567.5"), `1${N}234${N}567,5`)
  assert.equal(frNumber("<0.0001"), "<0,0001")
  assert.equal(frMoney("1,234.56", "EUR"), `1${N}234,56${N}€`)
  assert.equal(frMoney("116.34", "USD"), `116,34${N}USD`) // other currencies by ISO code, after the figure
  assert.equal(frMoney("93.1", "CHF"), `93,1${N}CHF`)
  assert.equal(frCurrency("EUR"), "€")
  assert.equal(frPercent("+60.07%"), `+60,07${N}%`)
  assert.equal(frPercent("-5.10%"), `-5,10${N}%`)
  assert.equal(frPercent("+1403.57%"), `+1${N}403,57${N}%`)
  for (const s of [frNumber("1,234,567.5"), frMoney("1,234.56", "EUR"), frPercent("+1403.57%")]) assert.ok(!s.includes(NARROW) && !s.includes(" "), s)
})

test("format: dates as written in France, 1er for the first of the month", () => {
  assert.equal(frDateLong("2026-12-05"), "5 décembre 2026")
  assert.equal(frDateLong("1999-01-04"), "4 janvier 1999")
  assert.equal(frDateLong("2026-08-01"), "1er août 2026")
  assert.equal(frDateShort("2026-12-05"), "05/12/2026")
  assert.equal(frMonthYear("2016-02"), "février 2016")
  assert.equal(frUtcTime("2026-12-05T13:59:11Z"), "05/12/2026 13:59 UTC")
  assert.equal(frDateLong(null), null)
})

test("amount: the comma policy, plus thousands grouped with spaces; French messages", () => {
  assert.deepEqual(FR_TWO_DATES.parseAmount("1,5"), { ok: true, value: 1.5, canonical: "1.5", alternative: null })
  assert.deepEqual(FR_TWO_DATES.parseAmount("1 000,5"), { ok: true, value: 1000.5, canonical: "1000.5", alternative: null })
  assert.deepEqual(FR_TWO_DATES.parseAmount(`1${N}000`), { ok: true, value: 1000, canonical: "1000", alternative: null })
  assert.deepEqual(FR_TWO_DATES.parseAmount(`12${NARROW}345,25`), { ok: true, value: 12345.25, canonical: "12345.25", alternative: null })
  assert.deepEqual(FR_TWO_DATES.parseAmount("1.000,5"), { ok: true, value: 1000.5, canonical: "1000.5", alternative: null }) // the comma policy shared with es, pt
  assert.deepEqual(FR_TWO_DATES.parseAmount("1.5"), { ok: false, error: "Utilisez la virgule (,) pour les décimales, par exemple 1,5" })
  assert.equal(FR_TWO_DATES.parseAmount("1 00").ok, false) // not a group of three
  assert.deepEqual(FR_TWO_DATES.parseAmount(""), { ok: false, error: null })
  assert.deepEqual(FR_TWO_DATES.parseAmount("-3"), { ok: false, error: "Saisissez un montant positif." })
  assert.equal(frAmountErrorMessage("invalid"), "Saisissez un nombre, par exemple 100 ou 1,5")
  assert.match(frAmountErrorMessage("too-large")!, /^Le montant est trop élevé \(maximum .+\)\.$/)
  // a shared amount in the page's format, without trailing zeros (task D1-2): never "1,000" for one
  assert.equal(FR_FX.amountInput("1000.5"), commaAmountInput("1000.5"))
  assert.equal(FR_FX.amountInput("1.000"), "1")
})

test("rate line, sentences and chart text", () => {
  assert.equal(frRateLabel("EUR", "USD", 1.16341), `1${N}€ = 1,1634${N}USD`) // the ECB's significant digits, as on /eur-vs-usd/
  assert.equal(frRateLabel("EUR", "CHF", 0.9312), `1${N}€ = 0,9312${N}CHF`)
  assert.equal(frUsedDayNote("2026-11-21", "2026-11-20"), `Le 21 novembre 2026 tombait un samedi${N}; c’est donc la dernière publication antérieure, celle du 20 novembre 2026, qui est utilisée.`)
  assert.match(frUsedDayNote("2026-12-25", "2026-12-24")!, /jour férié/)
  assert.equal(frUsedDayNote("2026-11-20", "2026-11-20"), null)
  assert.equal(
    frTwoDatesSentence(100, "EUR", "USD", { date: "1999-01-04", value: 117.89 }, { date: "2026-12-04", value: 116.34 }),
    `100${N}€ valaient 117,89${N}USD le 4 janvier 1999 et 116,34${N}USD le 4 décembre 2026 (cours de référence de la BCE).`,
  )
  const p = { points: [{ date: "2016-12-01", rate: 1.06 }, { date: "2026-12-04", rate: 1.16 }], changePct: 9.43, start: null, end: null }
  assert.equal(frChartAriaLabel("EUR", "USD", p), `EUR/USD est monté de 1,0600 à 1,1600 entre décembre 2016 et décembre 2026${N}; variation de +9,43${N}%`)
  assert.match(frObservationSentence({ sampling: "weekly", observations: 1234 }), new RegExp(`^La courbe utilise 1${N}234 `))
  assert.deepEqual(CHART_PERIODS.map((x) => FR_CHART.period(x.key)), ["1 mois", "3 mois", "6 mois", "1 an", "3 ans", "5 ans", "10 ans"])
  assert.equal(Object.keys(FR_PERIOD_SHORT).length, CHART_PERIODS.length)
  assert.equal(FR_CHART.heading("EUR", "USD"), "Évolution du cours EUR/USD")
  assert.equal(FR_CHART.direction, FR_DIRECTION)
  assert.deepEqual(FR_DIRECTION.kind, { up: "hausse", down: "baisse", unchanged: "inchangé" })
  assert.match(frSharedLinkNote({ from: true, to: false }, ["period"], 3), /^Ouvert depuis un lien partagé\. .* Les parties non valides du lien ont été ignorées \(.+\)\.$/)
})

test("two dates, metal converter, history table: French words, singular below 2, € after the value", () => {
  assert.equal(FR_TWO_DATES.range("1999-01-04", "2026-12-05"), "Choisissez une date entre le 4 janvier 1999 et le 5 décembre 2026.")
  assert.match(FR_TWO_DATES.notAReturn, /Ce n’est pas un rendement d’investissement/)
  assert.equal(FR_METAL_CONVERTER.sentence("1", 1, "ozt", "Or", `3${N}513,7`, "EUR"), `1 once troy d’or = 3${N}513,7${N}€`)
  assert.equal(FR_METAL_CONVERTER.sentence("1,5", 1.5, "g", "Or", "169,5", "EUR"), `1,5 gramme d’or = 169,5${N}€`)
  assert.equal(FR_METAL_CONVERTER.sentence("2", 2, "g", "Or", "226", "EUR"), `2 grammes d’or = 226${N}€`)
  assert.equal(FR_METAL_CONVERTER.heading("Or", "€"), "Valeur de l’or selon le poids (€)")
  assert.match(FR_METAL_CONVERTER.troyNote, /^L’once troy \(31,1035 g\)/)
  const h = frHistoryTableText("EUR", "USD")
  assert.deepEqual(h.columns, ["Période", "À l’époque", "Jour retenu", "Variation"])
  assert.equal(h.now(`1${N}€ = 1,1634${N}USD`, "2026-12-04"), `Aujourd’hui${N}: 1${N}€ = 1,1634${N}USD (cours de référence de la BCE, 04/12/2026)`)
  assert.equal(h.change, FR_DIRECTION)
  // every French sentence of the modules: no plain or narrow space before ; : ? !
  const strings = [FR_SAVED_DATA, FR_TWO_DATES.notAReturn, FR_TWO_DATES.copyFailed, FR_TWO_DATES.todayHint, FR_METAL_CONVERTER.troyNote, FR_FX.aboutHeading, FR_FX.swap("USD", "EUR"), FR_FX.rateDate("04/12/2026"),
    frSharedLinkNote({ from: true, to: true }, [], 2), frSharedLinkNote({ from: true, to: false }, [], 2), frSharedLinkNote({ from: false, to: true }, [], 2), frSharedLinkNote({ from: false, to: false }, [], 2), FR_TWO_DATES.defaultDate, FR_TWO_DATES.linkCopiedToday, h.now("x", "2026-12-04"), frChartAriaLabel("EUR", "USD", p0())]
  assert.deepEqual(strings.flatMap(typographyProblems), [])
})
const p0 = () => ({ points: [{ date: "2016-12-01", rate: 1.1 }, { date: "2026-12-04", rate: 1.1 }], changePct: 0, start: null, end: null })

test("pages: six French pages paired with exact English equivalents, ASCII addresses, menu and trail", () => {
  const catalog = new Set(routeCatalog())
  assert.deepEqual(FR_PAIRS.map((p) => [p.fr, p.en]), [
    ["/fr/", "/"],
    ["/fr/euro-dollar/", "/eur-vs-usd/"],
    ["/fr/euro-franc-suisse/", "/eur-vs-chf/"],
    ["/fr/cours-de-l-or/", "/gold-vs-eur/"],
    ["/fr/methode/", "/method/"],
    ["/fr/euro-dollar/par-annee/", "/eur-vs-usd/by-year/"],
  ])
  for (const p of FR_PAGES) {
    assert.match(p.fr, /^\/fr\/[a-z-]+\/$/, p.fr)
    assert.ok(p.en === "/method/" || catalog.has(p.en.slice(1, -1)), p.en)
    assert.ok(fs.existsSync(path.join(SRC, "app", "(fr)", ...p.fr.split("/").filter(Boolean), "page.tsx")), p.fr)
  }
  assert.deepEqual(FR_HOME, { fr: "/fr/", en: "/" })
  assert.deepEqual(FR_NAV.map((n) => [n.label, n.href]), [["Devises", "/fr/#devises"], ["Or", "/fr/#or"], ["Méthode", "/fr/methode/"]])
  assert.deepEqual(FR_HEADER, { nav: FR_NAV, home: "/fr/", navLabel: "Menu principal", lang: "fr", languageLabel: "Langue", logoLabel: "CurrencyVersus, page d’accueil", menuLabel: "Menu" })
  assert.deepEqual(frCrumbs("/fr/cours-de-l-or/"), [{ name: "Accueil", path: "/fr/" }, { name: "Cours de l’or", path: "/fr/cours-de-l-or/" }])
  assert.deepEqual(frCrumbs("/fr/euro-dollar/par-annee/"), [{ name: "Accueil", path: "/fr/" }, { name: "Euro/dollar", path: "/fr/euro-dollar/" }, { name: "Par année", path: "/fr/euro-dollar/par-annee/" }])
  assert.equal(frSection("/fr/euro-dollar/par-annee/"), "currencies")
  assert.equal(frSection("/fr/cours-de-l-or/"), "metals")
  assert.equal(frSection("/fr/methode/"), "method")
  assert.throws(() => frCrumbs("/fr/"))
})

test("share cards: French formats with U+00A0 (Geist has no U+202F), no karat, every card names its source", () => {
  const tenYear = { key: "10y", points: [{ date: "2016-12-01", rate: 1.06 }, { date: "2026-12-04", rate: 1.16 }], changePct: 9.43 } as unknown as Parameters<typeof frCurrencyCard>[4]
  const usd = frCurrencyCard("EUR", "USD", 1.16341, "2026-12-04", tenYear)
  assert.equal(usd.title, "Euro / dollar")
  assert.equal(usd.figure, `1${N}€ = 1,1634${N}USD`)
  assert.equal(usd.change?.text, `+9,43${N}%`)
  assert.equal(usd.change?.label, `Variation EUR/USD sur 10 ans${N}:`) // the renderer adds a colon only to labels without one
  assert.ok(read("lib", "share-image.tsx").includes(`{card.change.label}{card.change.label.endsWith(":") ? "" : ":"}`))
  assert.equal(usd.range, "décembre 2016 – décembre 2026")
  assert.deepEqual(usd.dataLines, ["Cours de référence de la BCE, 04/12/2026"])
  const chf = frCurrencyCard("EUR", "CHF", 0.9312, "2026-12-04", null)
  assert.equal(chf.title, "Euro / franc suisse")
  const gold = frGoldCard(`1 once troy d’or = 3${N}513,7${N}€`, "2026-12-05T13:59:11Z", "2026-12-04")
  assert.deepEqual(gold.dataLines, [
    "Heure du cours 05/12/2026 13:59 UTC (fournisseur)",
    "Converti au cours de référence de la BCE du 04/12/2026",
    `Valeur théorique${N}; ni prix de bijouterie ni prix bancaire`,
  ])
  const y = frYearlyCard("EUR", "USD", "euro/dollar", { points: [{ date: "1999-12-31", rate: 1.0046 }, { date: "2026-12-04", rate: 1.16 }], firstYear: 1999, lastYear: 2026, latestDate: "2026-12-04" })
  assert.equal(y.title, "Euro/dollar par année")
  assert.equal(y.range, "1999 – 2026")
  for (const c of [usd, chf, gold, y, frHomeCard(), frMethodCard()]) {
    assert.match(c.source, /Banque centrale européenne|gold-api\.com|\?$/)
    const all = JSON.stringify(c)
    assert.doesNotMatch(all, /carat/)
    assert.ok(!all.includes(NARROW), c.title)
    assert.deepEqual(typographyProblems([c.title, c.figure ?? "", c.alt, c.source, ...c.dataLines].join("\n")), [], c.title)
  }
})

test("by-year words in French; the page wiring", () => {
  const p = yearlyPair("EUR", "USD")!
  assert.deepEqual(p.fr, { path: "/fr/euro-dollar/par-annee/", pairPath: "/fr/euro-dollar/", name: "euro/dollar" })
  const rows = [{ year: 1999 }, { year: 2026 }] as unknown as Parameters<typeof yearlyTitleFr>[1]
  assert.equal(yearlyTitleFr(p, rows), `Cours euro/dollar par année (1999–2026)${N}: clôture, moyenne, plus bas et plus haut`)
  assert.equal(yearlyH1Fr(p), "Euro/dollar par année")
  assert.match(yearlyDescriptionFr(p, rows), /^Le cours euro\/dollar de chaque année depuis 1999, .* Également en fichier CSV\.$/)
  const t = yearlyText(p, "fr", 1999)
  assert.deepEqual(t.columns, ["Année", "Clôture", "Moyenne", "Plus bas", "Plus haut", "Variation"])
  assert.equal(t.official, null)
  assert.match(t.warning, /ce n’est pas un rendement d’investissement/)
  assert.deepEqual(typographyProblems([t.warning, t.unit, ...t.method].join("\n")), [])
  assert.equal(yearLabelFr({ year: 2026, first: "2026-01-02", end: { date: "2026-12-04" }, current: true, partialStart: false } as Parameters<typeof yearLabelFr>[0]), "2026 (jusqu’au 04/12/2026)")
  assert.equal(yearLabelFr({ year: 1999, first: "1999-01-04", end: { date: "1999-12-31" }, current: false, partialStart: true } as Parameters<typeof yearLabelFr>[0]), "1999 (depuis le 04/01/1999)")
  const page = read("app", "(fr)", "fr", "euro-dollar", "par-annee", "page.tsx")
  assert.match(page, /<YearlyView pair=\{pair\} rows=\{rows\} lang="fr" \/>/)
  assert.match(page, /frPageMetadata\(PATH, yearlyTitleFr\(pair, rows\), yearlyDescriptionFr\(pair, rows\)\)/)
})

test("wiring: lang=\"fr\" root layout; every French page uses its metadata, shell and share image; Swiss-franc note; gold opens in ounces", () => {
  assert.match(read("app", "(fr)", "layout.tsx"), /<SiteDocument lang="fr" webAppSchema=\{false\}>/)
  for (const p of [FR_HOME, ...FR_PAGES]) {
    const dir = ["app", "(fr)", ...p.fr.split("/").filter(Boolean)]
    const page = read(...dir, "page.tsx")
    assert.ok(page.includes(`const PATH = "${p.fr}"`), p.fr)
    assert.match(page, /return frPageMetadata\(PATH, TITLE, DESCRIPTION\)/)
    assert.match(page, /<FrPageShell path=\{PATH\}/)
    assert.ok(read(...dir, "share.png", "route.tsx").includes(`frShareImage("${p.fr}")`), p.fr)
    assert.ok(!page.includes(NARROW), p.fr)
    // titles and the French text of the page: a no-break space before ; : ? !
    const prose = [...page.matchAll(/"([^"\n]*[A-Za-zÀ-ÿ’][^"\n]*)"|>([^<>{}\n]*[A-Za-zÀ-ÿ’][^<>{}\n]*)</g)].map((m) => m[1] ?? m[2]).filter((s) => !/^(use |@|\.|\/|https?:)/.test(s) && !/[=(]/.test(s))
    assert.deepEqual(prose.flatMap(typographyProblems), [], p.fr)
  }
  assert.match(read("components", "fr", "FrPageShell.tsx"), /return <LocalePageShell lang="fr" \{\.\.\.props\} \/>/)
  assert.match(read("components", "fr", "FrFxPage.tsx"), /text=\{FR_FX\}/)
  const chf = read("app", "(fr)", "fr", "euro-franc-suisse", "page.tsx").replace(/\s+/g, " ")
  // the Swiss note always shown, the rest folded (task D2-4)
  assert.ok(chf.includes("<strong style={{ color: PV.text }}>En Suisse, un autre cours peut s’appliquer aux opérations officielles et différer de celui-ci"))
  assert.ok(chf.includes("noteMore={<p>C’est le cours de référence de la BCE.</p>}"))
  assert.doesNotMatch(chf, /BNS|Banque nationale suisse|ordonnance|loi |obligatoire/) // no institution or rule named
  const method = read("app", "(fr)", "fr", "methode", "page.tsx")
  assert.match(method, /<p id="franc-suisse">/)
  assert.match(method, /<p id="par-annee">/)
  const gold = read("app", "(fr)", "fr", "cours-de-l-or", "page.tsx").replace(/\s+/g, " ")
  assert.ok(gold.includes("<strong>valeur théorique</strong> de l’or pur d’après le cours au comptant"))
  assert.doesNotMatch(gold, /carats?[^.<]{0,60}\d+[.,]\d/)
  assert.match(read("components", "fr", "FrGoldPage.tsx"), /initialUnit="ozt"/)
  assert.match(read("components", "fr", "FrGoldPage.tsx"), /<li>1 once troy d’or = \{per\("ozt"\)\}<\/li>/)
  assert.match(read("components", "fr", "FrGoldPage.tsx"), /<li>1 gramme d’or = \{per\("g"\)\}<\/li>/)
})
